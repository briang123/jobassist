# Vercel Deployment Guide for JobAssist

This guide will help you deploy your JobAssist application to Vercel with a Python Flask backend.

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **Vercel CLI**: Install globally with `npm install -g vercel`
3. **Git Repository**: Your code should be in a Git repository (GitHub, GitLab, or Bitbucket)

## Project Structure

The deployment uses the following structure:

```
jobassist/
├── api/
│   └── index.py          # Vercel serverless function entry point
├── backend/
│   ├── app/              # Flask application
│   ├── requirements.txt  # Python dependencies
│   └── server.py         # Flask server
├── frontend/             # Static frontend files
├── vercel.json          # Vercel configuration
└── VERCEL_DEPLOYMENT.md # This guide
```

## Environment Variables

Before deploying, you need to set up environment variables in Vercel:

### Required Environment Variables

1. **SECRET_KEY**: A secure random string for Flask sessions

   - Generate with: `python -c "import secrets; print(secrets.token_hex(32))"`
   - Set in Vercel dashboard under Project Settings > Environment Variables

2. **FLASK_ENV**: Set to `production`

### Optional Environment Variables

Add any API keys your application needs:

- `GOOGLE_API_KEY` (if using Google services)
- `OPENAI_API_KEY` (if using OpenAI)
- Any other service API keys

## Deployment Steps

### Method 1: Using Vercel CLI (Recommended)

1. **Install Vercel CLI** (if not already installed):

   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:

   ```bash
   vercel login
   ```

3. **Deploy from your project directory**:

   ```bash
   vercel
   ```

4. **Follow the prompts**:

   - Link to existing project or create new one
   - Set up environment variables when prompted
   - Choose production deployment

5. **Set environment variables** (if not done during deployment):

   ```bash
   vercel env add SECRET_KEY
   vercel env add FLASK_ENV
   ```

6. **Redeploy with environment variables**:
   ```bash
   vercel --prod
   ```

### Method 2: Using Vercel Dashboard

1. **Connect your Git repository**:

   - Go to [vercel.com/dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your Git repository

2. **Configure the project**:

   - Framework Preset: Other
   - Root Directory: Leave empty (uses root)
   - Build Command: Leave empty
   - Output Directory: Leave empty

3. **Set environment variables**:

   - Go to Project Settings > Environment Variables
   - Add all required environment variables

4. **Deploy**:
   - Click "Deploy" button

## Configuration Details

### vercel.json

The `vercel.json` file configures:

- **Builds**: Uses `@vercel/python` for the Flask app
- **Routes**: All requests are routed to the Flask app
- **Environment**: Sets production environment variables
- **Functions**: Configures timeout (30 seconds max)

### API Handler (api/index.py)

This file serves as the entry point for Vercel's serverless functions:

- Imports the Flask app from your backend
- Sets up proper environment variables
- Exports the app as `application` for Vercel

## Troubleshooting

### Common Issues

1. **Import Errors**:

   - Ensure all dependencies are in `backend/requirements.txt`
   - Check that Python path is correctly set in `api/index.py`

2. **Static Files Not Loading**:

   - Verify that static file routes are properly configured
   - Check that frontend files are in the correct directory structure

3. **Environment Variables Not Working**:

   - Ensure variables are set in Vercel dashboard
   - Redeploy after adding new environment variables
   - Check variable names match exactly (case-sensitive)

4. **Timeout Errors**:

   - Increase `maxDuration` in `vercel.json` if needed
   - Optimize your Flask app for faster response times

5. **CORS Issues**:
   - Verify CORS is properly configured in your Flask app
   - Check that origins are set correctly

### Debugging

1. **Check Vercel Function Logs**:

   ```bash
   vercel logs
   ```

2. **Test Locally with Vercel**:

   ```bash
   vercel dev
   ```

3. **Check Environment Variables**:
   ```bash
   vercel env ls
   ```

## Post-Deployment

After successful deployment:

1. **Test all functionality**:

   - Visit your Vercel URL
   - Test API endpoints
   - Verify static files load correctly
   - Test file uploads and downloads

2. **Set up custom domain** (optional):

   - Go to Project Settings > Domains
   - Add your custom domain
   - Configure DNS settings

3. **Monitor performance**:
   - Use Vercel Analytics
   - Monitor function execution times
   - Check error rates

## File Upload Considerations

Since Vercel has limitations on file uploads:

- Maximum file size: 4.5MB for serverless functions
- Consider using external storage (AWS S3, Cloudinary) for larger files
- Implement file size validation in your Flask app

## Security Notes

1. **Never commit sensitive data**:

   - Use environment variables for all secrets
   - Add `.env*` files to `.gitignore`

2. **Use HTTPS**:

   - Vercel provides HTTPS by default
   - Ensure all API calls use HTTPS

3. **Validate inputs**:
   - Implement proper input validation
   - Sanitize file uploads

## Support

If you encounter issues:

1. Check Vercel documentation: [vercel.com/docs](https://vercel.com/docs)
2. Review Flask app logs in Vercel dashboard
3. Test locally with `vercel dev` to reproduce issues
4. Check this project's GitHub issues

## Next Steps

After successful deployment:

- Set up monitoring and alerts
- Configure CI/CD for automatic deployments
- Consider implementing caching strategies
- Set up backup and recovery procedures
