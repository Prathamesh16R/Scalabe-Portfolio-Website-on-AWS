# ==============================================================================
# AWS CloudFront CDN & Origin Access Control (OAC) Terraform Module
# Enforces SigV4 Signed Requests to S3 & Edge Caching Optimization
# ==============================================================================

# 1. Create Origin Access Control (OAC) for S3
resource "aws_cloudfront_origin_access_control" "s3_oac" {
  name                              = "s3-portfolio-oac-${var.environment}"
  description                       = "Origin Access Control for Scalable S3 Portfolio Website"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# 2. CloudFront Global Distribution
resource "aws_cloudfront_distribution" "cdn" {
  enabled             = true
  is_ipv6_enabled     = true
  comment             = "CloudFront CDN for Scalable Portfolio Website (${var.environment})"
  default_root_object = "index.html"
  price_class         = var.cloudfront_price_class

  aliases = var.custom_domain_name != "" ? [var.custom_domain_name] : []

  # Origin Definition pointing to S3 Regional Domain Name
  origin {
    domain_name              = aws_s3_bucket.portfolio_bucket.bucket_regional_domain_name
    origin_id                = "S3-Portfolio-Origin"
    origin_access_control_id = aws_cloudfront_origin_access_control.s3_oac.id
  }

  # Default Cache Behavior (CachingOptimized + Gzip/Brotli)
  default_cache_behavior {
    target_origin_id       = "S3-Portfolio-Origin"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD", "OPTIONS"]
    cached_methods         = ["GET", "HEAD"]
    compress               = true

    # Managed CachingOptimized Policy
    cache_policy_id = "65832706-f851-4ecd-5f15-896bea2c837c"
  }

  # Custom Error Page Handling (404 Not Found -> 404.html)
  custom_error_response {
    error_code            = 404
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 10
  }

  # Geo Restriction (None by default, modify if restricting country access)
  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  # SSL/TLS Certificate Configuration
  viewer_certificate {
    cloudfront_default_certificate = var.custom_domain_name == "" ? true : false
    acm_certificate_arn            = var.custom_domain_name != "" ? aws_acm_certificate.cert[0].arn : null
    ssl_support_method             = var.custom_domain_name != "" ? "sni-only" : null
    minimum_protocol_version       = var.custom_domain_name != "" ? "TLSv1.2_2021" : "TLSv1"
  }

  tags = {
    Name = "Portfolio-CloudFront-CDN"
  }
}
