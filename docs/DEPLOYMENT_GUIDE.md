# 📘 AWS Deployment Guide

Step-by-step instructions for deploying the **Scalable Portfolio Website on AWS** manually or via automated CI/CD.

## Prerequisites
- **AWS CLI** installed and configured (`aws configure`).
- **Terraform CLI** (v1.5.0+) or **AWS CloudFormation**.
- A **GitHub Repository** (e.g. `https://github.com/Prathamesh16R/Scalabe-Portfolio-Website-on-AWS`).

---

## Step 1: Terraform Infrastructure Provisioning

1. Navigate to the `terraform/` folder:
   ```bash
   cd terraform
   ```

2. Initialize Terraform modules and providers:
   ```bash
   terraform init
   ```

3. Review the execution plan:
   ```bash
   terraform plan
   ```

4. Apply the configuration to build AWS resources:
   ```bash
   terraform apply -auto-approve
   ```

5. Note down the outputs printed at the end:
   - `s3_bucket_name`
   - `cloudfront_distribution_id`
   - `cloudfront_domain_name`

---

## Step 2: Upload Static Website Assets to S3

Upload your web application files to the provisioned S3 bucket:

```bash
aws s3 sync ../ s3://<YOUR_S3_BUCKET_NAME> \
  --exclude "terraform/*" \
  --exclude "cloudformation/*" \
  --exclude "security/*" \
  --exclude "docs/*" \
  --exclude ".git/*" \
  --delete
```

---

## Step 3: Invalidate CloudFront Cache

Ensure the new assets are immediately served by CloudFront edge nodes:

```bash
aws cloudfront create-invalidation \
  --distribution-id <YOUR_CLOUDFRONT_DIST_ID> \
  --paths "/*"
```

---

## Step 4: Verification

1. Open your browser and navigate to your `cloudfront_domain_name` (e.g. `https://d12345abcdef.cloudfront.net`).
2. Test direct access to S3 URL (`http://<YOUR_BUCKET_NAME>.s3.amazonaws.com/index.html`). It should return `403 Access Denied`, confirming that direct S3 access is blocked and OAC security is enforced!
