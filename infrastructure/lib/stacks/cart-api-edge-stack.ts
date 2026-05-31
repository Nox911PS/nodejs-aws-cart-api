import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { CartApiConstruct } from '../constructs';
import { RdsStack } from './rds-stack';

export interface CartApiEdgeStackProps extends cdk.StackProps {
  rdsStack?: RdsStack;
}

export class CartApiEdgeStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: CartApiEdgeStackProps) {
    super(scope, id, props);

    const api = new CartApiConstruct(this, 'CartApiConstruct', {
      vpc: props?.rdsStack?.vpc,
      dbInstance: props?.rdsStack?.dbInstance,
      dbCredentialsSecret: props?.rdsStack?.dbCredentialsSecret,
    });

    new cdk.CfnOutput(this, 'RestApiEndpoint', {
      value: api.api.url,
      exportName: `${this.stackName}:RestApiEndpoint`,
    });
  }
}
