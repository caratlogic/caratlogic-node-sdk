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

#### getGems(params?)

Optional `GetGemsParams`:

| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Page number |
| `limit` | number | Page size |
| `sortBy` | `'gemId' \| 'gemType' \| 'caratWeight' \| 'createdAt' \| 'updatedAt' \| 'pricing.sellingPricePerCarat'` | Sort field |
| `sortOrder` | `'asc' \| 'desc'` | Sort direction |
| `gemType` | string | Filter by gem type |
| `color` | string | Filter by color |
| `clarity` | string | Filter by clarity |
| `cut` | string | Filter by cut |
| `origin` | string | Filter by origin |
| `treatment` | string | Filter by treatment |
| `certificateType` | string | Filter by certificate type |
| `warehouseType` | string | Filter by warehouse type |
| `status` | string | Filter by status |
| `stockType` | string | Filter by stock type |
| `ownershipStatus` | string | Filter by ownership status |
| `minCaratWeight`, `maxCaratWeight` | number | Carat weight range |
| `minSellingPrice`, `maxSellingPrice` | number | Selling price range |
| `minGemsExpense`, `maxGemsExpense` | number | Gems expense range |
| `minLength`, `maxLength` | number | Length range |
| `minBreadth`, `maxBreadth` | number | Breadth range |
| `minDepth`, `maxDepth` | number | Depth range |
| `isActive` | boolean | Filter by active |
| `isArchive`, `archived` | boolean | Filter by archived |
| `associatedEntity` | string | Filter by associated entity |
| `supplier` | string | Filter by supplier |
| `search` | string | Search query |

#### getDiamonds(params?)

Optional `GetDiamondsParams`:

| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Page number |
| `limit` | number | Page size |
| `sortBy` | `'diamondId' \| 'shape' \| 'caratWeight' \| 'createdAt' \| 'updatedAt' \| 'pricing.sellingPricePerCarat' \| 'clarity' \| 'cut'` | Sort field |
| `sortOrder` | `'asc' \| 'desc'` | Sort direction |
| `shape` | string | Filter by shape |
| `clarity` | string | Filter by clarity |
| `cut` | string | Filter by cut |
| `polish` | string | Filter by polish |
| `symmetry` | string | Filter by symmetry |
| `colorGrade` | string | Filter by color grade |
| `fancyColor` | string | Filter by fancy color |
| `treatment` | string | Filter by treatment |
| `certificateType` | string | Filter by certificate type |
| `warehouseType` | string | Filter by warehouse type |
| `status` | string | Filter by status |
| `stockType` | string | Filter by stock type |
| `ownershipStatus` | string | Filter by ownership status |
| `minCaratWeight`, `maxCaratWeight` | number | Carat weight range |
| `minSellingPrice`, `maxSellingPrice` | number | Selling price range |
| `minDiamondExpense`, `maxDiamondExpense` | number | Diamond expense range |
| `minDepthPercentage`, `maxDepthPercentage` | number | Depth % range |
| `minTablePercentage`, `maxTablePercentage` | number | Table % range |
| `minLength`, `maxLength` | number | Length range |
| `minBreadth`, `maxBreadth` | number | Breadth range |
| `minDepth`, `maxDepth` | number | Depth range |
| `isActive` | boolean | Filter by active |
| `isArchive`, `archived` | boolean | Filter by archived |
| `associatedEntity` | string | Filter by associated entity |
| `supplier` | string | Filter by supplier |
| `search` | string | Search query |

## Development

- `npm run generate` – regenerate client from `openapi/openapi.yaml` (uses openapi-typescript-codegen).
- `npm run build` – generate + compile TypeScript to `dist/`.

When the API changes, update `openapi/openapi.yaml` in this repo (or sync from the gateway’s openapi spec), then run `npm run generate` and `npm run build`.
