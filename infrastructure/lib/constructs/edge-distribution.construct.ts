import { Fn } from 'aws-cdk-lib';
import {
  AllowedMethods,
  CachePolicy,
  Distribution,
  ViewerProtocolPolicy,
} from 'aws-cdk-lib/aws-cloudfront';
import { HttpOrigin } from 'aws-cdk-lib/aws-cloudfront-origins';
import { Construct } from 'constructs';

export interface EdgeDistributionConstructProps {
  apiEndpoint: string;
}

export class EdgeDistributionConstruct extends Construct {
  public readonly distribution: Distribution;

  constructor(
    scope: Construct,
    id: string,
    props: EdgeDistributionConstructProps,
  ) {
    super(scope, id);

    const apiHost = Fn.select(2, Fn.split('/', props.apiEndpoint));

    this.distribution = new Distribution(this, 'Distribution', {
      defaultBehavior: {
        origin: new HttpOrigin(apiHost),
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: AllowedMethods.ALLOW_ALL,
        cachePolicy: CachePolicy.CACHING_DISABLED,
      },
      comment: 'CloudFront entrypoint for cart API',
    });

    // Apply an explicit no-cache behavior to API paths for predictable API semantics.
    this.distribution.addBehavior('/api/*', new HttpOrigin(apiHost), {
      viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      allowedMethods: AllowedMethods.ALLOW_ALL,
      cachePolicy: CachePolicy.CACHING_DISABLED,
      compress: true,
    });
  }
}
