<p>
  <a href="https://caratlogic.com"><img src="https://caratlogic.com/logo-full.png" alt="CaratLogic" width="220"></a>
</p>

# CaratLogic Node.js SDK

The official Node.js client for the [CaratLogic](https://caratlogic.com) API. Read live diamond and gem inventory, and place stones on hold, from your website or system.

- **Login is handled for you**: the SDK gets an access token and renews it before it expires
- **Fully typed**: every filter, request and response has TypeScript types
- **Works with** `import` and `require`, on Node.js 18 or later

## Install

```bash
npm install @caratlogic/node-sdk
```

## Quick start

You need a **client ID** and **client secret**. An admin of the CaratLogic account creates them as an API key, and chooses what the key can access.

```ts
import { CaratLogicClient } from '@caratlogic/node-sdk';

const client = new CaratLogicClient({
  baseUrl: 'https://api-dev.caratlogic.com',
  clientId: process.env.CARATLOGIC_CLIENT_ID!,
  clientSecret: process.env.CARATLOGIC_CLIENT_SECRET!,
});

const { data } = await client.inventory.listDiamonds({ status: ['in_stock'], limit: 20 });

for (const diamond of data.diamonds) {
  console.log(diamond.diamondId, diamond.shape, diamond.caratWeight);
}
```

> **Use the SDK on a server only.** Anyone who has your client secret can act as you, so never put it in a web page or mobile app.

## Find stones

Filters that accept several values take an array. A stone must match every filter, and any one of the values in an array.

```ts
// Round or oval diamonds, D to F, from 1 to 2 carats
const { data: result } = await client.inventory.listDiamonds({
  status: ['in_stock'],
  shape: ['Round', 'Oval'],
  colorGrade: ['D', 'E', 'F'],
  minCaratWeight: 1,
  maxCaratWeight: 2,
  sortBy: 'caratWeight',
  sortOrder: 'desc',
});
console.log(result.pagination.total);

// One stone, by its stock ID
const { data: gem } = await client.inventory.getGem({ stockId: 'BX1564' });
console.log(gem.gemType, gem.totalSellingPrice, gem.currency);
```

- Without a `status` filter, lists can include stones that are sold, on hold or out on memo.
- To list without filters, pass an empty object: `listGems({})`.
- Your API key decides which stones and fields you receive. Treat every field except the stock ID (`diamondId` or `gemId`) as optional.

### Get every page

```ts
for (let page = 1, more = true; more; page++) {
  const { data } = await client.inventory.listGems({ status: ['in_stock'], page, limit: 50 });
  console.log(data.gems);
  more = data.pagination.hasNextPage;
}
```

## Hold stones

A hold reserves stones for a number of days, so nobody else can buy them. Either every stone in the request is held, or none is.

```ts
const { data: hold } = await client.holds.createHold({
  requestBody: { items: [{ stockId: 'BX1564' }], duration: 2, notes: 'For a customer visit' },
});
console.log(hold.id, hold.holdNumber, hold.expiresAt);

// Let the stones go before the hold expires
await client.holds.releaseHold({ holdId: hold.id });
```

You see only the holds placed with your own API key. To get or release a hold, use its `id`, not its `holdNumber`.

## Methods

| Method | What it does |
|---|---|
| `client.inventory.listDiamonds(filters)` | List diamonds |
| `client.inventory.getDiamond({ stockId })` | Get one diamond |
| `client.inventory.listGems(filters)` | List gems |
| `client.inventory.getGem({ stockId })` | Get one gem |
| `client.holds.listHolds({ page, limit, status })` | List your holds |
| `client.holds.createHold({ requestBody })` | Place a hold |
| `client.holds.getHold({ holdId })` | Get one hold |
| `client.holds.releaseHold({ holdId })` | Release a hold |
| `client.getAccessToken()` | Get the current token, to call the API without the SDK |

Every method except `getAccessToken` returns the API's response, with the result in `data`.

## Errors

When the API refuses a call, the SDK throws an `ApiError`:

```ts
import { ApiError } from '@caratlogic/node-sdk';

try {
  await client.inventory.getDiamond({ stockId: 'UNKNOWN' });
} catch (error) {
  if (!(error instanceof ApiError)) throw error;
  console.error(error.status, error.body.code, error.body.description);
}
```

| Status | Meaning | What to do |
|---|---|---|
| `400` | The request is invalid, or the action is not possible | Correct the request |
| `401` | The token is not valid | Check your client ID and secret |
| `403` | Your API key is not allowed to do this | Ask the CaratLogic account's admin for access |
| `404` | It does not exist, or is not shared with your API key | Check the ID |
| `429` | Too many requests. The limit is 100 per minute for each API key | Wait, then try again |
| `500`, `502`, `504` | The service has a problem or is too slow | Try again later |

- After a `500`, `502` or `504` from `createHold` or `releaseHold`, the action may still have gone through. Call `listHolds` before you try again.
- If the login itself fails, for example because the client secret is wrong, the SDK throws an `AxiosError` instead.
- Quote `error.body.transactionId` when you report a problem.

## TypeScript

```ts
import type { Diamond, Gem, Hold, CreateHoldRequest } from '@caratlogic/node-sdk';
```

## Support

Email [hello@caratlogic.com](mailto:hello@caratlogic.com) or [contact us](https://caratlogic.com/contact-us).

## Development

The methods are generated from `openapi/openapi.yaml`, a copy of the API gateway's spec. Each endpoint's `operationId` is its method name. Only the login, in `src/client.ts`, is written by hand.

```bash
npm run sync-spec   # copy the spec from ../caratlogic-api-gateway
npm run build       # generate and compile
npm test
```

Every push to `main` publishes a new patch version to npm. For a minor or major version, run the **Publish to npm** workflow from the Actions tab.
