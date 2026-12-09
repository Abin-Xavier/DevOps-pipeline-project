# DevOps Pipeline Project - Architecture



## 1. Project Overview



An end-to-end DevOps project deploying a containerized Task Tracker application.



\*\*Technology Stack\*\*

\- Backend: .NET 10 Web API

\- Frontend: Angular

\- Database: Microsoft SQL Server

\- Containerization: Docker, Docker Compose

\- CI/CD: GitHub Actions, Jenkins

\- Infrastructure as Code: Terraform

\- Configuration Management: Ansible

\- Cloud: AWS

\- Orchestration: Kubernetes, Helm

\- Monitoring: Prometheus, Grafana



## 2. Application Architecture



The application consists of three services:



1\. Angular frontend - provides the user interface.

2\. .NET Web API - handles business logic and REST API requests.

3\. SQL Server - stores task data.



The frontend communicates with the backend through an Nginx reverse proxy. The API uses Entity Framework Core to communicate with SQL Server.



## 3. DevOps Workflow



1\. Developer pushes code to GitHub.

2\. GitHub Actions builds and validates the application.

3\. Docker creates container images.

4\. CI workflows publish images to Docker Hub.

5\. Terraform provisions AWS infrastructure.

6\. Ansible automates Linux server configuration.

7\. Jenkins executes CI/CD pipelines and smoke tests.

8\. Prometheus and Grafana provide monitoring.

9\. Kubernetes manages application containers.

10\. Helm manages deployments, upgrades and rollbacks.



## 4. Architecture Diagram



```mermaid

flowchart TD

&#x20;   A\[Developer] --> B\[GitHub]

&#x20;   B --> C\[GitHub Actions]

&#x20;   C --> D\[Docker Build]

&#x20;   D --> E\[Docker Hub]

&#x20;   B --> F\[Terraform]

&#x20;   F --> G\[AWS Infrastructure]

&#x20;   G --> H\[Ansible]

&#x20;   B --> I\[Jenkins]

&#x20;   E --> J\[Kubernetes]

&#x20;   K\[Helm Chart] --> J

&#x20;   J --> L\[Angular Frontend]

&#x20;   J --> M\[.NET API]

&#x20;   J --> N\[(SQL Server)]

&#x20;   L --> M

&#x20;   M --> N

&#x20;   O\[Prometheus and Grafana] -. Monitoring .-> J

```



## 5. AWS Infrastructure



Terraform was used to provision:

\- VPC and subnet

\- Internet Gateway and route table

\- Security groups

\- EC2 instance

\- IAM role and policies

\- S3 remote Terraform state

\- CloudWatch CPU alarm

\- SNS email notifications



The temporary AWS infrastructure was tested and destroyed after verification. The Terraform state bucket was retained.



## 6. Configuration Management



Ansible was used to automate Linux server configuration, firewall setup, SSH hardening, Docker installation and security configuration.



## 7. Kubernetes and Helm



The Task Tracker application was deployed to a local Docker Desktop Kubernetes cluster.



Components:

\- SQL Server Deployment and Service

\- Persistent Volume Claim

\- Kubernetes Secret

\- API Deployment and Service

\- Frontend Deployment and Service

\- Helm chart for release management



## 8. Monitoring



Prometheus and Grafana were used for application and infrastructure monitoring. AWS CloudWatch and SNS email notifications were also tested.



## 9. Release Management



Helm was used to install and upgrade the application. A rollback test was completed successfully, demonstrating recovery to a previous release configuration.


