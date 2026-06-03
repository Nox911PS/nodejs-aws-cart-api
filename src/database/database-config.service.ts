import { Injectable } from '@nestjs/common';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';
import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from '@aws-sdk/client-secrets-manager';
import { CartEntity, CartItemEntity } from '../cart/entities';

@Injectable()
export class DatabaseConfigService implements TypeOrmOptionsFactory {
  private secretsClient: SecretsManagerClient;

  constructor() {
    this.secretsClient = new SecretsManagerClient({
      region: process.env.AWS_REGION || 'eu-north-1',
    });
  }

  async createTypeOrmOptions(): Promise<TypeOrmModuleOptions> {
    const dbHost = process.env.DB_HOST;
    const dbPort = parseInt(process.env.DB_PORT || '5432');
    const dbName = process.env.DB_NAME || 'cartdb';
    const dbCredentialsSecretArn = process.env.DB_CREDENTIALS_SECRET_ARN;
    const isLambda = process.env.AWS_LAMBDA_FUNCTION_NAME;

    let dbUsername = 'cartadmin';
    let dbPassword = process.env.DB_PASSWORD || '';

    // If Secrets Manager is configured, try to fetch credentials
    if (dbCredentialsSecretArn) {
      try {
        // Add timeout to prevent indefinite wait
        const secretPromise = this.secretsClient.send(
          new GetSecretValueCommand({
            SecretId: dbCredentialsSecretArn,
          }),
        );

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error('Secrets Manager fetch timeout after 10s')),
            10000,
          ),
        );

        const secret = (await Promise.race([
          secretPromise,
          timeoutPromise,
        ])) as any;

        if (secret?.SecretString) {
          const parsedSecret = JSON.parse(secret.SecretString);

          dbUsername = parsedSecret.username || dbUsername;
          dbPassword = parsedSecret.password || '';

          console.log(
            `Successfully fetched credentials from Secrets Manager - User: ${dbUsername}`,
          );
        } else {
          console.error('Secret returned but SecretString is empty or missing');
        }
      } catch (error) {
        console.error(
          'Failed to fetch DB credentials from Secrets Manager:',
          error,
        );
        throw new Error('Cannot retrieve database credentials');
      }
    }

    const config: TypeOrmModuleOptions = {
      type: 'postgres',
      host: dbHost,
      port: dbPort,
      username: dbUsername,
      password: dbPassword,
      database: dbName,
      entities: [CartEntity, CartItemEntity],
      // Disable schema sync in Lambda
      synchronize: isLambda ? false : true,
      logging: !isLambda, // Enable logging in non-Lambda environments
      maxQueryExecutionTime: 1000,
      ssl: dbHost
        ? ({
            rejectUnauthorized: false,
          } as any)
        : undefined,
    };

    return config;
  }
}
