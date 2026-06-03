import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as rds from 'aws-cdk-lib/aws-rds';
import { aws_secretsmanager as secretsmanager } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { CartApiLambda } from './lambdas';
import { CartApiProxyResource } from './resources';

export interface CartApiConstructProps {
  vpc?: ec2.Vpc;
  dbInstance?: rds.DatabaseInstance;
  dbCredentialsSecret?: secretsmanager.Secret;
}

export class CartApiConstruct extends Construct {
  public readonly api: apigateway.RestApi;
  public readonly lambdaFunction: lambdaNodejs.NodejsFunction;

  constructor(scope: Construct, id: string, props?: CartApiConstructProps) {
    super(scope, id);

    this.lambdaFunction = new CartApiLambda(this, 'LambdaFunction', {
      vpc: props?.vpc,
      dbInstance: props?.dbInstance,
      dbCredentialsSecret: props?.dbCredentialsSecret,
    });

    this.api = new apigateway.RestApi(this, 'NestApi', {
      restApiName: 'Nest Service',
      description: 'This service serves a Nest.js application.',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [
          'Content-Type',
          'Authorization',
          'X-Amz-Date',
          'X-Api-Key',
          'X-Amz-Security-Token',
        ],
        allowCredentials: true,
      },
    });

    new CartApiProxyResource(this, 'CartApiProxyResource', {
      resource: this.api.root,
      handler: this.lambdaFunction,
    });
  }
}



