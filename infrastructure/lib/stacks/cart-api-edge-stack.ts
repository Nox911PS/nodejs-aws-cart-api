import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { CartApiConstruct, EdgeDistributionConstruct } from '../constructs';

export interface CartApiEdgeStackProps extends cdk.StackProps {
  readonly stageName?: string;
}

export class CartApiEdgeStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: CartApiEdgeStackProps) {
    super(scope, id, props);

    const api = new CartApiConstruct(this, 'CartApiConstruct', {
      stageName: props?.stageName ?? this.node.tryGetContext('stage') ?? 'dev',
    });

    const edge = new EdgeDistributionConstruct(
      this,
      'EdgeDistributionConstruct',
      {
        apiEndpoint: api.httpApi.apiEndpoint,
      },
    );

    new cdk.CfnOutput(this, 'HttpApiEndpoint', {
      value: api.httpApi.apiEndpoint,
      exportName: `${this.stackName}:HttpApiEndpoint`,
    });

    new cdk.CfnOutput(this, 'CloudFrontDomainName', {
      value: edge.distribution.distributionDomainName,
      exportName: `${this.stackName}:CloudFrontDomainName`,
    });
  }
}
