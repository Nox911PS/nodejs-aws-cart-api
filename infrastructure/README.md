# cart-api infrastructure (CDK)

This CDK app is created in a separate directory from the NestJS API and follows the same stack/construct separation used in your sibling repos:

- `lib/stacks/cart-api-edge-stack.ts` - top-level stack composition.
- `lib/stacks/index.ts` - stack barrel exports.
- `lib/constructs/cart-api.construct.ts` - API Gateway HTTP API + Lambda origin.
- `lib/constructs/edge-distribution.construct.ts` - CloudFront distribution in front of the API.
- `lib/constructs/index.ts` - construct barrel exports.

## Commands

```bash
npm install
npm run build
npm test
npx cdk synth
```

## Deploy

```bash
npx cdk bootstrap
npx cdk deploy
```

## Environment variables

- `CDK_ACCOUNT` and `CDK_REGION` (optional, fallback to `CDK_DEFAULT_ACCOUNT` / `CDK_DEFAULT_REGION`)
- `STAGE_NAME` (optional, defaults to `dev`)

## Notes

- Current Lambda handler is a lightweight placeholder under `lambda/cart-api-origin/index.js`.
- You can replace that handler with a real integration to the NestJS API when ready.
