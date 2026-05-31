import * as path from 'path';
import { Duration } from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';

export class CartApiLambda extends lambdaNodejs.NodejsFunction {
  constructor(scope: Construct, id: string) {
    super(scope, id, {
      runtime: lambda.Runtime.NODEJS_20_X,
      entry: path.join(__dirname, '../../../../../src/lambda.ts'),
      handler: 'handler',
      timeout: Duration.seconds(30),
      memorySize: 512,
      depsLockFilePath: path.join(
        __dirname,
        '../../../../../package-lock.json',
      ),
      bundling: {
        externalModules: [
          '@nestjs/microservices',
          '@nestjs/microservices/microservices-module',
          '@nestjs/websockets/socket-module',
          'class-transformer',
          'class-validator',
        ],
      },
    });
  }
}
