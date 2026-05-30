import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { CartApiEdgeStack } from '../lib/stacks';

test('creates core API resources', () => {
  const app = new cdk.App();
  const stack = new CartApiEdgeStack(app, 'MyTestStack');
  const template = Template.fromStack(stack);

  template.resourceCountIs('AWS::Lambda::Function', 1);
  template.resourceCountIs('AWS::ApiGateway::RestApi', 1);
});
