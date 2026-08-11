# ==============================================================================
# Terraform Outputs Configuration
# ==============================================================================

output "s3_bucket_name" {
  description = "Primary S3 Bucket Name for uploading website assets."
  value       = aws_s3_bucket.portfolio_bucket.id
}

output "s3_bucket_arn" {
  description = "Primary S3 Bucket ARN."
  value       = aws_s3_bucket.portfolio_bucket.arn
}

output "cloudfront_distribution_id" {
  description = "CloudFront CDN Distribution ID (used for cache invalidations)."
  value       = aws_cloudfront_distribution.cdn.id
}

output "cloudfront_domain_name" {
  description = "CloudFront CDN URL endpoint (e.g. d123456abcdef.cloudfront.net)."
  value       = aws_cloudfront_distribution.cdn.domain_name
}

output "cloudfront_oac_id" {
  description = "Origin Access Control (OAC) ID."
  value       = aws_cloudfront_origin_access_control.s3_oac.id
}

output "dr_s3_bucket_name" {
  description = "Secondary Disaster Recovery S3 Bucket Name."
  value       = aws_s3_bucket.dr_bucket.id
}

output "custom_domain_url" {
  description = "Custom Domain Endpoint URL (if configured)."
  value       = var.custom_domain_name != "" ? "https://${var.custom_domain_name}" : "https://${aws_cloudfront_distribution.cdn.domain_name}"
}
