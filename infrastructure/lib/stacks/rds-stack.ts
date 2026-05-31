import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { RdsConstruct } from '../constructs';

/**
 * RDS Database Stack
 * Creates a PostgreSQL database instance with proper VPC configuration
 */
export class RdsStack extends cdk.Stack {
  public readonly dbInstance: any;
  public readonly dbCredentialsSecret: any;
  public readonly vpc: any;

  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const rds = new RdsConstruct(this, 'RdsConstruct');

    // Export properties from construct
    this.dbInstance = rds.dbInstance;
    this.dbCredentialsSecret = rds.dbCredentialsSecret;
    this.vpc = rds.vpc;

    // Output database endpoint
    new cdk.CfnOutput(this, 'DbEndpoint', {
      value: this.dbInstance.dbInstanceEndpointAddress,
      exportName: `${this.stackName}:DbEndpoint`,
    });

    new cdk.CfnOutput(this, 'DbPort', {
      value: String(this.dbInstance.dbInstanceEndpointPort),
      exportName: `${this.stackName}:DbPort`,
    });

    new cdk.CfnOutput(this, 'DbName', {
      value: 'cartdb',
      exportName: `${this.stackName}:DbName`,
    });

    new cdk.CfnOutput(this, 'DbCredentialsArn', {
      value: this.dbCredentialsSecret.secretArn,
      exportName: `${this.stackName}:DbCredentialsArn`,
    });
  }
}


