@echo off
echo ========================================
echo Building Docker Images for DR Detection
echo ========================================
echo.

echo Step 1: Cleaning Docker cache...
docker system prune -a -f

echo.
echo Step 2: Building backend image...
docker build -f Dockerfile.backend -t dr-backend ..

if %errorlevel% neq 0 (
    echo Backend build failed!
    exit /b %errorlevel%
)

echo.
echo Step 3: Building frontend image...
docker build -f Dockerfile.frontend -t dr-frontend ..

if %errorlevel% neq 0 (
    echo Frontend build failed!
    exit /b %errorlevel%
)

echo.
echo ========================================
echo Build completed successfully!
echo ========================================
echo.
echo To run: docker-compose up
pause