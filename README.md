# DevOps Pipeline Project

[![CI](https://github.com/Abin-Xavier/DevOps-pipeline-project/actions/workflows/ci.yml/badge.svg)](https://github.com/Abin-Xavier/DevOps-pipeline-project/actions/workflows/ci.yml)

A small .NET 10 + Angular task tracker used as the vehicle for a complete DevOps workflow: containers, CI, infrastructure as code, configuration management, HTTPS, automated deployment with rollback, and a second CI system. The app is simple on purpose. The infrastructure and automation around it are the point.

## What it demonstrates

| Area | What was built |
|---|---|
| Containers | Multi-stage Dockerfiles with health checks, Docker Compose stack (frontend, API, SQL Server with a persistent volume), secrets kept in a git-ignored `.env` |
| CI (GitHub Actions) | Builds the API and frontend, builds and pushes images to Docker Hub tagged with the commit SHA |
| CI (Jenkins) | Declarative `Jenkinsfile` running in Docker: parallel image builds, a **smoke test** that runs the API and calls `/health`, and a push stage that only runs if the smoke test passes |
| Infrastructure as code | Terraform: VPC, subnet, internet gateway, security group, EC2, IAM role with least privilege, split into `network` and `compute` modules, remote state in S3 with native locking |
| Configuration management | Ansible roles: base hardening (UFW, fail2ban), non-root user, SSH hardening, Docker, Nginx with HTTPS (Let's Encrypt) |
| CD with rollback | A GitHub Actions workflow runs after CI, deploys the new image tag over SSH, checks `/health`, and **rolls back automatically** to the last good tag if the check fails |

## Architecture

```mermaid
flowchart LR
    Dev[git push] --> GH[GitHub]
    GH --> CI[GitHub Actions CI<br/>build + push image]
    GH -.manual.-> J[Jenkins<br/>build, smoke test, push]
    CI --> DH[(Docker Hub)]
    J --> DH
    CI --> CD[Deploy workflow<br/>SSH + health check]
    CD --> EC2[EC2 server]
    DH --> EC2
    EC2 --> N[Nginx + HTTPS]
    N --> F[Frontend container]
    F --> A[API container]
    TF[Terraform] --> EC2
    AN[Ansible] --> EC2
```

## Repository layout

```
app/api            .NET API (health endpoint, EF Core, in-memory fallback)
app/frontend       Angular app served by Nginx
docker/            Docker Compose for local development
terraform/         VPC, EC2, IAM; modules network + compute; S3 backend
ansible/           Roles: base, users, ssh_hardening, docker, nginx
deploy/            Production compose file and deploy script with rollback
jenkins/           Jenkins in Docker
.github/workflows/ CI and Deploy workflows
Jenkinsfile        Declarative Jenkins pipeline
```

## Highlights worth reading

- **Rollback in action:** a deliberately broken `/health` was pushed. GitHub CI passed (it only builds), but the deploy script rejected it, restored the previous tag, and the site stayed up.
- **Smoke test in Jenkins:** the same broken commit was stopped by Jenkins before any image was pushed.
- **Least privilege:** the server's IAM role can read one S3 prefix and nothing else. Tested: listing, reading state and writing were all denied.
- **Idempotent Ansible:** a second playbook run reports `changed=0`.
- **Cost awareness:** every cloud session ends with `terraform destroy` and an empty-result check.

## Run it locally

1. Copy `docker/.env.example` to `docker/.env` and set a strong `MSSQL_SA_PASSWORD`.
2. From the `docker` folder run `docker compose up -d --build`.
3. Open http://localhost:4200

## Monitoring

A Prometheus and Grafana stack runs in Docker (`monitoring/`):

- **node-exporter** exposes host CPU, memory and disk metrics.
- **cAdvisor** exposes per-container metrics.
- **Prometheus** scrapes both every 15 seconds and keeps 7 days of data.
- **Grafana** is provisioned with the Prometheus data source, and shows imported dashboards for the host and the containers.
- An alert rule fires when a scrape target goes down. It was tested by stopping `node-exporter`.

Both web interfaces are bound to `127.0.0.1` only. The Grafana admin password is read from a git-ignored `.env` file (`monitoring/.env.example` shows the format).

Start it with `docker compose up -d` in the `monitoring` folder, then open http://localhost:3000.

## Known limitations

- The deployed version uses an in-memory store, because SQL Server needs more memory than a `t3.micro` has. Local Compose uses SQL Server with EF Core migrations.
- GitHub's runners reach the server over SSH through a temporary, key-only rule. In production a self-hosted runner or AWS SSM would be used.
- The HTTPS certificate is a Let's Encrypt staging certificate, to avoid rate limits while rehearsing.
- Jenkins mounts the Docker socket, which is acceptable for a local lab and not for production.