#!/usr/bin/env node
import 'dotenv/config';
import * as cdk from 'aws-cdk-lib';
import { CartApiEdgeStack } from '../lib/stacks';

const app = new cdk.App();

new CartApiEdgeStack(app, 'CartApiEdgeStack', {
  env: {
    account: process.env.CDK_ACCOUNT || process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_REGION || process.env.CDK_DEFAULT_REGION,
  },
  stageName: process.env.STAGE_NAME,
});
