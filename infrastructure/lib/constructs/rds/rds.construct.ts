import * as rds from 'aws-cdk-lib/aws-rds';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { aws_secretsmanager as secretsmanager } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { RdsVpcConstruct } from './vpcs';
import { RdsCredentialsConstruct } from './credentials';
import { RdsInstanceConstruct } from './instances';

export interface RdsConstructProps {}

/**
 * RDS Database Construct
 * Orchestrates PostgreSQL database instance, VPC, and credentials
 */
export class RdsConstruct extends Construct {
  public readonly dbInstance: rds.DatabaseInstance;
  public readonly dbCredentialsSecret: secretsmanager.Secret;
  public readonly vpc: ec2.Vpc;

  constructor(scope: Construct, id: string, props?: RdsConstructProps) {
    super(scope, id);

    // Create VPC
    const vpcConstruct = new RdsVpcConstruct(this, 'VpcConstruct');
    this.vpc = vpcConstruct.vpc;

    // Add VPC Endpoint for Secrets Manager so Lambda in VPC can access it
    this.vpc.addInterfaceEndpoint('SecretsManagerEndpoint', {
      service: ec2.InterfaceVpcEndpointAwsService.SECRETS_MANAGER,
    });

    // Create credentials
    const credentialsConstruct = new RdsCredentialsConstruct(this, 'CredentialsConstruct');
    this.dbCredentialsSecret = credentialsConstruct.secret;

    // Create database instance
    const instanceConstruct = new RdsInstanceConstruct(this, 'InstanceConstruct', {
      vpc: this.vpc,
      secret: this.dbCredentialsSecret,
    });
    this.dbInstance = instanceConstruct.instance;
  }
}


