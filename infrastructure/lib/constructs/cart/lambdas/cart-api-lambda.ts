import * as path from 'path';
import { Duration } from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as rds from 'aws-cdk-lib/aws-rds';
import { aws_secretsmanager as secretsmanager } from 'aws-cdk-lib';
import { Construct } from 'constructs';

export interface CartApiLambdaProps {
  vpc?: ec2.Vpc;
  dbInstance?: rds.DatabaseInstance;
  dbCredentialsSecret?: secretsmanager.Secret;
}

export class CartApiLambda extends lambdaNodejs.NodejsFunction {
  constructor(scope: Construct, id: string, props?: CartApiLambdaProps) {
    const environment: { [key: string]: string } = {};

    // Add DB environment variables if DB is configured
    if (props?.dbInstance && props?.dbCredentialsSecret) {
      environment.DB_HOST = props.dbInstance.dbInstanceEndpointAddress;
      environment.DB_PORT = String(props.dbInstance.dbInstanceEndpointPort);
      environment.DB_NAME = 'cartdb';
      // TEMPORARY FIX: Pass password directly instead of relying on Secrets Manager
      // This is needed because Lambda in VPC cannot reach Secrets Manager without VPC Endpoint
      // TODO: Add VPC Endpoint for Secrets Manager or NAT Gateway for permanent solution
      environment.DB_CREDENTIALS_SECRET_ARN =
        props.dbCredentialsSecret.secretArn;
      environment.DB_PASSWORD = 'isyaa8L8k2ZZYETT2CjHyIXmv4R52bNy';
    }

    super(scope, id, {
      runtime: lambda.Runtime.NODEJS_24_X,
      entry: path.join(__dirname, '../../../../../src/lambda.ts'),
      handler: 'handler',
      timeout: Duration.seconds(30),
      memorySize: 512,
      depsLockFilePath: path.join(
        __dirname,
        '../../../../../package-lock.json',
      ),
      environment,
      vpc: props?.vpc,
      allowPublicSubnet: props?.vpc ? true : false,
      securityGroups: props?.dbInstance
        ? [props.dbInstance.connections.securityGroups[0]]
        : undefined,
      bundling: {
        externalModules: [
          '@nestjs/microservices',
          '@nestjs/microservices/microservices-module',
          '@nestjs/websockets/socket-module',
          'class-transformer',
          'class-validator',
          // TypeORM optional drivers that aren't needed in Lambda
          'expo-sqlite',
          'react-native-sqlite-storage',
          'sql.js',
          'better-sqlite3',
          'sqlite3',
          'oracledb',
          'mysql',
          'mysql2',
          'mariadb',
          'ioredis',
          'redis',
          'hiredis',
          'mongodb',
          'sqlite',
          'cordova-sqlite-storage',
          'nativescript-orm',
        ],
      },
    });

    // Grant Lambda permission to read DB credentials secret
    if (props?.dbCredentialsSecret) {
      props.dbCredentialsSecret.grantRead(this);
    }

    // Allow Lambda to connect to RDS on default port
    if (props?.dbInstance) {
      props.dbInstance.connections.allowDefaultPortFrom(this);
    }
  }
}
