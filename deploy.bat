@echo off
REM JobAssist Vercel Deployment Script for Windows
REM This script helps deploy the JobAssist application to Vercel

echo 🚀 Starting JobAssist deployment to Vercel...

REM Check if Vercel CLI is installed
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Vercel CLI is not installed. Please install it first:
    echo    npm install -g vercel
    pause
    exit /b 1
)

REM Check if user is logged in to Vercel
vercel whoami >nul 2>&1
if %errorlevel% neq 0 (
    echo 🔐 Please log in to Vercel first:
    echo    vercel login
    pause
    exit /b 1
)

echo ✅ Vercel CLI is ready

REM Check if we're in the right directory
if not exist "vercel.json" (
    echo ❌ vercel.json not found. Please run this script from the project root directory.
    pause
    exit /b 1
)

if not exist "api\index.py" (
    echo ❌ api\index.py not found. Please ensure the API handler is created.
    pause
    exit /b 1
)

echo ✅ Project structure looks good

REM Deploy to Vercel
echo 🚀 Deploying to Vercel...
vercel --prod

echo ✅ Deployment complete!
echo.
echo 📋 Next steps:
echo 1. Set up environment variables in Vercel dashboard:
echo    - SECRET_KEY (generate with: python -c "import secrets; print(secrets.token_hex(32))")
echo    - FLASK_ENV=production
echo    - Any API keys your app needs
echo.
echo 2. Test your deployment:
echo    - Visit your Vercel URL
echo    - Test all functionality
echo    - Check API endpoints
echo.
echo 3. Monitor your deployment:
echo    - Check Vercel dashboard for logs
echo    - Monitor function performance
echo.
echo 🎉 Your JobAssist app should now be live on Vercel!
pause
