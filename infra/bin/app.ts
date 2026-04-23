#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { SapShortcutStack } from '../lib/sap-shortcut-stack';

const app = new cdk.App();

const stage = app.node.tryGetContext('stage') || 'dev';
const allowedOrigins: string[] = app.node.tryGetContext('allowedOrigins') ?? ['*'];

new SapShortcutStack(app, `SapShortcutStack-${stage}`, {
  stage,
  allowedOrigins,
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'eu-west-1',
  },
});
