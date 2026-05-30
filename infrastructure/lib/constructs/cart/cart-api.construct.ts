import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import { CartApiLambda } from './lambdas';
import { CartApiProxyResource } from './resources';

export class CartApiConstruct extends Construct {
  public readonly api: apigateway.RestApi;
  public readonly lambdaFunction: lambdaNodejs.NodejsFunction;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.lambdaFunction = new CartApiLambda(this, 'LambdaFunction');

    this.api = new apigateway.RestApi(this, 'NestApi', {
      restApiName: 'Nest Service',
      description: 'This service serves a Nest.js application.',
    });

    new CartApiProxyResource(this, 'CartApiProxyResource', {
      resource: this.api.root,
      handler: this.lambdaFunction,
    });
  }
}



