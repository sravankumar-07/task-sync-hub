# ============================================================
# Create Task Sync Hub Database
# Run this script to create the database and tables
# ============================================================

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Task Sync Hub - Database Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Prompt for PostgreSQL password
$password = Read-Host "Enter your PostgreSQL password for user 'postgres'" -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
$plainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

# Set environment variable for password
$env:PGPASSWORD = $plainPassword

Write-Host "Connecting to PostgreSQL..." -ForegroundColor Yellow

# Find psql.exe
$psqlPaths = @(
    "C:\Program Files\PostgreSQL\18\bin\psql.exe",
    "C:\Program Files\PostgreSQL\17\bin\psql.exe",
    "C:\Program Files\PostgreSQL\16\bin\psql.exe",
    "C:\Program Files\PostgreSQL\15\bin\psql.exe",
    "C:\Program Files\PostgreSQL\14\bin\psql.exe"
)

$psql = $null
foreach ($path in $psqlPaths) {
    if (Test-Path $path) {
        $psql = $path
        Write-Host "Found PostgreSQL at: $path" -ForegroundColor Green
        break
    }
}

if (-not $psql) {
    Write-Host "ERROR: Could not find psql.exe" -ForegroundColor Red
    Write-Host "Please install PostgreSQL or add it to your PATH" -ForegroundColor Red
    exit 1
}

# Create database
Write-Host ""
Write-Host "Creating database 'task_sync_hub'..." -ForegroundColor Yellow

$createDbCommand = "CREATE DATABASE task_sync_hub;"
$result = & $psql -U postgres -c $createDbCommand 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Database created successfully!" -ForegroundColor Green
} else {
    if ($result -like "*already exists*") {
        Write-Host "✓ Database already exists" -ForegroundColor Yellow
    } else {
        Write-Host "ERROR creating database:" -ForegroundColor Red
        Write-Host $result -ForegroundColor Red
        exit 1
    }
}

# Run setup script
Write-Host ""
Write-Host "Creating tables..." -ForegroundColor Yellow

$setupScript = Join-Path $PSScriptRoot "setup.sql"
$result = & $psql -U postgres -d task_sync_hub -f $setupScript 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Tables created successfully!" -ForegroundColor Green
} else {
    Write-Host "ERROR creating tables:" -ForegroundColor Red
    Write-Host $result -ForegroundColor Red
    exit 1
}

# Verify tables
Write-Host ""
Write-Host "Verifying tables..." -ForegroundColor Yellow

$verifyCommand = "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;"
$tables = & $psql -U postgres -d task_sync_hub -c $verifyCommand -t 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Tables verified:" -ForegroundColor Green
    $tables | ForEach-Object {
        $tableName = $_.Trim()
        if ($tableName) {
            Write-Host "  - $tableName" -ForegroundColor Cyan
        }
    }
} else {
    Write-Host "ERROR verifying tables:" -ForegroundColor Red
    Write-Host $tables -ForegroundColor Red
}

# Clear password from environment
$env:PGPASSWORD = ""

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Database Setup Complete!" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Connection Details:" -ForegroundColor Yellow
Write-Host "  Host: localhost" -ForegroundColor Cyan
Write-Host "  Port: 5432" -ForegroundColor Cyan
Write-Host "  Database: task_sync_hub" -ForegroundColor Cyan
Write-Host "  User: postgres" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Update backend/.env with database credentials" -ForegroundColor Cyan
Write-Host "  2. Configure N8N with database connection" -ForegroundColor Cyan
Write-Host "  3. Create N8N workflows" -ForegroundColor Cyan
Write-Host ""
