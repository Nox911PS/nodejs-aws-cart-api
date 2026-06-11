import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import { CartApiResourceProps } from './model';

export class CartApiProxyResource extends Construct {
  constructor(scope: Construct, id: string, props: CartApiResourceProps) {
    super(scope, id);

    const integration = new apigateway.LambdaIntegration(props.handler);

    // Proxy all methods/paths to the Nest Lambda handler.
    props.resource.addMethod('ANY', integration);
    props.resource.addProxy({
      defaultIntegration: integration,
      anyMethod: true,
    });
  }
}

