# AutoClaim AI - Deployment Guide (AWS)

This application is a full-stack React + Express + SQLite application. To deploy it to AWS, we recommend using **AWS App Runner** or **Amazon ECS (Fargate)** for simplicity and scalability.

## Prerequisites
- AWS Account
- AWS CLI configured
- Docker installed locally

## Option 1: AWS App Runner (Recommended)
App Runner is the easiest way to deploy containerized web applications.

1. **Push to ECR (Elastic Container Registry):**
   ```bash
   # Create a repository
   aws ecr create-repository --repository-name autoclaim-ai

   # Authenticate Docker
   aws ecr get-login-password --region <your-region> | docker login --username AWS --password-stdin <aws-account-id>.dkr.ecr.<your-region>.amazonaws.com

   # Build and Tag
   docker build -t autoclaim-ai .
   docker tag autoclaim-ai:latest <aws-account-id>.dkr.ecr.<your-region>.amazonaws.com/autoclaim-ai:latest

   # Push
   docker push <aws-account-id>.dkr.ecr.<your-region>.amazonaws.com/autoclaim-ai:latest
   ```

2. **Create App Runner Service:**
   - Go to the AWS App Runner console.
   - Choose **Service source** as "Container registry".
   - Select the ECR image you just pushed.
   - **Configuration:**
     - Port: `3000`
     - Environment Variables:
       - `JWT_SECRET`: A long random string.
       - `GEMINI_API_KEY`: Your Google Gemini API key.
       - `NODE_ENV`: `production`

## Option 2: Amazon ECS (Fargate)
For more control over networking and scaling.

1. Create an ECS Cluster.
2. Create a Task Definition using the ECR image.
3. Configure the container to use port `3000`.
4. Set the environment variables in the Task Definition.
5. Create a Service to run the task.

## Database Note (SQLite)
This app currently uses **SQLite**, which stores data in a local file. In a containerized environment like App Runner or ECS, this file will be lost when the container restarts.

**For Production:**
1. **EFS (Elastic File System):** Mount an EFS volume to `/app` (or wherever the `.db` file is) to persist SQLite data.
2. **Amazon RDS:** Refactor `server.ts` to use PostgreSQL or MySQL via Amazon RDS. The code uses `sqlite3` and `sqlite` wrappers which are similar to other SQL drivers.

## File Uploads
Currently, uploads are stored in `public/uploads`. In AWS, these should be moved to **Amazon S3**.
- Update `server.ts` to use `multer-s3` instead of the local disk storage.
