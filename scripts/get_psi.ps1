$res = Invoke-RestMethod -Uri "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://gymledger.online/&strategy=mobile" -TimeoutSec 40
$score = [math]::Round($res.lighthouseResult.categories.performance.score * 100)
$fcp = $res.lighthouseResult.audits.'first-contentful-paint'.displayValue
$lcp = $res.lighthouseResult.audits.'largest-contentful-paint'.displayValue
$cls = $res.lighthouseResult.audits.'cumulative-layout-shift'.displayValue
Write-Host "Mobile Performance Score: $score"
Write-Host "FCP: $fcp"
Write-Host "LCP: $lcp"
Write-Host "CLS: $cls"
