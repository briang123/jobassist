#!/bin/bash

# JobAssist Vercel Deployment Script
# This script helps deploy the JobAssist application to Vercel

echo "🚀 Starting JobAssist deployment to Vercel..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI is not installed. Please install it first:"
    echo "   npm install -g vercel"
    exit 1
fi

# Check if user is logged in to Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 Please log in to Vercel first:"
    echo "   vercel login"
    exit 1
fi

echo "✅ Vercel CLI is ready"

# Check if we're in the right directory
if [ ! -f "vercel.json" ]; then
    echo "❌ vercel.json not found. Please run this script from the project root directory."
    exit 1
fi

if [ ! -f "api/index.py" ]; then
    echo "❌ api/index.py not found. Please ensure the API handler is created."
    exit 1
fi

echo "✅ Project structure looks good"

# Deploy to Vercel
echo "🚀 Deploying to Vercel..."
vercel --prod

echo "✅ Deployment complete!"
echo ""
echo "📋 Next steps:"
echo "1. Set up environment variables in Vercel dashboard:"
echo "   - SECRET_KEY (generate with: python -c \"import secrets; print(secrets.token_hex(32))\")"
echo "   - FLASK_ENV=production"
echo "   - Any API keys your app needs"
echo ""
echo "2. Test your deployment:"
echo "   - Visit your Vercel URL"
echo "   - Test all functionality"
echo "   - Check API endpoints"
echo ""
echo "3. Monitor your deployment:"
echo "   - Check Vercel dashboard for logs"
echo "   - Monitor function performance"
echo ""
echo "🎉 Your JobAssist app should now be live on Vercel!"
