# ==============================================================================
# Scalable Portfolio Website on AWS - Main Terraform Configuration
# Provider, S3 Static Bucket (Primary & Secondary DR), Versioning, & OAC Bucket Policy
# ==============================================================================

terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Remote State Storage Recommendation (S3 + DynamoDB locking)
  # backend "s3" {
  #   bucket         = "my-tf-state-bucket"
  #   key            = "portfolio/terraform.tfstate"
  #   region         = "us-east-1"
  #   dynamodb_table = "terraform-locks"
  # }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "Scalable-Portfolio-Website"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

# Secondary Region Provider for Disaster Recovery (DR) S3 Bucket
provider "aws" {
  alias  = "dr_region"
  region = var.dr_aws_region

  default_tags {
    tags = {
      Project     = "Scalable-Portfolio-Website-DR"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

# ------------------------------------------------------------------------------
# 1. Primary S3 Bucket (Origin for CloudFront)
# ------------------------------------------------------------------------------
resource "aws_s3_bucket" "portfolio_bucket" {
  bucket        = var.bucket_name
  force_destroy = var.force_destroy_bucket
}

# Enable S3 Bucket Versioning (Protects against accidental deletes / corruption)
resource "aws_s3_bucket_versioning" "portfolio_versioning" {
  bucket = aws_s3_bucket.portfolio_bucket.id
  versioning_configuration {
    status = "Enabled"
  }
}

# Server-Side Encryption (AES-256)
resource "aws_s3_bucket_server_side_encryption_configuration" "portfolio_encryption" {
  bucket = aws_s3_bucket.portfolio_bucket.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Block ALL Direct Public Access to S3 Bucket
resource "aws_s3_bucket_public_access_block" "portfolio_public_access_block" {
  bucket                  = aws_s3_bucket.portfolio_bucket.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# S3 Bucket Policy - Restrict Read Traffic EXCLUSIVELY to CloudFront OAC
resource "aws_s3_bucket_policy" "allow_cloudfront_oac_only" {
  bucket = aws_s3_bucket.portfolio_bucket.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "AllowCloudFrontServicePrincipalReadOnly"
        Effect    = "Allow"
        Principal = {
          Service = "cloudfront.amazonaws.com"
        }
        Action   = "s3:GetObject"
        Resource = "${aws_s3_bucket.portfolio_bucket.arn}/*"
        Condition = {
          StringEquals = {
            "AWS:SourceArn" = aws_cloudfront_distribution.cdn.arn
          }
        }
      }
    ]
  })

  depends_on = [aws_s3_bucket_public_access_block.portfolio_public_access_block]
}

# ------------------------------------------------------------------------------
# 2. Secondary S3 Bucket for Route 53 Disaster Recovery (DR Failover)
# ------------------------------------------------------------------------------
resource "aws_s3_bucket" "dr_bucket" {
  provider      = aws.dr_region
  bucket        = "${var.bucket_name}-dr-failover"
  force_destroy = var.force_destroy_bucket
}

resource "aws_s3_bucket_website_configuration" "dr_bucket_website" {
  provider = aws.dr_region
  bucket   = aws_s3_bucket.dr_bucket.id

  index_document {
    suffix = "index.html"
  }
  error_document {
    key = "404.html"
  }
}
