# 📑 Deep-Dive Architecture Documentation

## Scalable Portfolio Website on AWS

### Table of Contents
1. [Overview](#1-overview)
2. [Origin Access Control (OAC) vs Legacy OAI](#2-origin-access-control-oac-vs-legacy-oai)
3. [S3 Versioning & Backup Strategy](#3-s3-versioning--backup-strategy)
4. [Route 53 Health Checks & DNS Failover Mechanics](#4-route-53-health-checks--dns-failover-mechanics)
5. [CloudFront Caching & Cache Invalidation Strategy](#5-cloudfront-caching--cache-invalidation-strategy)

---

### 1. Overview

This architecture is designed to eliminate common single points of failure (SPOF) present in simple static hosting. By combining AWS S3, CloudFront OAC, Route 53 Health Checks, and ACM SSL certificates, the solution guarantees high availability, sub-50ms latency, and strict least-privilege security controls.

---

### 2. Origin Access Control (OAC) vs Legacy OAI

AWS introduced Origin Access Control (OAC) to replace legacy Origin Access Identity (OAI). OAC provides three major advantages:
1. **AWS Signature Version 4 (SigV4)**: Authenticates all requests sent from CloudFront to S3 using SigV4 headers.
2. **SSE-KMS Encryption Compatibility**: Allows S3 objects to be encrypted with customer-managed AWS KMS keys (OAI did not support KMS).
3. **Granular Condition Scoping**: The S3 bucket policy enforces an explicit `AWS:SourceArn` condition matching the exact CloudFront distribution ARN, preventing unauthorized CloudFront distributions from reading the bucket.

---

### 3. S3 Versioning & Backup Strategy

The primary S3 bucket has **Versioning Enabled**:
- Every `aws s3 sync` execution creates a new version of updated files (`index.html`, `styles.css`, `app.js`).
- Accidental deletion of an object places a `DeleteMarker` rather than destroying data.
- Rollback to a known good state requires deleting the `DeleteMarker` or referencing a specific `VersionId`.

---

### 4. Route 53 Health Checks & DNS Failover Mechanics

The DNS configuration uses Route 53 **Failover Routing**:
- **Primary Alias**: Points to the main CloudFront CDN distribution (`us-east-1` origin S3).
- **Route 53 Health Check**: Sends HTTPS requests to `/` every 30 seconds.
- **Failover Trigger**: If 3 consecutive health checks fail (e.g. primary AWS region disruption), Route 53 automatically changes the DNS response to the **Secondary Alias** pointing to a static Disaster Recovery (DR) bucket in `eu-west-1`.

---

### 5. CloudFront Caching & Cache Invalidation Strategy

- Static web assets (CSS, JS, Images) are cached at CloudFront Edge locations with an optimal TTL.
- On CI/CD deployment, GitHub Actions executes `aws cloudfront create-invalidation --distribution-id $DIST_ID --paths "/*"` to purge stale cache across all 600+ global edge nodes within 30 seconds.
