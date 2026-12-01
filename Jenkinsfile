pipeline {
    agent any

    options {
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    environment {
        DOCKERHUB_USER = 'abinxavier1030'
        IMAGE_TAG      = "jenkins-${env.BUILD_NUMBER}"
        API_IMAGE      = "abinxavier1030/taskapi"
        WEB_IMAGE      = "abinxavier1030/taskfrontend"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                sh 'git log -1 --oneline'
            }
        }

        stage('Build images') {
            parallel {
                stage('API image') {
                    steps {
                        sh 'docker build -t ${API_IMAGE}:${IMAGE_TAG} app/api'
                    }
                }
                stage('Frontend image') {
                    steps {
                        sh 'docker build -t ${WEB_IMAGE}:${IMAGE_TAG} app/frontend'
                    }
                }
            }
        }

        stage('Smoke test') {
            steps {
                sh '''
                    docker rm -f smoke-api >/dev/null 2>&1 || true
                    docker run -d --name smoke-api ${API_IMAGE}:${IMAGE_TAG}
                    for i in $(seq 1 20); do
                        if docker exec smoke-api curl -fsS http://localhost:8080/health; then
                            echo
                            echo "Smoke test passed on attempt $i"
                            exit 0
                        fi
                        sleep 3
                    done
                    echo "Smoke test FAILED"
                    docker logs smoke-api --tail 40
                    exit 1
                '''
            }
            post {
                always {
                    sh 'docker rm -f smoke-api >/dev/null 2>&1 || true'
                }
            }
        }

        stage('Push images') {
            when { expression { env.GIT_BRANCH == 'origin/main' || env.GIT_BRANCH == 'main' } }
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub',
                                                  usernameVariable: 'DH_USER',
                                                  passwordVariable: 'DH_PASS')]) {
                    sh '''
                        echo "$DH_PASS" | docker login -u "$DH_USER" --password-stdin
                        docker push ${API_IMAGE}:${IMAGE_TAG}
                        docker push ${WEB_IMAGE}:${IMAGE_TAG}
                    '''
                }
            }
            post {
                always {
                    sh 'docker logout || true'
                }
            }
        }
    }

    post {
        success { echo "Pipeline OK: pushed ${IMAGE_TAG}" }
        failure { echo "Pipeline FAILED, check the stage that turned red" }
        always  { sh 'docker image prune -f >/dev/null 2>&1 || true' }
    }
}

