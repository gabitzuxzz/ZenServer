# ZenLock Deployment Guide

This guide will help you deploy the ZenLock application with the frontend on Netlify and the backend on various cloud services.

## Project Structure

```
zenlock/
├── public/                 # Frontend files for Netlify
│   ├── index.html         # Landing page
│   ├── admin/
│   │   ├── login.html     # Admin login page
│   │   └── dashboard.html # Admin dashboard
│   └── view/
│       └── index.html     # Paste viewing page
├── server.js              # Backend Express server
├── package.json           # Node.js dependencies
├── pastes.json           # Paste storage (auto-created)
└── DEPLOYMENT_GUIDE.md   # This guide
```

## Backend Deployment

### Option 1: Deploy to Render

1. **Create account**: Sign up at https://render.com
2. **Create new Web Service**:
   - Connect your GitHub repository
   - Choose "Web Service"
   - Set build command: `npm install`
   - Set start command: `node server.js`
   - Set environment: Node
3. **Environment Variables** (optional):
   - `NODE_ENV`: `production`
   - `PORT`: (automatically set by Render)
4. **Deploy**: Click "Create Web Service"
5. **Get URL**: Note your backend URL (e.g., `https://zenlock-backend.onrender.com`)

### Option 2: Deploy to Railway

1. **Create account**: Sign up at https://railway.app
2. **Deploy from GitHub**:
   - Connect your repository
   - Railway auto-detects Node.js
   - No additional configuration needed
3. **Get URL**: Note your backend URL (e.g., `https://zenlock-backend.railway.app`)

### Option 3: Deploy to Heroku

1. **Install Heroku CLI**: Download from https://devcenter.heroku.com/articles/heroku-cli
2. **Login**: `heroku login`
3. **Create app**: `heroku create zenlock-backend`
4. **Deploy**:
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```
5. **Get URL**: `https://zenlock-backend.herokuapp.com`

## Frontend Deployment on Netlify

### Method 1: Drag and Drop (Simple)

1. **Prepare files**: 
   - Create a folder containing only the `public/` directory contents
   - The folder should contain: `index.html`, `admin/`, `view/` folders
2. **Deploy**:
   - Go to https://netlify.com
   - Drag the folder to the deploy area
   - Netlify will provide a URL (e.g., `https://amazing-site-12345.netlify.app`)

### Method 2: Git Integration (Recommended)

1. **Connect repository**:
   - Go to Netlify dashboard
   - Click "New site from Git"
   - Connect your GitHub repository
2. **Build settings**:
   - Build command: (leave empty)
   - Publish directory: `public`
3. **Environment Variables**: None needed for frontend
4. **Deploy**: Netlify will auto-deploy

## Connecting Frontend to Backend

After deploying both frontend and backend, you need to update the frontend to use your backend URL.

### Update API Calls

In each HTML file, find the API calls and replace the base URL:

**public/admin/login.html** (line ~90):
```javascript
// Replace this:
const response = await fetch('/api/login', {

// With this (use your backend URL):
const response = await fetch('https://your-backend-url.com/api/login', {
```

**public/admin/dashboard.html** (line ~125):
```javascript
// Replace this:
const response = await fetch('/api/createPaste', {

// With this:
const response = await fetch('https://your-backend-url.com/api/createPaste', {
```

**public/view/index.html** (line ~140):
```javascript
// Replace this:
const response = await fetch('/api/getPaste', {

// With this:
const response = await fetch('https://your-backend-url.com/api/getPaste', {
```

### Alternative: Environment-based Configuration

For easier management, you can create a config file:

**public/config.js**:
```javascript
const CONFIG = {
    API_BASE_URL: 'https://your-backend-url.com'
};
```

Then include it in your HTML files and use `CONFIG.API_BASE_URL + '/api/login'` etc.

## SSL and Custom Domains

### Backend SSL
- Render, Railway, and Heroku provide SSL automatically
- Your backend will be accessible via `https://`

### Frontend SSL
- Netlify provides SSL automatically
- Custom domains can be configured in Netlify settings

## Environment Variables and Security

### Backend Security Enhancements

For production, consider these improvements to `server.js`:

1. **Environment Variables**:
```javascript
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'zenlock123';
```

2. **Rate Limiting** (install `express-rate-limit`):
```javascript
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);
```

3. **CORS Configuration**:
```javascript
app.use(cors({
    origin: ['https://your-netlify-domain.netlify.app'],
    credentials: true
}));
```

## Testing Your Deployment

1. **Backend Test**:
   ```bash
   curl -X POST https://your-backend-url.com/api/login \
        -H "Content-Type: application/json" \
        -d '{"username":"admin","password":"zenlock123"}'
   ```

2. **Frontend Test**:
   - Visit your Netlify URL
   - Try admin login
   - Create a test paste
   - View the paste using the generated URL

## Troubleshooting

### Common Issues

1. **CORS Errors**:
   - Ensure your backend CORS is configured for your frontend domain
   - Check browser developer console for specific errors

2. **API Not Found (404)**:
   - Verify your backend URL is correct in frontend files
   - Ensure backend is deployed and running

3. **Paste Storage Issues**:
   - Backend creates `pastes.json` automatically
   - File persists on most cloud platforms

4. **Admin Login Issues**:
   - Check default credentials: `admin` / `zenlock123`
   - Verify API endpoint is accessible

### Monitoring

- **Backend logs**: Check your hosting platform's log viewer
- **Frontend errors**: Use browser developer tools console
- **Network requests**: Monitor in browser Network tab

## Default Credentials

**Important**: Change these in production!

- **Username**: `admin`
- **Password**: `zenlock123`

## Cost Estimates

### Free Tiers Available:
- **Netlify**: 100GB bandwidth, 300 build minutes/month
- **Render**: 750 hours/month (enough for one always-on service)
- **Railway**: $5 credit/month, pay-as-you-go after
- **Heroku**: 550-1000 hours/month (with some limitations)

All options provide SSL certificates and good performance for small to medium applications.

## Security Considerations

1. **Change default admin credentials** before production use
2. **Use environment variables** for sensitive configuration
3. **Implement rate limiting** to prevent abuse
4. **Consider database storage** instead of JSON files for larger scale
5. **Add input validation** and sanitization
6. **Implement proper session management** instead of localStorage

---

Your ZenLock application is now ready for production deployment! 🔒✨