# CaratLogic Node.js SDK

```ts
import { CaratLogicClient } from 'caratlogic-node-sdk';

const client = new CaratLogicClient({
  baseUrl: 'https://api-dev.caratlogic.com',
  clientId: process.env.CARATLOGIC_CLIENT_ID!,
  clientSecret: process.env.CARATLOGIC_CLIENT_SECRET!,
});

const gems = await client.inventory.listGems({ page: 1, limit: 20 });
const gem = await client.inventory.getGem({ stockId: 'BX1564' });
const hold = await client.holds.createHold({ requestBody: { items: [{ stockId: 'BX1564' }], duration: 2 } });
```

The client logs in on the first call and renews the token itself. Use it on a server only: the client secret must not reach a browser.

| Method | Endpoint |
|---|---|
| `inventory.listGems({ ...filters })` | `GET /api/v1/inventory/gem` |
| `inventory.getGem({ stockId })` | `GET /api/v1/inventory/gem/{stockId}` |
| `inventory.listDiamonds({ ...filters })` | `GET /api/v1/inventory/diamond` |
| `inventory.getDiamond({ stockId })` | `GET /api/v1/inventory/diamond/{stockId}` |
| `holds.listHolds({ page, limit, status })` | `GET /api/v1/inventory/holds` |
| `holds.createHold({ requestBody })` | `POST /api/v1/inventory/holds` |
| `holds.getHold({ holdId })` | `GET /api/v1/inventory/holds/{holdId}` |
| `holds.releaseHold({ holdId })` | `POST /api/v1/inventory/holds/{holdId}/release` |

To list without filters, pass an empty object: `listGems({})`.

A refused API call throws an `ApiError` with `status` and `body` (`code`, `description`). A failed login throws an `AxiosError`.

## Development

The methods are generated from `openapi/openapi.yaml`, a copy of the API gateway's spec. Each endpoint's `operationId` is its method name. Only the login, in `src/client.ts`, is written by hand.

```bash
npm run sync-spec   # copy the spec from ../caratlogic-api-gateway
npm run build       # generate and compile
npm test
```
