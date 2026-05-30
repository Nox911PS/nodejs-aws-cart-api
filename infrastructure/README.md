# cart-api infrastructure (CDK)

This CDK app is created in a separate directory from the NestJS API and follows the same stack/construct separation used in your sibling repos:

- `lib/stacks/cart-api-edge-stack.ts` - top-level stack composition.
- `lib/stacks/index.ts` - stack barrel exports.
- `lib/constructs/cart/cart-api.construct.ts` - API Gateway REST API + `NodejsFunction` for Nest.
- `lib/constructs/cart/lambdas/*` - Lambda definition(s).
- `lib/constructs/cart/resources/*` - API Gateway resource wiring.
- `lib/constructs/index.ts` - construct barrel exports.

Nest Lambda entrypoint: `src/lambda.ts`.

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

## Notes

- Lambda handler is `src/lambda.ts` and uses `serverless-http` with Nest `ExpressAdapter`.
