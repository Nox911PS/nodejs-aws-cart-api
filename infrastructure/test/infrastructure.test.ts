import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { CartApiEdgeStack } from '../lib/stacks';

test('creates core edge API resources', () => {
  const app = new cdk.App();
  const stack = new CartApiEdgeStack(app, 'MyTestStack');
  const template = Template.fromStack(stack);

  template.resourceCountIs('AWS::Lambda::Function', 1);
  template.resourceCountIs('AWS::ApiGatewayV2::Api', 1);
  template.resourceCountIs('AWS::CloudFront::Distribution', 1);
});
