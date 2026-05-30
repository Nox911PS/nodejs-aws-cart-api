import * as path from 'path';
import { Duration } from 'aws-cdk-lib';
import { HttpMethod, HttpApi } from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import {
  Runtime,
  Function as LambdaFunction,
  Code,
} from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';

export interface CartApiConstructProps {
  stageName: string;
}

export class CartApiConstruct extends Construct {
  public readonly httpApi: HttpApi;

  constructor(scope: Construct, id: string, props: CartApiConstructProps) {
    super(scope, id);

    const originHandler = new LambdaFunction(this, 'OriginHandler', {
      runtime: Runtime.NODEJS_24_X,
      handler: 'index.handler',
      timeout: Duration.seconds(10),
      code: Code.fromAsset(
        path.join(__dirname, '../../lambda/cart-api-origin'),
      ),
      environment: {
        STAGE_NAME: props.stageName,
      },
    });

    this.httpApi = new HttpApi(this, 'HttpApi', {
      apiName: `cart-api-${props.stageName}`,
      createDefaultStage: true,
    });

    this.httpApi.addRoutes({
      path: '/ping',
      methods: [HttpMethod.GET],
      integration: new HttpLambdaIntegration('PingIntegration', originHandler),
    });

    this.httpApi.addRoutes({
      path: '/{proxy+}',
      methods: [HttpMethod.ANY],
      integration: new HttpLambdaIntegration('ProxyIntegration', originHandler),
    });
  }
}
