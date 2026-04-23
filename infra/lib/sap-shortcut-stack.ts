import * as cdk from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import * as apigwIntegrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cloudwatchActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as sns from 'aws-cdk-lib/aws-sns';
import { Construct } from 'constructs';
import * as path from 'path';

interface SapShortcutStackProps extends cdk.StackProps {
  stage: string;
  allowedOrigins: string[];
}

export class SapShortcutStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: SapShortcutStackProps) {
    super(scope, id, props);

    const { stage, allowedOrigins } = props;
    const isProd = stage === 'prod';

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
        SAP_DEFAULT_USER: 'bpinst',
        NODE_OPTIONS: '--enable-source-maps',
        SSM_API_KEY_PARAM: `/sap-shortcut/${stage}/api-key`,
      },
      // logRetention is deprecated in favour of an explicit LogGroup construct, but
      // the construct fails when the log group already exists (Lambda auto-creates it).
      // logRetention uses putRetentionPolicy on the existing group, which is safe.
      logRetention: isProd ? logs.RetentionDays.ONE_MONTH : logs.RetentionDays.ONE_WEEK,
      tracing: isProd ? lambda.Tracing.ACTIVE : lambda.Tracing.DISABLED,
    });

    // Grant Lambda read access to its API key in SSM Parameter Store.
    // The parameter itself is created manually (never committed to code).
    fn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['ssm:GetParameter'],
      resources: [`arn:aws:ssm:${this.region}:${this.account}:parameter/sap-shortcut/${stage}/api-key`],
    }));

    // ========================================================
    // API Gateway HTTP API
    // ========================================================
    const httpApi = new apigw.HttpApi(this, 'SapShortcutApi', {
      apiName: `sap-shortcut-api-${stage}`,
      description: `SAP Shortcut file generator (${stage})`,
      corsPreflight: {
        allowOrigins: allowedOrigins,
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
    // Rate Limiting — API Gateway stage throttling
    // Note: WAF WebACLAssociation does not support HTTP API (v2) ARNs,
    // only REST API (v1). Using built-in stage throttling instead.
    // ========================================================
    const cfnStage = httpApi.defaultStage?.node.defaultChild as apigw.CfnStage;
    cfnStage.defaultRouteSettings = {
      throttlingBurstLimit: 50,
      throttlingRateLimit: 1,
    };

    // ========================================================
    // CloudWatch Alarms (prod only)
    // ========================================================
    if (isProd) {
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

      new cdk.CfnOutput(this, 'AlarmTopicArn', {
        value: alarmTopic.topicArn,
        description: 'SNS topic for CloudWatch alarms — subscribe your email here',
      });
    }

    // ========================================================
    // Outputs
    // ========================================================
    new cdk.CfnOutput(this, 'ApiEndpoint', {
      value: `${httpApi.apiEndpoint}/api/sap-shortcut`,
      description: 'Full API endpoint URL — use this in Postman or CRM config',
    });
  }
}
