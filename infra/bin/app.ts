#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { SapShortcutStack } from '../lib/sap-shortcut-stack';

const app = new cdk.App();

const stage = app.node.tryGetContext('stage') || 'dev';
const crmAllowedOrigins = app.node.tryGetContext('crmAllowedOrigins') || ['*'];
const domainName = app.node.tryGetContext('domainName') || 'sap-shortcut.abra-it.com';
const hostedZoneName = app.node.tryGetContext('hostedZoneName') || 'abra-it.com';

new SapShortcutStack(app, `SapShortcutStack-${stage}`, {
  stage,
  crmAllowedOrigins,
  domainName,
  hostedZoneName,
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'eu-west-1',
  },
});
