try {
    $r = Invoke-WebRequest -Uri 'http://localhost:11434/api/tags' -UseBasicParsing -TimeoutSec 5
    Write-Output "STATUS: OK"
    Write-Output $r.Content
} catch {
    Write-Output "STATUS: FAILED"
    Write-Output $_.Exception.Message
}
