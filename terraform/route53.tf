# ==============================================================================
# AWS Route 53 DNS Routing & Health-Check Failover Module
# Implements Primary Alias (CloudFront CDN) & Secondary Alias (S3 DR Bucket)
# ==============================================================================

# Data source to fetch existing Route 53 Hosted Zone (if custom domain is supplied)
data "aws_route53_zone" "primary_zone" {
  count        = var.custom_domain_name != "" ? 1 : 0
  name         = var.domain_zone_name
  private_zone = false
}

# 1. Route 53 Health Check (Monitors Primary CloudFront Endpoint)
resource "aws_route53_health_check" "primary_health_check" {
  count             = var.custom_domain_name != "" ? 1 : 0
  fqdn              = aws_cloudfront_distribution.cdn.domain_name
  port              = 443
  type              = "HTTPS"
  resource_path     = "/"
  failure_threshold = 3
  request_interval  = 30

  tags = {
    Name = "CloudFront-Primary-HealthCheck"
  }
}

# 2. Primary DNS Alias Record (CloudFront CDN) with Failover Policy
resource "aws_route53_record" "primary_alias" {
  count   = var.custom_domain_name != "" ? 1 : 0
  zone_id = data.aws_route53_zone.primary_zone[0].zone_id
  name    = var.custom_domain_name
  type    = "A"

  failover_routing_policy {
    type = "PRIMARY"
  }

  set_identifier  = "Primary-CloudFront-CDN"
  health_check_id = aws_route53_health_check.primary_health_check[0].id

  alias {
    name                   = aws_cloudfront_distribution.cdn.domain_name
    zone_id                = aws_cloudfront_distribution.cdn.hosted_zone_id
    evaluate_target_health = true
  }
}

# 3. Secondary DNS Alias Record (Disaster Recovery S3 Static Web Host)
resource "aws_route53_record" "secondary_failover_alias" {
  count   = var.custom_domain_name != "" ? 1 : 0
  zone_id = data.aws_route53_zone.primary_zone[0].zone_id
  name    = var.custom_domain_name
  type    = "A"

  failover_routing_policy {
    type = "SECONDARY"
  }

  set_identifier = "Secondary-S3-DR-Host"

  alias {
    name                   = aws_s3_bucket_website_configuration.dr_bucket_website.website_domain
    zone_id                = aws_s3_bucket.dr_bucket.hosted_zone_id
    evaluate_target_health = false
  }
}
