# ============================================================
# Test N8N Webhook - Task Sync Hub
# Purpose: Send a test request to the N8N webhook
# ============================================================

Write-Host "=================================="
Write-Host "Testing N8N Webhook"
Write-Host "=================================="
Write-Host ""

$webhookUrl = "https://chilukoti.app.n8n.cloud/webhook-test/task-sync"

$testData = @{
    id = "123e4567-e89b-12d3-a456-426614174000"
    title = "Test Task from PowerShell"
    description = "Testing the N8N webhook integration"
    status = "To Do"
    priority = "High"
    platform_source = "web"
    loop_token = "abc-123-def-456"
} | ConvertTo-Json

Write-Host "Sending test request to:"
Write-Host $webhookUrl
Write-Host ""
Write-Host "Test data:"
Write-Host $testData
Write-Host ""

try {
    $response = Invoke-RestMethod -Uri $webhookUrl -Method Post -Body $testData -ContentType "application/json"
    
    Write-Host "=================================="
    Write-Host "SUCCESS! Webhook received the data"
    Write-Host "=================================="
    Write-Host ""
    Write-Host "Response:"
    Write-Host ($response | ConvertTo-Json -Depth 10)
    Write-Host ""
    Write-Host "Now check your N8N workflow - it should show the execution!"
    
} catch {
    Write-Host "=================================="
    Write-Host "ERROR: Failed to send request"
    Write-Host "=================================="
    Write-Host ""
    Write-Host "Error details:"
    Write-Host $_.Exception.Message
    Write-Host ""
    Write-Host "Troubleshooting:"
    Write-Host "1. Make sure the webhook is 'listening' in N8N"
    Write-Host "2. Check if the URL is correct"
    Write-Host "3. Make sure your N8N workflow is saved"
}

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
