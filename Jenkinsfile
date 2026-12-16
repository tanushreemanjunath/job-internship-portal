pipeline {
  agent any
  stages {
    stage('Checkout') { steps { checkout scm } }
    stage('Install and Test API') {
      steps {
        dir('server') {
          sh 'npm ci || npm install'
          sh 'npm test'
        }
      }
    }
    stage('Frontend Build') {
      steps {
        dir('client') {
          sh 'npm ci || npm install'
          sh 'npm run build'
        }
      }
    }
    stage('SonarQube Analysis') {
      steps {
        withSonarQubeEnv('SonarQube') {
          sh 'sonar-scanner'
        }
      }
    }
    stage('Build Docker Images') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials', usernameVariable: 'DOCKERHUB_USER', passwordVariable: 'DOCKERHUB_TOKEN')]) {
          sh 'docker build -t $DOCKERHUB_USER/job-portal-api:$BUILD_NUMBER ./server'
          sh 'docker build -t $DOCKERHUB_USER/job-portal-web:$BUILD_NUMBER ./client'
        }
      }
    }
    stage('Push Docker Images') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials', usernameVariable: 'DOCKERHUB_USER', passwordVariable: 'DOCKERHUB_TOKEN')]) {
          sh 'echo "$DOCKERHUB_TOKEN" | docker login -u "$DOCKERHUB_USER" --password-stdin'
          sh 'docker push $DOCKERHUB_USER/job-portal-api:$BUILD_NUMBER'
          sh 'docker push $DOCKERHUB_USER/job-portal-web:$BUILD_NUMBER'
        }
      }
    }
    stage('Deploy to Kubernetes') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials', usernameVariable: 'DOCKERHUB_USER', passwordVariable: 'DOCKERHUB_TOKEN')]) {
          sh 'kubectl apply -f k8s/namespace.yaml'
          withCredentials([string(credentialsId: 'portal-jwt-secret', variable: 'PORTAL_JWT_SECRET')]) {
            sh 'kubectl create secret generic portal-secrets -n careerconnect --from-literal=jwt-secret="$PORTAL_JWT_SECRET" --dry-run=client -o yaml | kubectl apply -f -'
          }
          sh 'sed "s|YOUR_DOCKERHUB_USER|$DOCKERHUB_USER|g" k8s/api.yaml | kubectl apply -f -'
          sh 'sed "s|YOUR_DOCKERHUB_USER|$DOCKERHUB_USER|g" k8s/web.yaml | kubectl apply -f -'
          sh 'kubectl apply -f k8s/mongo.yaml'
          sh 'kubectl set image deployment/job-portal-api api=$DOCKERHUB_USER/job-portal-api:$BUILD_NUMBER -n careerconnect'
          sh 'kubectl set image deployment/job-portal-web web=$DOCKERHUB_USER/job-portal-web:$BUILD_NUMBER -n careerconnect'
        }
      }
    }
  }
  post { always { sh 'docker logout || true' } }
}
