#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { SapShortcutStack } from '../lib/sap-shortcut-stack';
import { CustomerScreenStack } from '../lib/customer-screen-stack';

const app = new cdk.App();

const stage = (app.node.tryGetContext('stage') as string) || 'dev';
const allowedOrigins: string[] =
  (app.node.tryGetContext('allowedOrigins') as string[] | undefined) ?? ['*'];
const alarmEmail: string | undefined = app.node.tryGetContext('alarmEmail') as string | undefined;

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  // Both stacks deploy to eu-north-1.
  // Override with CDK_DEFAULT_REGION if needed.
  region: process.env.CDK_DEFAULT_REGION,
};

// ── Stack 1: SAP Shortcut Service (existing, unchanged) ────────────────────────
new SapShortcutStack(app, `SapShortcutStack-${stage}`, {
  stage,
  allowedOrigins,
  env: { ...env, region: env.region || 'eu-north-1' },
});

// ── Stack 2: Customer Screen (M0 scaffold → M6 full feature) ──────────────────
new CustomerScreenStack(app, `CustomerScreenStack-${stage}`, {
  stage,
  // SAP Sales Cloud V2 exact origin unknown until O-1 is resolved.
  // Replace '*' with the real origin (e.g. 'https://myco.crm.cloud.sap') once known.
  allowedOrigins: [
    ...(stage !== 'prod' ? ['http://localhost:3000'] : []),
    ...allowedOrigins,
  ],
  alarmEmail,
  env: { ...env, region: env.region || 'eu-north-1' },
  description: `Customer Screen — BFF Lambda + CloudFront SPA (${stage})`,
  tags: {
    Project: 'customer-screen',
    Stage: stage,
    ManagedBy: 'cdk',
  },
});
