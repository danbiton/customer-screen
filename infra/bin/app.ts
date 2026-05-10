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
  // SAP Shortcut uses eu-north-1; Customer Screen uses il-central-1 per the tech design.
  // Override with CDK_DEFAULT_REGION or the stackEnv context key if needed.
  region: process.env.CDK_DEFAULT_REGION,
};

// ── Stack 1: SAP Shortcut Service (existing, unchanged) ────────────────────────
new SapShortcutStack(app, `SapShortcutStack-${stage}`, {
  stage,
  allowedOrigins,
  env: { ...env, region: env.region || 'eu-west-1' },
});

// ── Stack 2: Customer Screen (M0 scaffold → M6 full feature) ──────────────────
new CustomerScreenStack(app, `CustomerScreenStack-${stage}`, {
  stage,
  allowedOrigins: [
    // Allow the SPA to be framed from SAP CRM and from itself (local dev)
    'https://*.crm.cloud.sap',
    ...(stage !== 'prod' ? ['http://localhost:3000'] : []),
    ...allowedOrigins.filter((o) => o !== '*'),
  ],
  alarmEmail,
  env: { ...env, region: env.region || 'il-central-1' },
  description: `Customer Screen — BFF Lambda + CloudFront SPA (${stage})`,
  tags: {
    Project: 'customer-screen',
    Stage: stage,
    ManagedBy: 'cdk',
  },
});
