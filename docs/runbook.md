# DevOps Pipeline Project - Operations Runbook



## 1. Purpose



This runbook describes the operational procedures for managing the Task Tracker application deployed on a local Docker Desktop Kubernetes cluster using Helm.



## 2. Environment Details



| Item | Configuration |

|---|---|

| Kubernetes context | docker-desktop |

| Namespace | taskapp |

| Helm release | taskapp |

| Helm chart | k8s/taskapp |

| Frontend Service | frontend |

| API Service | api |

| Database Service | db |

| Frontend port | 80 |

| API port | 8080 |

| SQL Server port | 1433 |



## 3. Prerequisites



Ensure the following tools are installed and available:



\- Docker Desktop

\- Kubernetes enabled in Docker Desktop

\- kubectl

\- Helm

\- PowerShell



Verify the cluster:



```powershell

kubectl config current-context

kubectl get nodes

helm version

docker version

```



## 4. Start the Application



Start Docker Desktop and ensure Kubernetes is running.



Check application resources:



```powershell

kubectl get pods -n taskapp

kubectl get services -n taskapp

kubectl get pvc -n taskapp

```



If the workloads are stopped or unavailable, inspect their status before attempting recovery.



## 5. Access the Application



Run:



```powershell

kubectl port-forward -n taskapp service/frontend 8080:80

```



Open:



`http://localhost:8080`



Keep the PowerShell terminal running while using the application. Press Ctrl+C to stop port forwarding.



## 6. Deploy Application Updates



Build the frontend image when frontend source code changes:



```powershell

docker build -t taskfrontend:compose-v2 -f .\\app\\frontend\\Dockerfile .\\app\\frontend

```



Update the Helm release:



```powershell

helm upgrade taskapp .\\k8s\\taskapp -n taskapp --reuse-values --set-string frontend.image.repository=taskfrontend --set-string frontend.image.tag=compose-v2 --set-string frontend.image.pullPolicy=IfNotPresent

```



Verify deployment:



```powershell

kubectl rollout status deployment/frontend -n taskapp

kubectl get pods -n taskapp

```



Use a new image tag for each build to avoid ambiguity caused by reusing image tags.



## 7. Monitor Application Health



Check pods:



```powershell

kubectl get pods -n taskapp

```



Check deployments:



```powershell

kubectl get deployments -n taskapp

```



Check services:



```powershell

kubectl get services -n taskapp

```



Check persistent storage:



```powershell

kubectl get pvc -n taskapp

```



Check API logs:



```powershell

kubectl logs deployment/api -n taskapp --tail=100

```



Check frontend logs:



```powershell

kubectl logs deployment/frontend -n taskapp --tail=100

```



## 8. Troubleshooting



### Pod is not starting



```powershell

kubectl describe pods -n taskapp

kubectl get events -n taskapp --sort-by=.lastTimestamp

```



Check image names, resource limits, configuration and events.



### API is unhealthy



```powershell

kubectl logs deployment/api -n taskapp --tail=100

kubectl describe deployment api -n taskapp

```



Check database connectivity, connection-string configuration and application logs.



### Database connection failure



```powershell

kubectl get pods -n taskapp

kubectl logs deployment/db -n taskapp --tail=100

kubectl describe pvc db-data -n taskapp

```



Check SQL Server readiness, PVC status and Secret configuration.



### Frontend is not accessible



```powershell

kubectl get service frontend -n taskapp

kubectl get pods -n taskapp -l app=frontend

kubectl logs deployment/frontend -n taskapp --tail=100

```



Check port forwarding and frontend pod readiness.



## 9. Helm Release Management



View release history:



```powershell

helm history taskapp -n taskapp

```



View installed releases:



```powershell

helm list -n taskapp

```



Validate the chart:



```powershell

helm lint .\\k8s\\taskapp

```



Upgrade the release:



```powershell

helm upgrade taskapp .\\k8s\\taskapp -n taskapp --reuse-values

```



## 10. Rollback Procedure



If an upgrade causes problems, inspect release history:



```powershell

helm history taskapp -n taskapp

```



Roll back to a known-good revision:



```powershell

helm rollback taskapp 2 -n taskapp

```



Replace revision `2` with the appropriate known-good revision.



Verify recovery:



```powershell

kubectl rollout status deployment/frontend -n taskapp

kubectl get pods -n taskapp

helm history taskapp -n taskapp

```



A Helm rollback creates a new release revision containing the selected previous configuration.



## 11. Database Persistence



SQL Server uses a Persistent Volume Claim named `db-data`.



Verify storage:



```powershell

kubectl get pvc -n taskapp

```



Do not delete the database PVC during routine application upgrades or troubleshooting. Deleting it may cause permanent database data loss.



For production environments, maintain tested database backups and a recovery procedure.



## 12. Security Practices



\- Never commit passwords, tokens or private keys to Git.

\- Store credentials using an appropriate secret-management solution.

\- Restrict Kubernetes and AWS permissions according to least privilege.

\- Keep SSH access restricted.

\- Avoid exposing database ports publicly.

\- Review application logs for sensitive information.

\- Back up persistent database data.



## 13. Operational Completion Checklist



\- \[ ] Docker Desktop and Kubernetes are running.

\- \[ ] All application pods are healthy.

\- \[ ] Database PVC is Bound.

\- \[ ] Frontend is accessible.

\- \[ ] API health endpoint responds successfully.

\- \[ ] Task creation works.

\- \[ ] Task data persists after refreshing the application.

\- \[ ] Helm release is deployed successfully.

\- \[ ] Rollback procedure has been tested.



## 14. Project Status



The project demonstrated containerization, CI/CD, infrastructure provisioning, configuration management, monitoring, Kubernetes orchestration and Helm release management.



The local Kubernetes deployment and Helm rollback procedure were successfully tested.



