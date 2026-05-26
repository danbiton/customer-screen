import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaNode from 'aws-cdk-lib/aws-lambda-nodejs';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import * as apigwIntegrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cloudwatchActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as snsSubscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as events from 'aws-cdk-lib/aws-events';
import * as eventsTargets from 'aws-cdk-lib/aws-events-targets';
import { Construct } from 'constructs';
import * as path from 'path';

export interface CustomerScreenStackProps extends cdk.StackProps {
  stage: string;
  /** Origins the SPA is allowed to be framed from (default: *.crm.cloud.sap) */
  allowedOrigins?: string[];
  /** Email address for CloudWatch alarm notifications (prod) */
  alarmEmail?: string;
  /** Custom domain for the CloudFront distribution (optional) */
  domainName?: string;
}

export class CustomerScreenStack extends cdk.Stack {
  public readonly apiEndpoint: string;
  public readonly cdnUrl: string;

  constructor(scope: Construct, id: string, props: CustomerScreenStackProps) {
    super(scope, id, props);

    const { stage, allowedOrigins = ['*'], alarmEmail } = props;
    const isProd = stage === 'prod';

    // ── Secrets Manager ────────────────────────────────────────────────────────
    // Four secrets per §8.3 of the technical design.
    // Values are intentionally empty strings at deploy time — rotate manually
    // via the console or AWS CLI after first deploy.
    const v2TechUserSecret = new secretsmanager.Secret(this, 'V2TechUserSecret', {
      secretName: 'customer-screen/sap-v2/technical-user',
      description: 'SAP Sales Cloud V2 technical user credentials {username, password}',
      secretStringValue: cdk.SecretValue.unsafePlainText(
        JSON.stringify({ username: 'PLACEHOLDER', password: 'PLACEHOLDER' }),
      ),
    });

    const v2ApiKeySecret = new secretsmanager.Secret(this, 'V2ApiKeySecret', {
      secretName: 'customer-screen/sap-v2/api-key',
      description: 'SAP Sales Cloud V2 static APIKey header for phone/task services',
      secretStringValue: cdk.SecretValue.unsafePlainText('PLACEHOLDER'),
    });

    const eccCredentialsSecret = new secretsmanager.Secret(this, 'ECCCredentialsSecret', {
      secretName: 'customer-screen/sap-ecc/credentials',
      description: 'SAP ECC Basic Auth credentials {username, password}',
      secretStringValue: cdk.SecretValue.unsafePlainText(
        JSON.stringify({ username: 'PLACEHOLDER', password: 'PLACEHOLDER' }),
      ),
    });

    const jwtSigningKeySecret = new secretsmanager.Secret(this, 'JwtSigningKeySecret', {
      secretName: 'customer-screen/jwt-signing-key',
      description: 'HMAC key for short-lived SPA session JWTs (15 min)',
      generateSecretString: {
        excludePunctuation: true,
        passwordLength: 64,
      },
    });

    // ── SSM Parameter Store placeholder ───────────────────────────────────────
    // Fixed email recipients and SAP base URLs are loaded from SSM at cold start
    // so they can be updated without redeploying. Populate via console / CLI.
    new ssm.StringParameter(this, 'SapV2BaseUrl', {
      parameterName: `/customer-screen/${stage}/sap/v2-base-url`,
      stringValue: 'https://PLACEHOLDER.crm.ondemand.com/sap/c4c/odata/v1',
      description: 'SAP Sales Cloud V2 OData base URL',
    });

    new ssm.StringParameter(this, 'SapEccBaseUrl', {
      parameterName: `/customer-screen/${stage}/sap/ecc-base-url`,
      stringValue: 'https://PLACEHOLDER', // TBD — open question O-2
      description: 'SAP ECC API base URL (TBD — see O-2)',
    });

    new ssm.StringParameter(this, 'EmailFromAddress', {
      parameterName: `/customer-screen/${stage}/email/from-address`,
      stringValue: 'PLACEHOLDER', // Populate with verified SES sender address (O-4)
      description: 'Verified SES sender address (From:) for outbound notifications',
    });

    new ssm.StringParameter(this, 'FixedEmailRecipients', {
      parameterName: `/customer-screen/${stage}/email/fixed-recipients`,
      stringValue: '[]', // Populate with JSON array of email addresses (O-3)
      description: 'JSON array of fixed SES distribution recipients (O-3)',
    });

    // ── Lambda execution role (least privilege) ────────────────────────────────
    const bffRole = new iam.Role(this, 'BffRole', {
      roleName: `customer-screen-bff-${stage}`,
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    // Secrets Manager — only the four listed secrets
    bffRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['secretsmanager:GetSecretValue'],
        resources: [
          v2TechUserSecret.secretArn,
          v2ApiKeySecret.secretArn,
          eccCredentialsSecret.secretArn,
          jwtSigningKeySecret.secretArn,
        ],
      }),
    );

    // SSM — /customer-screen/<stage>/* path only
    bffRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['ssm:GetParametersByPath', 'ssm:GetParameter'],
        resources: [
          `arn:aws:ssm:${this.region}:${this.account}:parameter/customer-screen/${stage}/*`,
        ],
      }),
    );

    // SES — send email from the verified domain (O-4: domain populated post-deploy)
    bffRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['ses:SendEmail', 'ses:SendRawEmail'],
        resources: [`arn:aws:ses:${this.region}:${this.account}:identity/*`],
      }),
    );

    // X-Ray (prod only) — already covered by managed policy but added explicitly
    if (isProd) {
      bffRole.addToPolicy(
        new iam.PolicyStatement({
          effect: iam.Effect.ALLOW,
          actions: ['xray:PutTraceSegments', 'xray:PutTelemetryRecords'],
          resources: ['*'],
        }),
      );
    }

    // ── BFF Lambda (NodejsFunction — esbuild bundling) ────────────────────────
    const bffLogGroup = new logs.LogGroup(this, 'BffLogGroup', {
      logGroupName: `/aws/lambda/customer-screen-bff-${stage}`,
      retention: isProd ? logs.RetentionDays.ONE_MONTH : logs.RetentionDays.ONE_WEEK,
      removalPolicy: isProd ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY,
    });

    const bffFn = new lambdaNode.NodejsFunction(this, 'BffFn', {
      functionName: `customer-screen-bff-${stage}`,
      runtime: lambda.Runtime.NODEJS_20_X,
      // Entry point is packages/bff/src/lambda.ts (relative to infra/)
      entry: path.resolve(__dirname, '..', '..', 'packages', 'bff', 'src', 'lambda.ts'),
      handler: 'handler',
      role: bffRole,
      memorySize: 512,
      timeout: cdk.Duration.seconds(30),
      logGroup: bffLogGroup,
      tracing: isProd ? lambda.Tracing.ACTIVE : lambda.Tracing.DISABLED,
      // Entry lives outside infra/ — point esbuild at the monorepo root
      projectRoot: path.resolve(__dirname, '..', '..'),
      bundling: {
        minify: isProd,
        sourceMap: true,
        externalModules: ['@aws-sdk/*'],
      },
      environment: {
        STAGE: stage,
        NODE_OPTIONS: '--enable-source-maps',
        LOG_LEVEL: isProd ? 'info' : 'debug',
        BFF_API_KEY: this.node.tryGetContext('bffApiKey') ?? '',
      },
    });

    // ── API Gateway HTTP API ───────────────────────────────────────────────────
    const httpApi = new apigw.HttpApi(this, 'BffApi', {
      apiName: `customer-screen-api-${stage}`,
      description: `Customer Screen BFF (${stage})`,
      corsPreflight: {
        allowOrigins: allowedOrigins,
        allowMethods: [
          apigw.CorsHttpMethod.GET,
          apigw.CorsHttpMethod.POST,
          apigw.CorsHttpMethod.OPTIONS,
        ],
        allowHeaders: [
          'Authorization',
          'Content-Type',
          'Idempotency-Key',
          'X-Request-Id',
        ],
        maxAge: cdk.Duration.hours(1),
      },
    });

    httpApi.addRoutes({
      path: '/api/{proxy+}',
      methods: [apigw.HttpMethod.ANY],
      integration: new apigwIntegrations.HttpLambdaIntegration('BffIntegration', bffFn),
    });

    // Rate limiting on the default stage (HTTP API v2 — WAF not supported)
    const cfnStage = httpApi.defaultStage?.node.defaultChild as apigw.CfnStage;
    cfnStage.defaultRouteSettings = {
      throttlingBurstLimit: 200,
      throttlingRateLimit: 50,
    };

    // ── S3 Bucket — SPA static assets ────────────────────────────────────────
    const spaBucket = new s3.Bucket(this, 'SpaBucket', {
      bucketName: `customer-screen-spa-${stage}-${this.account}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      removalPolicy: isProd ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: !isProd,
    });

    // ── CloudFront Distribution ────────────────────────────────────────────────
    const oac = new cloudfront.S3OriginAccessControl(this, 'OAC', {
      description: `Customer Screen SPA OAC (${stage})`,
    });

    const cdn = new cloudfront.Distribution(this, 'Cdn', {
      comment: `Customer Screen (${stage})`,
      defaultRootObject: 'index.html',
      // SPA routing — serve index.html on 403/404 from S3
      errorResponses: [
        { httpStatus: 403, responseHttpStatus: 200, responsePagePath: '/index.html' },
        { httpStatus: 404, responseHttpStatus: 200, responsePagePath: '/index.html' },
      ],
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(spaBucket, {
          originAccessControl: oac,
        }),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        responseHeadersPolicy: new cloudfront.ResponseHeadersPolicy(
          this,
          'SecurityHeaders',
          {
            responseHeadersPolicyName: `customer-screen-security-${stage}`,
            securityHeadersBehavior: {
              strictTransportSecurity: {
                accessControlMaxAge: cdk.Duration.days(365),
                includeSubdomains: true,
                override: true,
              },
              contentTypeOptions: { override: true },
              referrerPolicy: {
                referrerPolicy:
                  cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
                override: true,
              },
              // X-Frame-Options omitted intentionally — SAP mashup embedding
              // requires ALLOW_FROM which is deprecated and unsupported by CDK.
              // Embedding is controlled via Content-Security-Policy frame-ancestors
              // (to be added once the SAP Sales Cloud V2 domain is confirmed, O-1).
            },
          },
        ),
      },
      additionalBehaviors: {
        // /api/* → API Gateway (no caching)
        '/api/*': {
          origin: new origins.HttpOrigin(
            `${httpApi.httpApiId}.execute-api.${this.region}.amazonaws.com`,
          ),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
          cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
          originRequestPolicy: cloudfront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
        },
      },
    });

    // Grant CloudFront read access to the SPA bucket
    spaBucket.addToResourcePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        principals: [new iam.ServicePrincipal('cloudfront.amazonaws.com')],
        actions: ['s3:GetObject'],
        resources: [spaBucket.arnForObjects('*')],
        conditions: {
          StringEquals: {
            'AWS:SourceArn': `arn:aws:cloudfront::${this.account}:distribution/${cdn.distributionId}`,
          },
        },
      }),
    );

    // ── Provisioned Concurrency (prod only, business hours IST) ───────────────
    if (isProd) {
      const alias = new lambda.Alias(this, 'BffLive', {
        aliasName: 'live',
        version: bffFn.currentVersion,
        provisionedConcurrentExecutions: 1,
      });

      // EventBridge rule: scale up Mon–Fri 06:00–20:00 IST (UTC+3 → 03:00–17:00 UTC)
      new events.Rule(this, 'WarmUpRule', {
        schedule: events.Schedule.cron({ minute: '0', hour: '3', weekDay: 'MON-FRI' }),
        targets: [
          new eventsTargets.LambdaFunction(alias, {
            event: events.RuleTargetInput.fromObject({ source: 'warm-up' }),
          }),
        ],
      });

      // ── CloudWatch Alarms ──────────────────────────────────────────────────
      const alarmTopic = new sns.Topic(this, 'AlarmTopic', {
        topicName: `customer-screen-alarms-${stage}`,
      });

      if (alarmEmail) {
        alarmTopic.addSubscription(new snsSubscriptions.EmailSubscription(alarmEmail));
      }

      const alarm = (id: string, metric: cloudwatch.IMetric, threshold: number, label: string) =>
        new cloudwatch.Alarm(this, id, {
          alarmName: label,
          metric,
          threshold,
          evaluationPeriods: 2,
          treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
        }).addAlarmAction(new cloudwatchActions.SnsAction(alarmTopic));

      // SAP 5xx rate > 5%: tracked via Lambda errors as a proxy
      alarm(
        'LambdaErrorAlarm',
        bffFn.metricErrors({ statistic: 'Sum', period: cdk.Duration.minutes(5) }),
        5,
        `customer-screen-lambda-errors-${stage}`,
      );

      // BFF p95 latency > 3 s
      alarm(
        'LatencyAlarm',
        bffFn.metricDuration({ statistic: 'p95', period: cdk.Duration.minutes(10) }),
        3000,
        `customer-screen-latency-p95-${stage}`,
      );

      // API Gateway 5xx
      alarm(
        'Api5xxAlarm',
        new cloudwatch.Metric({
          namespace: 'AWS/ApiGateway',
          metricName: '5xx',
          dimensionsMap: { ApiId: httpApi.httpApiId },
          statistic: 'Sum',
          period: cdk.Duration.minutes(5),
        }),
        5,
        `customer-screen-api-5xx-${stage}`,
      );

      new cdk.CfnOutput(this, 'AlarmTopicArn', {
        value: alarmTopic.topicArn,
        description: 'SNS alarm topic — subscribe your on-call email here',
      });
    }

    // ── Outputs ───────────────────────────────────────────────────────────────
    this.apiEndpoint = `${httpApi.apiEndpoint}/api`;
    this.cdnUrl = `https://${cdn.domainName}`;

    new cdk.CfnOutput(this, 'ApiEndpoint', {
      value: this.apiEndpoint,
      description: 'BFF API Gateway endpoint',
    });

    new cdk.CfnOutput(this, 'CdnUrl', {
      value: this.cdnUrl,
      description: 'CloudFront distribution URL (SPA + /api/* proxy)',
    });

    new cdk.CfnOutput(this, 'SpaBucketName', {
      value: spaBucket.bucketName,
      description: 'S3 bucket — deploy SPA here with: aws s3 sync packages/web/dist s3://<bucket>',
    });

    new cdk.CfnOutput(this, 'HealthEndpoint', {
      value: `${this.apiEndpoint}/health`,
      description: 'Smoke-test endpoint — should return {status:"ok"}',
    });

    new cdk.CfnOutput(this, 'V2TechUserSecretArn', {
      value: v2TechUserSecret.secretArn,
      description: 'Populate with: aws secretsmanager put-secret-value --secret-id ... --secret-string \'{...}\'',
    });
  }
}
