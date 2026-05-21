# Deployment Guide

This project is prepared for deployment to a Node.js host and MongoDB Atlas.

## Recommended setup

Use:

- MongoDB Atlas for the database
- Render for the Node.js web service

The project already includes:

- `render.yaml`
- `PORT` support for hosted environments
- `0.0.0.0` server binding
- Static serving for uploaded files

## Before deploying

1. Push this project to GitHub
2. Create a MongoDB Atlas cluster
3. Copy the Atlas connection string
4. Replace the password placeholder in the connection string
5. Set strong values for:
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `ADMIN_SECRET`

## Render deployment steps

1. Create a new Web Service in Render from your GitHub repository
2. Render should detect `render.yaml`
3. Set the required environment variables:
   - `MONGODB_URI`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `ADMIN_SECRET`
4. Deploy the service
5. After deployment, open your Render URL

## Important note about uploaded images

This version stores uploaded service images on the server filesystem in `public/uploads/services/`.

That works well locally, but many cloud platforms use ephemeral storage. That means uploaded files may be lost on redeploy or restart.

For production, the next improvement should be cloud file storage such as:

- Cloudinary
- AWS S3
- Uploadcare

## Production checklist

- Change default admin credentials
- Use a strong `ADMIN_SECRET`
- Use MongoDB Atlas IP/network access settings carefully
- Add a custom domain if needed
- Add cloud image storage for long-term file persistence
