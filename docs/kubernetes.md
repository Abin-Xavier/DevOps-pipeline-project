# Kubernetes and Helm Deployment Documentation



## 1. Overview



The Task Tracker application was deployed to a local Kubernetes cluster using Docker Desktop Kubernetes.



Kubernetes manages the application containers, networking, persistent storage and deployment lifecycle. Helm is used to package and manage Kubernetes resources.



## 2. Environment



| Component | Version / Configuration |

|---|---|

| Operating System | Windows 11 |

| Container Platform | Docker Desktop |

| Kubernetes | v1.34.3 |

| kubectl | v1.34.1 |

| Helm | v4.3.3 |

| Kubernetes Context | docker-desktop |

| Namespace | taskapp |



## 3. Application Components



The Kubernetes deployment contains three main workloads.



### SQL Server

\- Deployment: `db`

\- Service: `db`

\- Container port: `1433`

\- Persistent Volume Claim: `db-data`

\- Storage request: `2Gi`

\- Database credentials supplied through Kubernetes Secret.



### .NET Web API

\- Deployment: `api`

\- Service: `api`

\- Container port: `8080`

\- Docker image: `abinxavier1030/taskapi:latest`

\- Readiness and liveness probes use `/health`.

\- Connects to SQL Server using Entity Framework Core.



### Angular Frontend

\- Deployment: `frontend`

\- Service: `frontend`

\- Container port: `80`

\- Local image: `taskfrontend:compose-v2`

\- Nginx serves the Angular application and proxies API requests.



## 4. Kubernetes Resources



| Resource | Name | Purpose |

|---|---|---|

| Namespace | taskapp | Isolates application resources |

| Deployment | db | Runs SQL Server |

| Service | db | Provides database networking |

| PVC | db-data | Persistent database storage |

| Secret | db-secret | Stores database credentials |

| Deployment | api | Runs the .NET API |

| Service | api | Exposes the API inside the cluster |

| Deployment | frontend | Runs Angular with Nginx |

| Service | frontend | Exposes the frontend inside the cluster |



## 5. Helm Chart Structure



The Helm chart is located at:



`k8s/taskapp`



```text

k8s/

â””â”€â”€ taskapp/

&#x20;   â”œâ”€â”€ Chart.yaml

&#x20;   â”œâ”€â”€ values.yaml

&#x20;   â””â”€â”€ templates/

&#x20;       â”œâ”€â”€ secret.yaml

&#x20;       â”œâ”€â”€ db.yaml

&#x20;       â”œâ”€â”€ api.yaml

&#x20;       â””â”€â”€ frontend.yaml

```



### Purpose of Helm files



\- `Chart.yaml`: Chart metadata and version.

\- `values.yaml`: Configurable deployment values.

\- `secret.yaml`: Creates the database credential Secret.

\- `db.yaml`: Creates SQL Server Deployment, Service and PVC.

\- `api.yaml`: Creates API Deployment and Service.

\- `frontend.yaml`: Creates frontend Deployment and Service.



## 6. Helm Commands



### Validate the chart



```powershell

helm lint .\\k8s\\taskapp

```



### Install the application



```powershell

helm install taskapp .\\k8s\\taskapp -n taskapp --create-namespace

```



Supply the database password securely using your configured secret-management method. Do not commit credentials to Git.



### Check Helm releases



```powershell

helm list -n taskapp

helm history taskapp -n taskapp

```



### Upgrade the application



```powershell

helm upgrade taskapp .\\k8s\\taskapp -n taskapp --reuse-values

```



### Roll back a release



```powershell

helm rollback taskapp 2 -n taskapp

```



Replace `2` with the intended revision.



## 7. Kubernetes Verification Commands



Check cluster nodes:



```powershell

kubectl get nodes

```



Check application pods:



```powershell

kubectl get pods -n taskapp

```



Check services:



```powershell

kubectl get services -n taskapp

```



Check persistent storage:



```powershell

kubectl get pvc -n taskapp

```



Check deployments:



```powershell

kubectl get deployments -n taskapp

```



Inspect application logs:



```powershell

kubectl logs deployment/api -n taskapp

kubectl logs deployment/frontend -n taskapp

```



## 8. Accessing the Application



The frontend is exposed locally using port forwarding:



```powershell

kubectl port-forward -n taskapp service/frontend 8080:80

```



Open the application in a browser:



`http://localhost:8080`



The port-forward command must remain running while accessing the application.



## 9. Health Checks and Troubleshooting



The API uses `/health` for Kubernetes readiness and liveness probes.



Useful troubleshooting commands:



```powershell

kubectl describe pods -n taskapp

kubectl get events -n taskapp --sort-by=.lastTimestamp

kubectl logs deployment/api -n taskapp --tail=100

kubectl rollout status deployment/frontend -n taskapp

```



Common issues include:

\- Image pull failures.

\- Database connection failures.

\- Incorrect Kubernetes Secret values.

\- Pods failing readiness or liveness probes.

\- Application configuration errors.



## 10. Upgrade and Rollback Validation



The Helm release was upgraded through multiple revisions. A rollback to revision 2 was performed successfully.



Helm created revision 4 with the description `Rollback to 2`. The frontend rollout completed successfully, and the previous image tag was restored.



Revision 5 subsequently restored the latest frontend image `taskfrontend:compose-v2`.



This demonstrated Helm release history, upgrade management and rollback recovery.


