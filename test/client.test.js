const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { CaratLogicClient, ApiError } = require('..');

test('logs in once, calls the API with the token, and renews it when it runs out', async (t) => {
  let logins = 0;
  let expiresIn = 3600;
  let last;
  const server = http.createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    res.setHeader('content-type', 'application/json');
    if (req.url === '/oauth/token') {
      assert.equal(req.headers.authorization, `Basic ${Buffer.from('id:secret').toString('base64')}`);
      assert.equal(body, 'grant_type=client_credentials');
      logins += 1;
      return res.end(JSON.stringify({ access_token: `t${logins}`, token_type: 'Bearer', expires_in: expiresIn }));
    }
    last = { method: req.method, url: req.url, auth: req.headers.authorization, body };
    if (req.url.includes('/holds/nope')) res.statusCode = 403;
    res.end(JSON.stringify({ code: 'X' }));
  }).listen(0);
  t.after(() => { server.closeAllConnections(); server.close(); });
  await once(server, 'listening');
  const options = { baseUrl: `http://127.0.0.1:${server.address().port}/`, clientId: 'id', clientSecret: 'secret' };

  const client = new CaratLogicClient(options);
  await Promise.all([client.inventory.listGems({ limit: 5 }), client.inventory.listDiamonds({}), client.holds.listHolds({})]);
  assert.equal(logins, 1);

  await client.inventory.getGem({ stockId: 'A/1' });
  assert.deepEqual(last, { method: 'GET', url: '/api/v1/inventory/gem/A%2F1', auth: 'Bearer t1', body: '' });

  const requestBody = { items: [{ stockId: 'A1' }], duration: 2 };
  await client.holds.createHold({ requestBody });
  assert.deepEqual([last.method, JSON.parse(last.body)], ['POST', requestBody]);

  await assert.rejects(client.holds.getHold({ holdId: 'nope' }), (e) => e instanceof ApiError && e.status === 403 && e.body.code === 'X');
  assert.equal(logins, 1);

  expiresIn = 30; // inside the renewal margin: every call needs a new token
  const shortLived = new CaratLogicClient(options);
  await shortLived.inventory.listGems({});
  await shortLived.inventory.listGems({});
  assert.equal(logins, 3);
});
