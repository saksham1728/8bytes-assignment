# Deployment Guide: Portfolio Dashboard

## 🚀 Quick Deployment to Netlify

### Prerequisites
- GitHub account
- Netlify account (free tier available)
- Node.js installed locally

### Step 1: Push to GitHub

1. **Create a new repository on GitHub:**
   - Go to [github.com](https://github.com) and create a new repository
   - Name it `portfolio-dashboard` or similar
   - Don't initialize with README (we already have one)

2. **Connect your local repository to GitHub:**
```bash
git remote add origin https://github.com/YOUR_USERNAME/portfolio-dashboard.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy Frontend to Netlify

#### Option A: Netlify Web Interface (Recommended)

1. **Go to [netlify.com](https://netlify.com) and sign in**

2. **Click "New site from Git"**

3. **Connect to GitHub and select your repository**

4. **Configure build settings:**
   - **Base directory**: `portfolio-frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `portfolio-frontend/dist`

5. **Add environment variables:**
   - Go to Site settings → Environment variables
   - Add: `VITE_API_BASE_URL` = `https://your-backend-url.com/api`
   - (You'll update this after deploying the backend)

6. **Deploy the site**

#### Option B: Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# From the project root directory
netlify init

# Configure the build settings when prompted:
# - Base directory: portfolio-frontend
# - Build command: npm run build
# - Publish directory: portfolio-frontend/dist

# Deploy
netlify deploy --prod
```

### Step 3: Deploy Backend

#### Option A: Railway (Recommended for beginners)

1. **Install Railway CLI:**
```bash
npm install -g @railway/cli
```

2. **Deploy backend:**
```bash
cd portfolio-backend
railway login
railway init
railway up
```

3. **Set environment variables in Railway dashboard:**
   - `ALPHA_VANTAGE_API_KEY`: Your API key
   - `NODE_ENV`: production
   - `PORT`: 3000 (Railway will set this automatically)

#### Option B: Render

1. **Go to [render.com](https://render.com) and sign in**

2. **Create a new Web Service:**
   - Connect your GitHub repository
   - **Root Directory**: `portfolio-backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

3. **Add environment variables:**
   - `ALPHA_VANTAGE_API_KEY`: Your API key
   - `NODE_ENV`: production

#### Option C: Heroku

```bash
# Install Heroku CLI and login
heroku login

# Create Heroku app
heroku create your-portfolio-api

# Set environment variables
heroku config:set ALPHA_VANTAGE_API_KEY=your_api_key_here
heroku config:set NODE_ENV=production

# Deploy backend only
git subtree push --prefix portfolio-backend heroku main
```

### Step 4: Update Frontend Environment

1. **Get your backend URL** from your hosting provider

2. **Update Netlify environment variables:**
   - Go to your Netlify site dashboard
   - Site settings → Environment variables
   - Update `VITE_API_BASE_URL` with your backend URL

3. **Redeploy the frontend:**
   - In Netlify dashboard, go to Deploys
   - Click "Trigger deploy" → "Deploy site"

### Step 5: Configure Custom Domain (Optional)

1. **In Netlify dashboard:**
   - Go to Domain settings
   - Add custom domain
   - Follow DNS configuration instructions

2. **Enable HTTPS:**
   - Netlify automatically provides SSL certificates
   - Ensure "Force HTTPS" is enabled

## 🔧 Environment Variables Reference

### Frontend (.env)
```
VITE_API_BASE_URL=https://your-backend-url.com/api
```

### Backend (.env)
```
PORT=3000
ALPHA_VANTAGE_API_KEY=your_api_key_here
NODE_ENV=production
CORS_ORIGIN=https://your-netlify-site.netlify.app
```

## 🚨 Common Issues and Solutions

### Issue 1: CORS Errors
**Solution**: Update `CORS_ORIGIN` in backend environment variables to match your Netlify URL.

### Issue 2: API Key Not Working
**Solution**: 
- Verify your Alpha Vantage API key is correct
- Check if you've exceeded rate limits
- Ensure environment variable is properly set

### Issue 3: Build Failures
**Solution**:
- Check Node.js version compatibility
- Verify all dependencies are in package.json
- Check build logs for specific errors

### Issue 4: 404 Errors on Refresh
**Solution**: Add `_redirects` file to frontend public folder:
```
/*    /index.html   200
```

## 📊 Monitoring and Analytics

### Netlify Analytics
- Enable in Netlify dashboard for traffic insights
- Monitor Core Web Vitals

### Backend Monitoring
- Use your hosting provider's built-in monitoring
- Consider adding error tracking (Sentry, LogRocket)

## 🔄 Continuous Deployment

Both Netlify and most backend providers support automatic deployments:

1. **Push to main branch** triggers automatic deployment
2. **Pull requests** can create preview deployments
3. **Environment-specific branches** for staging/production

## 📱 Testing Your Deployment

1. **Frontend**: Visit your Netlify URL
2. **Backend**: Test API endpoints directly
3. **Integration**: Verify frontend can communicate with backend
4. **Mobile**: Test responsive design on various devices

## 🎯 Performance Optimization

### Frontend
- Netlify automatically provides CDN
- Enable asset optimization in Netlify settings
- Consider adding service worker for caching

### Backend
- Enable gzip compression
- Implement proper caching headers
- Monitor API response times

## 🔐 Security Checklist

- [ ] Environment variables properly set
- [ ] CORS configured correctly
- [ ] HTTPS enabled
- [ ] API keys secured
- [ ] No sensitive data in client-side code

## 📞 Support

If you encounter issues:
1. Check the hosting provider's documentation
2. Review build logs for errors
3. Test locally first to isolate issues
4. Check environment variable configuration

Your Portfolio Dashboard should now be live and accessible to users worldwide! 🎉