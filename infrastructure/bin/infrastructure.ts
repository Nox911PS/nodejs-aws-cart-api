#!/usr/bin/env node
import 'dotenv/config';
import * as cdk from 'aws-cdk-lib';
import { CartApiEdgeStack } from '../lib/stacks';
import { RdsStack } from '../lib/stacks';

const app = new cdk.App();

const env = {
  account: process.env.CDK_ACCOUNT || process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_REGION || process.env.CDK_DEFAULT_REGION,
};

// Create RDS stack first
const rdsStack = new RdsStack(app, 'RdsStack', { env });

// Create API stack with RDS dependencies
new CartApiEdgeStack(app, 'CartApiEdgeStack', {
  env,
  rdsStack,
});


