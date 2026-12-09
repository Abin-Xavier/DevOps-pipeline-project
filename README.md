# DevOps Pipeline Project

[![CI](https://github.com/Abin-Xavier/DevOps-pipeline-project/actions/workflows/ci.yml/badge.svg)](https://github.com/Abin-Xavier/DevOps-pipeline-project/actions/workflows/ci.yml)

A practical end-to-end DevOps project built around a .NET 10 Web API, Angular frontend, and SQL Server. It demonstrates containerization, CI/CD automation, Infrastructure as Code, configuration management, monitoring, Kubernetes orchestration, Helm deployments, and automated rollback.

The application is intentionally simple. The primary focus is building, deploying, monitoring, and managing an application using modern DevOps tools and practices.

## What This Project Demonstrates

| Area | Implementation |
|---|---|
| Containers | Multi-stage Dockerfiles, Docker Compose, container health checks, persistent volumes, and environment-based configuration |
| CI - GitHub Actions | Automated API and frontend builds, Docker image creation, and Docker Hub publishing using commit-based tags |
| CI - Jenkins | Declarative Jenkins pipeline, parallel image builds, API smoke testing, and conditional image publishing |
| Infrastructure as Code | Terraform modules for AWS VPC, subnet, Internet Gateway, security groups, EC2, IAM, and S3 remote state with native locking |
| Configuration Management | Ansible roles for system hardening, UFW, fail2ban, non-root users, SSH hardening, Docker, and Nginx |
| HTTPS and Reverse Proxy | Nginx reverse proxy configuration and Let's Encrypt certificate testing |
| Deployment Automation | SSH-based deployment workflow, health checks, and automatic rollback to the previous working image |
| Monitoring | Prometheus, Grafana, Node Exporter, cAdvisor, and alert rules |
| AWS Monitoring | CloudWatch CPU alarm, SNS email notifications, and alarm recovery verification |
| Kubernetes | Local Kubernetes deployment of SQL Server, API, and Angular frontend |
| Helm | Helm chart creation, application upgrades, release history, and rollback testing |

## Architecture

```mermaid
flowchart TD
    DEV[Developer] --> GH[GitHub Repository]

    GH --> CI[GitHub Actions CI]
    GH --> J[Jenkins Pipeline]

    CI --> DH[Docker Hub]
    J --> DH

    CI --> CD[Deployment Workflow]
    CD --> HC[Health Check]
    HC --> RB[Automatic Rollback]

    TF[Terraform] --> AWS[AWS Infrastructure]
    AN[Ansible] --> AWS

    AWS --> EC2[EC2 Deployment Environment]
    DH --> EC2
    EC2 --> NG[Nginx and HTTPS]
    NG --> FE[Angular Frontend]
    FE --> API[.NET API]
    API --> DB[(SQL Server)]

    DH --> K8S[Local Kubernetes]
    K8S --> HELM[Helm Chart]
    HELM --> KAPP[Frontend, API and SQL Server]
```

The architecture illustrates the different deployment and infrastructure workflows explored during the project. The AWS infrastructure was deployed and tested, then destroyed to avoid ongoing cloud costs. Kubernetes deployment was tested locally using Docker Desktop.

## Technology Stack

| Category | Tools |
|---|---|
| Application | .NET 10, ASP.NET Core, Angular |
| Database | Microsoft SQL Server, Entity Framework Core |
| Containers | Docker, Docker Compose |
| CI/CD | GitHub Actions, Jenkins |
| Cloud | AWS EC2, VPC, IAM, S3, CloudWatch, SNS |
| Infrastructure as Code | Terraform |
| Configuration Management | Ansible |
| Web Server | Nginx |
| Orchestration | Kubernetes, Helm |
| Monitoring | Prometheus, Grafana, Node Exporter, cAdvisor |
| Version Control | Git, GitHub |
| Operating Systems | Windows 11, Linux |

## Repository Structure

```text
DevOps-pipeline-project/
|
|-- app/
|   |-- api/                 .NET Web API
|   |-- frontend/            Angular frontend
|
|-- docker/                  Docker Compose configuration
|-- terraform/               AWS infrastructure and modules
|-- ansible/                 Configuration management roles
|-- deploy/                  Deployment scripts and configuration
|-- jenkins/                 Jenkins Docker setup
|-- monitoring/              Prometheus and Grafana configuration
|-- k8s/
|   |-- taskapp/             Helm chart
|
|-- docs/
|   |-- img/                 Project screenshots
|   |-- architecture.md
|   |-- kubernetes.md
|   |-- runbook.md
|
|-- .github/
|   |-- workflows/           GitHub Actions workflows
|
|-- Jenkinsfile
|-- README.md
```

## Key Implementation Highlights

### 1. CI/CD with GitHub Actions

- Automated API and frontend builds.
- Docker image creation and publishing to Docker Hub.
- Commit-based image tagging.
- Separate deployment workflow with health verification.

### 2. Jenkins Pipeline

- Declarative Jenkinsfile.
- Parallel Docker image builds.
- API smoke test using the `/health` endpoint.
- Image publishing only after successful smoke testing.

### 3. Terraform and AWS

- Created AWS networking and compute infrastructure using Terraform.
- Organized infrastructure into reusable network and compute modules.
- Configured S3 remote state with native state locking.
- Applied least-privilege IAM permissions.
- Tested infrastructure deployment and subsequently destroyed temporary resources.

The Terraform state bucket was retained for remote state storage.

### 4. Ansible Configuration Management

- Created reusable Ansible roles.
- Configured firewall rules and fail2ban.
- Implemented non-root user and SSH hardening.
- Automated Docker and Nginx configuration.
- Tested playbook idempotency.

### 5. Monitoring and Alerting

- Configured Prometheus to collect system and container metrics.
- Used Node Exporter and cAdvisor as metric exporters.
- Configured Grafana dashboards.
- Tested alert rules by stopping a monitoring target.
- Created an AWS CloudWatch CPU alarm integrated with SNS email notifications.
- Verified both alarm and recovery notifications using a controlled CPU load test.

### 6. Kubernetes and Helm

- Configured a local Kubernetes environment using Docker Desktop.
- Deployed SQL Server with persistent storage.
- Deployed the .NET API and Angular frontend.
- Configured Kubernetes Deployments, Services, Secrets, and health probes.
- Created a Helm chart to manage the application.
- Tested Helm upgrades, release history, and rollback.
- Verified the application through Kubernetes port forwarding.

## Testing and Validation

The following project workflows were exercised:

- GitHub Actions CI build and Docker image publishing.
- Jenkins smoke testing before image publishing.
- Deployment health checks and rollback behavior.
- Terraform infrastructure creation and destruction.
- Ansible idempotency testing.
- Prometheus target monitoring and alert testing.
- CloudWatch CPU alarm and SNS email verification.
- Kubernetes pod readiness and persistent volume checks.
- Helm upgrade and rollback validation.

## Run Locally

### Prerequisites

- Docker Desktop
- Git
- .NET SDK 10 (optional for local development outside containers)
- Node.js (optional for frontend development)

### Start the application

1. Copy `docker/.env.example` to `docker/.env`.
2. Configure a strong SQL Server password in the environment file.
3. Open PowerShell in the project directory.
4. Run:

```powershell
cd docker
docker compose up -d --build
```

5. Open the frontend:

```text
http://localhost:4200
```

Check running containers:

```powershell
docker compose ps
```

View service logs:

```powershell
docker compose logs -f
```

## Kubernetes Deployment

The Kubernetes deployment is managed using the Helm chart in `k8s/taskapp`.

Check the local Kubernetes context:

```powershell
kubectl config current-context
```

Check application resources:

```powershell
kubectl get pods -n taskapp
kubectl get services -n taskapp
kubectl get pvc -n taskapp
```

View Helm release history:

```powershell
helm history taskapp -n taskapp
```

For installation, configuration, upgrades, and rollback instructions, refer to [Kubernetes Documentation](docs/kubernetes.md).

## Documentation

Detailed project documentation is available here:

| Document | Description |
|---|---|
| [Architecture](docs/architecture.md) | Project architecture, components, and workflows |
| [Kubernetes](docs/kubernetes.md) | Kubernetes resources, Helm chart, deployment, and rollback |
| [Operations Runbook](docs/runbook.md) | Startup, maintenance, troubleshooting, and operational procedures |

## Known Limitations

- The AWS infrastructure was temporary and has been destroyed after testing. The Terraform state bucket remains.
- The Kubernetes deployment was tested locally using Docker Desktop, not on a production cluster.
- The deployed AWS application configuration used an in-memory data store due to the EC2 instance's memory constraints. Local Docker Compose and Kubernetes use SQL Server.
- The HTTPS configuration used a Let's Encrypt staging certificate during testing.
- Jenkins uses the Docker socket in the local lab environment. This is not recommended as a production security configuration.
- The SSH-based GitHub Actions deployment was tested as a lab workflow and requires an active target server and valid credentials to run.

## Security Practices

- Keep `.env`, Terraform variable files, private keys, and credentials out of Git.
- Use GitHub Secrets for CI/CD credentials.
- Apply least-privilege IAM permissions.
- Restrict SSH access to trusted IP addresses.
- Use Kubernetes Secrets for application credentials.
- Avoid exposing monitoring interfaces publicly without authentication and access controls.

## Project Goal

This project was built to gain practical experience with the complete DevOps lifecycle, from source control and automated builds to infrastructure provisioning, deployment, monitoring, troubleshooting, and container orchestration.

It combines hands-on implementation with operational testing and documentation to demonstrate practical DevOps engineering skills.
