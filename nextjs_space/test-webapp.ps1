try {
    $r = Invoke-WebRequest -Uri 'http://localhost:3002/api/ollama/status' -UseBasicParsing -TimeoutSec 10
    Write-Output "STATUS CODE: $($r.StatusCode)"
    Write-Output $r.Content
} catch {
    Write-Output "FAILED: $($_.Exception.Message)"
}

Write-Output "---"

try {
    $r = Invoke-WebRequest -Uri 'http://localhost:3002/api/ollama/models' -UseBasicParsing -TimeoutSec 10
    Write-Output "MODELS STATUS CODE: $($r.StatusCode)"
    Write-Output $r.Content
} catch {
    Write-Output "MODELS FAILED: $($_.Exception.Message)"
}
