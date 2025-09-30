# 🚀 VidTube Deployment Guide

## Quick Start (Development)

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account or local MongoDB
- Cloudinary account for file storage

### 1. Backend Setup

```bash
# Navigate to project directory
cd project-yt

# Install dependencies
npm install

# Configure environment variables
# Create src/.env file with:
PORT=8000
MONGO_URI=your_mongodb_connection_string
CORS_ORIGIN=http://localhost:3000
ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_EXPIRY=10d
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Start the backend server
npm start
```

The backend will be running at `http://localhost:8000`

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Start simple HTTP server
python -m http.server 3000
# OR using Node.js
npx serve . -l 3000
# OR using VS Code Live Server extension
```

The frontend will be running at `http://localhost:3000`

### 3. Test the Application

1. Open `http://localhost:3000` in your browser
2. Create a new account on the signup page
3. Login with your credentials
4. Upload a test video
5. Browse and watch videos

## Production Deployment

### Backend Deployment (Heroku/Railway/Render)

1. **Prepare for deployment**:
   ```bash
   # Update package.json if needed
   {
     "scripts": {
       "start": "node src/index.js",
       "dev": "nodemon src/index.js"
     }
   }
   ```

2. **Environment Variables** (set in your hosting platform):
   ```
   PORT=8000
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/vidtube
   CORS_ORIGIN=https://your-frontend-domain.com
   ACCESS_TOKEN_SECRET=your_production_secret
   REFRESH_TOKEN_SECRET=your_production_refresh_secret
   ACCESS_TOKEN_EXPIRY=1d
   REFRESH_TOKEN_EXPIRY=10d
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_key
   CLOUDINARY_API_SECRET=your_cloudinary_secret
   ```

3. **Deploy to platform** (example for Heroku):
   ```bash
   heroku create your-app-name
   heroku config:set MONGO_URI=your_mongodb_uri
   heroku config:set CORS_ORIGIN=https://your-frontend-domain.com
   # ... set other environment variables
   git push heroku main
   ```

### Frontend Deployment (Netlify/Vercel/GitHub Pages)

1. **Update API URL** in `frontend/js/api.js`:
   ```javascript
   const API_BASE_URL = 'https://your-backend-domain.com/api/v1';
   ```

2. **Build and optimize** (optional):
   ```bash
   # Minify CSS and JavaScript files
   # Optimize images
   # Generate PWA icons
   ```

3. **Deploy to platform**:
   - **Netlify**: Drag and drop the `frontend` folder
   - **Vercel**: Connect GitHub repository
   - **GitHub Pages**: Push to gh-pages branch

### Database Setup (MongoDB Atlas)

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Create a database user
4. Whitelist IP addresses (0.0.0.0/0 for all IPs in production)
5. Get the connection string
6. Update `MONGO_URI` in your environment variables

### File Storage Setup (Cloudinary)

1. Create a Cloudinary account
2. Get your cloud name, API key, and API secret
3. Update environment variables
4. Configure upload presets if needed

## Environment Configuration

### Development (.env)
```env
PORT=8000
MONGO_URI=mongodb://localhost:27017/vidtube
CORS_ORIGIN=http://localhost:3000
ACCESS_TOKEN_SECRET=dev_access_secret_key_here
REFRESH_TOKEN_SECRET=dev_refresh_secret_key_here
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_EXPIRY=10d
CLOUDINARY_CLOUD_NAME=your_dev_cloud_name
CLOUDINARY_API_KEY=your_dev_api_key
CLOUDINARY_API_SECRET=your_dev_api_secret
```

### Production (.env)
```env
PORT=8000
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/vidtube
CORS_ORIGIN=https://your-production-domain.com
ACCESS_TOKEN_SECRET=production_access_secret_key_here
REFRESH_TOKEN_SECRET=production_refresh_secret_key_here
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_EXPIRY=10d
CLOUDINARY_CLOUD_NAME=your_prod_cloud_name
CLOUDINARY_API_KEY=your_prod_api_key
CLOUDINARY_API_SECRET=your_prod_api_secret
```

## Testing Checklist

### Backend Testing
- [ ] Health check endpoint works
- [ ] User registration works
- [ ] User login works
- [ ] JWT tokens are generated
- [ ] File upload works
- [ ] Video CRUD operations work
- [ ] Database connections are stable

### Frontend Testing
- [ ] Pages load correctly
- [ ] Authentication forms work
- [ ] Video upload interface works
- [ ] Video player functions
- [ ] Search functionality works
- [ ] Responsive design works on mobile
- [ ] PWA features work

### Integration Testing
- [ ] Frontend can communicate with backend
- [ ] Authentication flow works end-to-end
- [ ] File uploads complete successfully
- [ ] Video streaming works
- [ ] All API endpoints return expected data

## Monitoring and Maintenance

### Health Monitoring
```bash
# Check if backend is running
curl https://your-backend-domain.com/api/v1/healthcheck

# Monitor database connections
# Monitor API response times
# Monitor error rates
```

### Performance Optimization
- Enable gzip compression
- Implement CDN for static assets
- Use database indexing
- Implement caching strategies
- Monitor memory usage

### Security Checklist
- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] CORS properly configured
- [ ] Input validation implemented
- [ ] File upload restrictions in place
- [ ] Rate limiting implemented
- [ ] Database access secured

## Troubleshooting

### Common Issues

1. **CORS Errors**:
   - Update `CORS_ORIGIN` in backend environment
   - Ensure frontend and backend URLs match

2. **Database Connection Issues**:
   - Check MongoDB URI format
   - Verify database user permissions
   - Check IP whitelist in MongoDB Atlas

3. **File Upload Issues**:
   - Verify Cloudinary credentials
   - Check file size limits
   - Ensure proper content types

4. **Authentication Issues**:
   - Verify JWT secret keys
   - Check token expiry settings
   - Ensure cookies are properly set

### Debug Mode

Enable debug mode in development:
```javascript
// In backend src/index.js
if (process.env.NODE_ENV === 'development') {
    console.log('Debug mode enabled');
    // Add detailed logging
}
```

## Scaling Considerations

### Horizontal Scaling
- Use load balancers
- Implement session storage (Redis)
- Use CDN for static content
- Consider microservices architecture

### Database Scaling
- Use database sharding
- Implement read replicas
- Use database connection pooling
- Monitor query performance

### File Storage Scaling
- Use multiple Cloudinary accounts
- Implement file compression
- Use progressive image loading
- Consider video transcoding

---

## Support

For deployment issues:
1. Check logs for error messages
2. Verify all environment variables
3. Test API endpoints individually
4. Check network connectivity
5. Monitor resource usage

**Your VidTube application is ready for production deployment! 🚀**