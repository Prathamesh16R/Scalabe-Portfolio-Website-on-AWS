# ==============================================================================
# Terraform Variables Configuration
# ==============================================================================

variable "aws_region" {
  type        = string
  default     = "us-east-1"
  description = "Primary AWS Region for S3 Bucket and CloudFront distribution."
}

variable "dr_aws_region" {
  type        = string
  default     = "eu-west-1"
  description = "Secondary AWS Region for Disaster Recovery (DR) static failover bucket."
}

variable "environment" {
  type        = string
  default     = "production"
  description = "Deployment environment (e.g. production, staging, dev)."
}

variable "bucket_name" {
  type        = string
  default     = "prathamesh-aws-portfolio-static-site"
  description = "Globally unique AWS S3 bucket name for hosting portfolio static files."
}

variable "force_destroy_bucket" {
  type        = bool
  default     = false
  description = "Set to true to allow Terraform to delete bucket with all objects."
}

variable "cloudfront_price_class" {
  type        = string
  default     = "PriceClass_100"
  description = "CloudFront distribution price class (PriceClass_100, PriceClass_200, PriceClass_All)."
}

variable "custom_domain_name" {
  type        = string
  default     = ""
  description = "Optional custom domain name (e.g., portfolio.yourdomain.com). Leave empty if not using Route 53 domain."
}

variable "domain_zone_name" {
  type        = string
  default     = ""
  description = "Route 53 hosted zone name (e.g. yourdomain.com)."
}
