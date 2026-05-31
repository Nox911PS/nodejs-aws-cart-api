import { aws_secretsmanager as secretsmanager } from 'aws-cdk-lib';
import { Construct } from 'constructs';

export interface RdsCredentialsConstructProps {}

/**
 * RDS Credentials Construct
 * Manages database credentials in AWS Secrets Manager
 */
export class RdsCredentialsConstruct extends Construct {
  public readonly secret: secretsmanager.Secret;

  constructor(scope: Construct, id: string, props?: RdsCredentialsConstructProps) {
    super(scope, id);

    // Create secrets for database credentials
    this.secret = new secretsmanager.Secret(this, 'DbCredentials', {
      secretName: `rds-credentials`,
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          username: 'cartadmin',
        }),
        excludePunctuation: true,
        includeSpace: false,
        generateStringKey: 'password',
      },
    });
  }
}

