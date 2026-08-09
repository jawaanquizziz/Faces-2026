# FACES 2026 — Pre-Production Checklist

This document details the configuration tasks that must be completed **before** launching **FACES 2026** into production.

---

## 1. Secrets & Environment Variables (`.env`)
- [ ] **Generate Secure Passwords**: Change all placeholder passwords in `.env` (e.g., `POSTGRES_PASSWORD`, `REDIS_PASSWORD` if configured).
- [ ] **Configure Supabase Production Keys**: Update `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` with production project credentials.
- [ ] **Ensure Node Environment**: Verify `NODE_ENV=production` is set in the runtime container.
- [ ] **Lockdown git**: Ensure the live `.env` file is in the host's `.gitignore` and never committed.

## 2. VPS & OS Security Hardening
- [ ] **SSH Hardening**: Enable SSH key-based authentication only; disable password authentication and root login (`/etc/ssh/sshd_config`).
- [ ] **Firewall Setup (`ufw`/`iptables`)**: Allow only ports `80` (HTTP), `443` (HTTPS), and your custom SSH port. Explicitly block external access to PostgreSQL (`5432`) and Redis (`6379`).
- [ ] **System Updates**: Ensure the OS is updated and unattended security upgrades are enabled.

## 3. Docker Production Setup
- [ ] **Resource Limits**: Set CPU and Memory allocation limits in `docker-compose.yml` for the `app`, `postgres`, and `redis` containers to prevent resource exhaustion attacks.
- [ ] **Non-Root Execution**: Verify the Next.js app container runs under the system-created non-root user (`nextjs:nodejs`).
- [ ] **Remove Exposed Ports**: Ensure internal services like PostgreSQL or Redis do not have their ports mapped to host port configurations (remove `ports` lists, keep only container network exposes).

## 4. Reverse Proxy, HTTPS, and TLS
- [ ] **SSL Certificates**: Obtain valid Let's Encrypt certificates using an automated ACME client or Certbot.
- [ ] **Nginx Config Updates**:
  - Update `nginx/conf.d/default.conf` to redirect all port 80 traffic to port 443 (HTTPS).
  - Configure the Nginx server block to use the paths of the generated TLS certificates.
  - Enforce modern TLS parameters (TLS 1.3 preferred, safe TLS 1.2 fallback).

## 5. Database Hardening & Schema Migration
- [ ] **Apply Schema Migrations**: Run the migrations inside the production database, verifying that the unique constraints (`uq_event_reg_user_email`) and capacity check triggers are properly registered.
- [ ] **Verify Row-Level Security (RLS)**: Ensure RLS policies are enabled on sensitive Supabase tables (e.g., `event_registrations`, `tickets`) to prevent unauthorized data access.

## 6. Backup & DR Orchestration
- [ ] **Provision Off-Site Object Storage**: Create an S3/Cloudflare R2 bucket with object locking (immutability) enabled for backup storage.
- [ ] **Set Up Daily Dumps & PITR**: Schedule automated `pg_dump` cron jobs on the VPS that compress, encrypt (using AES-256), and upload database snapshots to S3.
- [ ] **Configure Storage Sync**: Establish a periodic directory mirror (e.g., via `rclone`) to back up Supabase Storage media/ticket assets to off-site storage.
- [ ] **Disaster Recovery Server**: Spin up a minimal standby PostgreSQL instance on an isolated staging server and run a complete validation test by restoring a production snapshot.
