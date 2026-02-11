# CaratLogic Node.js SDK

Standalone client for the CaratLogic API. Authenticates with `client_id` and `client_secret`, caches the access token, and exposes methods for inventory APIs.

This repo is intended to be kept **separate** from the API gateway repo. To use it as its own repository:

1. Copy this folder to a new directory (e.g. `caratlogic-node-sdk`).
2. In the new directory: `git init`, add your remote, and push.
3. Optionally publish to npm: `npm publish` (for a scoped package use `npm publish --access public`).

## Install

```bash
npm install caratlogic-node-sdk
```

(Or from a git repo: `npm install git+https://github.com/your-org/caratlogic-node-sdk.git`)

## Usage

```ts
const { CaratLogicClient } = require('caratlogic-node-sdk');

const client = new CaratLogicClient({
  baseUrl: 'https://api-dev.caratlogic.com',
  clientId: 'your-client-id',
  clientSecret: 'your-client-secret',
});

// Token is obtained and cached automatically; no need to call getAccessToken().
const gems = await client.getGems();
const diamonds = await client.getDiamonds({ page: 1, limit: 20 });
```

### Optional: getAccessToken()

```ts
const token = await client.getAccessToken();
// { access_token, token_type, expires_in }
```

### Query parameters

- `getGems(params?)` – accepts optional `GetGemsParams` (pagination, filters, ranges, etc.).
- `getDiamonds(params?)` – accepts optional `GetDiamondsParams`.

## Development

- `npm run generate` – regenerate client from `openapi/openapi.yaml` (uses openapi-typescript-codegen).
- `npm run build` – generate + compile TypeScript to `dist/`.

When the API changes, update `openapi/openapi.yaml` in this repo (or sync from the gateway’s openapi spec), then run `npm run generate` and `npm run build`.
