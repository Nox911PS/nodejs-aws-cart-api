import { Injectable, Logger } from '@nestjs/common';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import { CartEntity, CartItemEntity } from '../cart/entities';

@Injectable()
export class DatabaseConfigService {
  private readonly logger = new Logger(DatabaseConfigService.name);
  private secretsClient: SecretsManagerClient;

  constructor() {
    this.secretsClient = new SecretsManagerClient({ region: process.env.AWS_REGION || 'eu-north-1' });
  }

  async getTypeOrmConfig(): Promise<TypeOrmModuleOptions> {
    const dbHost = process.env.DB_HOST;
    const dbPort = parseInt(process.env.DB_PORT || '5432');
    const dbName = process.env.DB_NAME || 'cartdb';
    const dbCredentialsSecretArn = process.env.DB_CREDENTIALS_SECRET_ARN;

    let dbUsername = 'cartadmin';
    let dbPassword = '';

    // If in Lambda environment with AWS Secrets Manager, fetch credentials
    if (dbCredentialsSecretArn) {
      try {
        const secret = await this.secretsClient.send(
          new GetSecretValueCommand({
            SecretId: dbCredentialsSecretArn,
          }),
        );

        if (secret.SecretString) {
          const parsedSecret = JSON.parse(secret.SecretString);
          dbUsername = parsedSecret.username || dbUsername;
          dbPassword = parsedSecret.password || '';
        }
      } catch (error) {
        this.logger.error('Failed to fetch DB credentials from Secrets Manager', error);
        throw new Error('Cannot retrieve database credentials');
      }
    } else {
      // Fallback: use explicit DB_PASSWORD if provided
      dbPassword = process.env.DB_PASSWORD || '';
    }

    const config: TypeOrmModuleOptions = {
      type: 'postgres',
      host: dbHost,
      port: dbPort,
      username: dbUsername,
      password: dbPassword,
      database: dbName,
      entities: [CartEntity, CartItemEntity],
      synchronize: true,
      logging: true,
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


