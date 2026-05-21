# Dynamic Travel Agency App

This is a full-stack Node.js application for **Dynamic Travel Agency Ltd.** with:

- A professional public homepage
- An Express backend API
- MongoDB for services and customer inquiries
- An admin dashboard for managing services, inquiries, and service images

## Project structure

```text
Dynamic-App/
  public/
    index.html
    admin.html
    style.css
    app.js
    uploads/
      services/
  src/
    config/
    middleware/
    models/
    routes/
    seeders/
    utils/
  server.js
  package.json
  render.yaml
  DEPLOYMENT.md
```

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Create your environment file:

```bash
copy .env.example .env
```

3. Update `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/dynamic_travel_agency
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password
ADMIN_SECRET=your-long-random-secret
```

4. Start MongoDB

5. Run the server:

```bash
node server.js
```

6. Open:

- Website: `http://localhost:5000`
- Admin page: `http://localhost:5000/admin`

## Admin features

The admin dashboard supports:

- Login with `ADMIN_USERNAME` and `ADMIN_PASSWORD`
- Signed admin sessions using `ADMIN_SECRET`
- Add, edit, and delete services
- Upload a service image
- Mark a service as featured
- View inquiries
- Change inquiry status
- Delete handled inquiries

## Service image uploads

Uploaded service images are stored locally in:

```text
public/uploads/services/
```

When a service image is replaced or the service is deleted, the old image file is removed automatically.

## Local MongoDB setup on Windows

If MongoDB is not installed yet:

1. Download MongoDB Community Server and MongoDB Shell
2. Install MongoDB with the Windows service option enabled
3. Confirm the service exists:

```powershell
Get-Service MongoDB
```

4. Start it if needed:

```powershell
Start-Service MongoDB
```

## Deployment

This project is prepared for deployment with:

- `render.yaml`
- host binding on `0.0.0.0`
- environment-based `PORT`
- MongoDB Atlas compatible configuration

See [DEPLOYMENT.md](c:/Users/derick/OneDrive/Documents/Dynamic-App/DEPLOYMENT.md) for the deployment flow.

## Recommended next improvement

The next production upgrade should be cloud image storage so uploaded service images persist after server redeploys.
