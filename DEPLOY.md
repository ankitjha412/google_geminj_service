1. gcloud auth login
2. gcloud config set project YOUR_PROJECT_ID
3. gcloud services enable run.googleapis.com containerregistry.googleapis.com
4. cd gemini-service
5. gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/gemini-service
6. gcloud run deploy gemini-service \
     --image gcr.io/YOUR_PROJECT_ID/gemini-service \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --timeout 3600 \
     --set-env-vars GEMINI_API_KEY=your_key,API_SECRET=your_secret
7. Copy the deployed URL and set it as CLOUD_RUN_URL in Amplify env vars
