# ==============================================================================
# AWS Certificate Manager (ACM) SSL/TLS Module
# ACM Certificates for CloudFront distributions MUST be created in us-east-1
# ==============================================================================

# 1. Request ACM Public SSL Certificate
resource "aws_acm_certificate" "cert" {
  count             = var.custom_domain_name != "" ? 1 : 0
  domain_name       = var.custom_domain_name
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }

  tags = {
    Name = "Portfolio-ACM-Certificate"
  }
}

# 2. Create Route 53 DNS Validation Record
resource "aws_route53_record" "cert_validation" {
  for_each = var.custom_domain_name != "" ? {
    for dvo in aws_acm_certificate.cert[0].domain_validation_options : dvo.domain_name => {
      name   = dvo.resource_record_name
      record = dvo.resource_record_value
      type   = dvo.resource_record_type
    }
  } : {}

  allow_overwrite = true
  name            = each.value.name
  records         = [each.value.record]
  ttl             = 60
  type            = each.value.type
  zone_id         = data.aws_route53_zone.primary_zone[0].zone_id
}

# 3. ACM Certificate Validation Trigger
resource "aws_acm_certificate_validation" "cert_validation_trigger" {
  count                   = var.custom_domain_name != "" ? 1 : 0
  certificate_arn         = aws_acm_certificate.cert[0].arn
  validation_record_fqdns = [for record in aws_route53_record.cert_validation : record.fqdn]
}
