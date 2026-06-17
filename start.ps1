Write-Host "========================================" -ForegroundColor Green
Write-Host "   Nur Al-Quran - Islamic Platform" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Start server
Write-Host "Starting server..." -ForegroundColor Cyan
$serverJob = Start-Job -ScriptBlock {
    Set-Location "C:\Users\ADMIN\Desktop\OOPS\Quran web\server"
    $env:NODE_ENV="development"
    node src/server.js
}

Start-Sleep -Seconds 8

Write-Host "✓ Server running on http://localhost:5000" -ForegroundColor Green
Write-Host "✓ Client at http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "Admin Login:" -ForegroundColor Yellow
Write-Host "  Email:    admin@nuralquran.com" -ForegroundColor Yellow
Write-Host "  Password: Admin12345" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press any key to stop the server..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

Stop-Job $serverJob
Remove-Job $serverJob
Write-Host "Server stopped." -ForegroundColor Red
