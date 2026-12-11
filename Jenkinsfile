pipeline {
    agent any

    environment {
        IMAGE_NAME = 'ghcr.io/vivekadabala-21/hospital-management-system'
        GHCR_CREDENTIALS = 'ghcr-credentials'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Frontend Build') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npm run build'
                }
            }
        }

        stage('Backend Build') {
            steps {
                sh 'mvn clean package -DskipTests'
            }
        }

        stage('Verify Build Files') {
            steps {
                sh '''
                    test -f target/hospital-management-system-1.0.0.jar
                    test -f Dockerfile
                    test -f src/main/resources/static/index.html
                '''
            }
        }

        stage('Docker Build') {
            steps {
                script {
                    env.IMAGE_TAG = sh(
                        script: 'git rev-parse --short HEAD',
                        returnStdout: true
                    ).trim()
                }

                sh '''
                    docker build \
                      -t ${IMAGE_NAME}:${IMAGE_TAG} \
                      -t ${IMAGE_NAME}:latest .
                '''
            }
        }

        stage('Publish to GHCR') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: "${GHCR_CREDENTIALS}",
                        usernameVariable: 'GHCR_USER',
                        passwordVariable: 'GHCR_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x

                        printf '%s' "$GHCR_TOKEN" |
                          docker login ghcr.io \
                            -u "$GHCR_USER" \
                            --password-stdin

                        docker push "${IMAGE_NAME}:${IMAGE_TAG}"
                        docker push "${IMAGE_NAME}:latest"

                        docker logout ghcr.io
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'HMS CI pipeline completed successfully!'
            echo 'Docker image published to GHCR.'
        }

        failure {
            echo 'HMS CI pipeline failed. Check console output.'
        }

        always {
            echo 'Jenkins pipeline execution finished.'
        }
    }
}
