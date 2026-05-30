import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { CartApiConstruct } from '../constructs';

export class CartApiEdgeStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const api = new CartApiConstruct(this, 'CartApiConstruct');

    new cdk.CfnOutput(this, 'RestApiEndpoint', {
      value: api.api.url,
      exportName: `${this.stackName}:RestApiEndpoint`,
    });
  }
}
