import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import * as apigwIntegrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import * as wafv2 from 'aws-cdk-lib/aws-wafv2';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cloudwatchActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as route53Targets from 'aws-cdk-lib/aws-route53-targets';
import { Construct } from 'constructs';
import * as path from 'path';

interface SapShortcutStackProps extends cdk.StackProps {
  stage: string;
  crmAllowedOrigins: string[];
  domainName: string;
  hostedZoneName: string;
}

export class SapShortcutStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: SapShortcutStackProps) {
    super(scope, id, props);

    const { stage, crmAllowedOrigins, domainName, hostedZoneName } = props;

    // prod: sap-shortcut.abra-it.com  |  others: {stage}-sap-shortcut.abra-it.com
    const customDomain = stage === 'prod' ? domainName : `${stage}-${domainName}`;

    // ========================================================
    // Secrets Manager — SAP connection details
    // ========================================================
    const sapSecret = new secretsmanager.Secret(this, 'SapSecret', {
      secretName: `sap-shortcut/${stage}/sap-config`,
      description: 'SAP system configuration (client, system name, etc.)',
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          SAP_CLIENT: '100',
          SAP_SYSTEM_NAME: 'PRD',
          SAP_DEFAULT_LANG: 'HE',
        }),
        generateStringKey: 'placeholder',
      },
    });

    // ========================================================
    // Lambda Function
    // ========================================================
    const fn = new lambda.Function(this, 'SapShortcutFn', {
      functionName: `sap-shortcut-${stage}`,
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'src/handler.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '..', '..'), {
        exclude: [
          'infra/**',
          '.github/**',
          'test/**',
          '.git/**',
          '*.md',
          '.eslintrc*',
          'coverage/**',
        ],
      }),
      memorySize: 256,
      timeout: cdk.Duration.seconds(10),
      environment: {
        STAGE: stage,
        SAP_CLIENT: '100',
        SAP_DEFAULT_LANG: 'HE',
        NODE_OPTIONS: '--enable-source-maps',
      },
      logRetention: logs.RetentionDays.ONE_MONTH,
      tracing: lambda.Tracing.ACTIVE,
    });

    sapSecret.grantRead(fn);

    // ========================================================
    // API Gateway HTTP API
    // ========================================================
    const httpApi = new apigw.HttpApi(this, 'SapShortcutApi', {
      apiName: `sap-shortcut-api-${stage}`,
      description: `SAP Shortcut file generator (${stage})`,
      corsPreflight: {
        allowOrigins: crmAllowedOrigins,
        allowMethods: [apigw.CorsHttpMethod.GET, apigw.CorsHttpMethod.OPTIONS],
        allowHeaders: ['Content-Type', 'Authorization'],
        maxAge: cdk.Duration.hours(1),
      },
    });

    const lambdaIntegration = new apigwIntegrations.HttpLambdaIntegration(
      'LambdaIntegration',
      fn,
    );

    httpApi.addRoutes({
      path: '/api/sap-shortcut',
      methods: [apigw.HttpMethod.GET],
      integration: lambdaIntegration,
    });

    // ========================================================
    // Custom Domain (ACM + Route53)
    // ========================================================
    const hostedZone = route53.HostedZone.fromLookup(this, 'HostedZone', {
      domainName: hostedZoneName,
    });

    const certificate = new acm.Certificate(this, 'Certificate', {
      domainName: customDomain,
      validation: acm.CertificateValidation.fromDns(hostedZone),
    });

    const domain = new apigw.DomainName(this, 'DomainName', {
      domainName: customDomain,
      certificate,
    });

    new apigw.ApiMapping(this, 'ApiMapping', {
      api: httpApi,
      domainName: domain,
    });

    new route53.ARecord(this, 'DomainARecord', {
      zone: hostedZone,
      recordName: customDomain,
      target: route53.RecordTarget.fromAlias(
        new route53Targets.ApiGatewayv2DomainProperties(
          domain.regionalDomainName,
          domain.regionalHostedZoneId,
        ),
      ),
    });

    // ========================================================
    // WAF v2 — Rate Limiting
    // ========================================================
    const webAcl = new wafv2.CfnWebACL(this, 'WebAcl', {
      name: `sap-shortcut-waf-${stage}`,
      scope: 'REGIONAL',
      defaultAction: { allow: {} },
      visibilityConfig: {
        sampledRequestsEnabled: true,
        cloudWatchMetricsEnabled: true,
        metricName: `sap-shortcut-waf-${stage}`,
      },
      rules: [
        {
          name: 'RateLimitPerIP',
          priority: 1,
          action: { block: {} },
          visibilityConfig: {
            sampledRequestsEnabled: true,
            cloudWatchMetricsEnabled: true,
            metricName: `sap-shortcut-ratelimit-${stage}`,
          },
          statement: {
            rateBasedStatement: {
              limit: 300,
              aggregateKeyType: 'IP',
            },
          },
        },
        {
          name: 'AWSManagedRulesCommonRuleSet',
          priority: 2,
          overrideAction: { none: {} },
          visibilityConfig: {
            sampledRequestsEnabled: true,
            cloudWatchMetricsEnabled: true,
            metricName: `sap-shortcut-common-rules-${stage}`,
          },
          statement: {
            managedRuleGroupStatement: {
              vendorName: 'AWS',
              name: 'AWSManagedRulesCommonRuleSet',
            },
          },
        },
      ],
    });

    const stageArn = `arn:aws:apigateway:${this.region}::/apis/${httpApi.httpApiId}/stages/$default`;
    new wafv2.CfnWebACLAssociation(this, 'WebAclAssociation', {
      webAclArn: webAcl.attrArn,
      resourceArn: stageArn,
    });

    // ========================================================
    // CloudWatch Alarms
    // ========================================================
    const alarmTopic = new sns.Topic(this, 'AlarmTopic', {
      topicName: `sap-shortcut-alarms-${stage}`,
    });

    new cloudwatch.Alarm(this, 'ServerErrorAlarm', {
      alarmName: `sap-shortcut-5xx-${stage}`,
      metric: new cloudwatch.Metric({
        namespace: 'AWS/ApiGateway',
        metricName: '5xx',
        dimensionsMap: { ApiId: httpApi.httpApiId },
        statistic: 'Sum',
        period: cdk.Duration.minutes(5),
      }),
      threshold: 5,
      evaluationPeriods: 2,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    }).addAlarmAction(new cloudwatchActions.SnsAction(alarmTopic));

    new cloudwatch.Alarm(this, 'LatencyAlarm', {
      alarmName: `sap-shortcut-latency-p95-${stage}`,
      metric: fn.metricDuration({ statistic: 'p95' }),
      threshold: 3000,
      evaluationPeriods: 3,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    }).addAlarmAction(new cloudwatchActions.SnsAction(alarmTopic));

    new cloudwatch.Alarm(this, 'LambdaErrorAlarm', {
      alarmName: `sap-shortcut-lambda-errors-${stage}`,
      metric: fn.metricErrors({ statistic: 'Sum', period: cdk.Duration.minutes(5) }),
      threshold: 3,
      evaluationPeriods: 2,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    }).addAlarmAction(new cloudwatchActions.SnsAction(alarmTopic));

    // ========================================================
    // Outputs
    // ========================================================
    new cdk.CfnOutput(this, 'ApiEndpoint', {
      value: `https://${customDomain}/api/sap-shortcut`,
      description: 'Full API endpoint URL — use this in Postman or CRM config',
    });

    new cdk.CfnOutput(this, 'AlarmTopicArn', {
      value: alarmTopic.topicArn,
      description: 'SNS topic for CloudWatch alarms — subscribe your email here',
    });
  }
}
