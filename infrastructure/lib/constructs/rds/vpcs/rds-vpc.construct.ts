import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { Construct } from 'constructs';

export interface RdsVpcConstructProps {}

/**
 * RDS VPC Construct
 * Creates and configures VPC for RDS database
 */
export class RdsVpcConstruct extends Construct {
  public readonly vpc: ec2.Vpc;

  constructor(scope: Construct, id: string, props?: RdsVpcConstructProps) {
    super(scope, id);

    // Create VPC for database
    this.vpc = new ec2.Vpc(this, 'Vpc', {
      maxAzs: 2,
      subnetConfiguration: [
        {
          cidrMask: 24,
          name: 'PublicSubnet',
          subnetType: ec2.SubnetType.PUBLIC,
        },
      ],
    });
  }
}

