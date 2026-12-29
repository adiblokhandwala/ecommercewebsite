# Sets up and starts the whole project. Safe to run again: finished steps are skipped.
# Run from the project folder:  powershell -ExecutionPolicy Bypass -File scripts\setup.ps1
# Everything it prints is also saved in setup.log (not committed to git).

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
Start-Transcript -Path (Join-Path $root 'setup.log') -Force | Out-Null

function Step($text) { Write-Host "`n== $text" -ForegroundColor Cyan }
function Ok($text)   { Write-Host "   $text" -ForegroundColor Green }
function Stop-Setup($text) {
    Write-Host "`nSTOPPED: $text" -ForegroundColor Red
    if ($script:started) {
        Write-Host "`n--- Details for finding the problem ---"
        Run docker compose ps -a
        Run docker compose logs --tail 15 --no-color
    }
    Stop-Transcript | Out-Null
    exit 1
}

# Runs a command and prints its output line by line, so that it also ends up in setup.log
function Run {
    $command, $rest = $args
    & $command @rest 2>&1 | ForEach-Object { Write-Host "   $_" }
}
function Ask($text) { return (Read-Host "   $text (y/n)") -eq 'y' }

# Runs a small piece of JavaScript inside a MongoDB container and returns the last line it prints
function Mongo($container, $port, $js) {
    $out = docker exec $container mongosh --port $port --quiet --eval $js 2>$null
    if ($out) { return "$(@($out)[-1])".Trim() }
    return ''
}

# Tries something every 2 seconds until it works
function Wait-For($what, $seconds, $test) {
    for ($i = 0; $i -lt $seconds; $i += 2) {
        if (& $test) { Ok "$what is ready"; return }
        Start-Sleep -Seconds 2
    }
    Stop-Setup "$what did not become ready in $seconds seconds. See the details below."
}


Step '1/8 Checking Docker and disk space'
docker info 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) { Stop-Setup 'Docker is not running. Start Docker Desktop, wait until it says running, then run this again.' }
Ok 'Docker is running'
$freeGB = [math]::Round((New-Object System.IO.DriveInfo ([IO.Path]::GetPathRoot($env:SystemRoot))).AvailableFreeSpace / 1GB, 1)
if ($freeGB -lt 8) {
    Write-Host "   Only $freeGB GB free on the Windows drive. The images and 9 databases need several GB." -ForegroundColor Yellow
    if (-not (Ask 'Continue anyway?')) { Stop-Setup 'Free up some space first.' }
}


Step '2/8 Settings for each service'
$envFile = Join-Path $root 'backend\.env'
if (-not (Test-Path $envFile)) { Stop-Setup 'backend\.env is missing.' }
$envText = [IO.File]::ReadAllText($envFile)
if ($envText -match '(?m)^\s*JWT_SECRET\s*=\s*\S') {
    Ok 'Login secret is already in backend\.env'
} else {
    $bytes = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $secret = ($bytes | ForEach-Object { $_.ToString('x2') }) -join ''
    $newline = ''
    if ($envText.Length -gt 0 -and -not $envText.EndsWith("`n")) { $newline = "`r`n" }
    [IO.File]::AppendAllText($envFile, "${newline}JWT_SECRET=$secret`r`n")
    Ok 'Random login secret added to backend\.env'
}

# backend\.env stays the one file you edit. From it, every service gets its own .env with ONLY what it needs,
# so for example a bug in cart-service can never leak the Stripe key.
$settings = @{
    MONGO_URI = ''; REDIS_URL = ''
    AUTH_SERVICE_URL    = 'http://auth-service:3001'
    USER_SERVICE_URL    = 'http://user-service:3001'
    PRODUCT_SERVICE_URL = 'http://product-service:3001'
    CART_SERVICE_URL    = 'http://cart-service:3001'
}
foreach ($line in [IO.File]::ReadAllLines($envFile)) {
    if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$') {
        $key = $Matches[1]; $value = $Matches[2]
        if ($value -match '^"(.*)"$' -or $value -match "^'(.*)'$") { $value = $Matches[1] }
        $settings[$key] = $value
    }
}
$needs = [ordered]@{
    'auth-service'    = 'MONGO_URI', 'JWT_SECRET', 'GMAIL_USER', 'GMAIL_APP_PASSWORD', 'USER_SERVICE_URL'
    'user-service'    = @('MONGO_URI')
    'product-service' = 'MONGO_URI', 'REDIS_URL'
    'cart-service'    = @('MONGO_URI')
    'order-service'   = 'MONGO_URI', 'STRIPE_SECRET_KEY', 'USER_SERVICE_URL', 'PRODUCT_SERVICE_URL', 'CART_SERVICE_URL'
}
foreach ($service in $needs.Keys) {
    $lines = foreach ($key in $needs[$service]) {
        if (-not $settings[$key]) { Stop-Setup "$key is missing in backend\.env (needed by $service)." }
        "$key='$($settings[$key])'"
    }
    [IO.File]::WriteAllText((Join-Path $root "services/$service/.env"), (($lines -join "`n") + "`n"))
}
Ok 'Each service has its own .env'


Step '3/8 Saving the code change in git'
git add services nginx.conf docker-compose.yml scripts/setup.ps1 backend/server.js frontend/Dockerfile frontend/.dockerignore
git diff --cached --quiet
if ($LASTEXITCODE -eq 1) {
    git commit -q -m 'Split backend into microservices behind an nginx gateway'
    if ($LASTEXITCODE -eq 0) { Ok 'Committed' } else { Write-Host '   Could not commit. Continuing.' -ForegroundColor Yellow }
} else { Ok 'Nothing new to commit' }


Step '4/8 Checking that no other copy of the project is using the same container names'
$here = (docker compose config --format json) -join "`n" | ConvertFrom-Json
if (-not $here.name) { Stop-Setup 'Could not read docker-compose.yml.' }
$others = @()
foreach ($name in 'cfg1','cfg2','cfg3','shard1a','shard1b','shard1c','shard2a','shard2b','shard2c','mongos','redis') {
    $labels = docker inspect --format '{{json .Config.Labels}}' $name 2>$null
    if ($LASTEXITCODE -ne 0) { continue }
    $project = ($labels | ConvertFrom-Json).'com.docker.compose.project'
    if (-not $project) { Stop-Setup "A container named '$name' already exists and does not belong to a compose project. Rename or remove it first." }
    if ($project -ne $here.name -and $others -notcontains $project) { $others += $project }
}
foreach ($project in $others) {
    Write-Host "   '$project' uses the same container names, so both cannot exist at once."
    if (-not (Ask 'Remove its containers? Its database is kept (volumes are not deleted)')) { Stop-Setup 'The other copy is still there.' }
    Run docker compose -p $project down
    if ($LASTEXITCODE -ne 0) { Stop-Setup "Could not stop '$project'." }
}
Ok 'Names are free'


Step '5/8 Starting MongoDB (3 config servers, 2 shards x 3 copies, 1 router) and Redis'
$script:started = $true
Run docker compose up -d cfg1 cfg2 cfg3 shard1a shard1b shard1c shard2a shard2b shard2c mongos redis
if ($LASTEXITCODE -ne 0) { Stop-Setup 'Docker could not start the databases. The reason is printed above.' }


Step '6/8 Joining them into a sharded cluster'
# A replica set = 3 copies of the same data. "initiate" introduces the 3 to each other, and they elect a primary.
$sets = @(
    @{ name = 'Config servers'; members = @('cfg1','cfg2','cfg3');          run = 'cfg2';    port = 27019; file = 'init-config.js' },
    @{ name = 'Shard 1';        members = @('shard1a','shard1b','shard1c'); run = 'shard1a'; port = 27018; file = 'init-shard1.js' },
    @{ name = 'Shard 2';        members = @('shard2a','shard2b','shard2c'); run = 'shard2a'; port = 27018; file = 'init-shard2.js' }
)
foreach ($set in $sets) {
    foreach ($member in $set.members) {
        Wait-For $member 90 { (Mongo $member $set.port 'db.adminCommand({ping:1}).ok') -eq '1' }
    }
    if ((Mongo $set.run $set.port 'try { rs.status().ok } catch (e) { 0 }') -ne '1') {
        Run docker exec $set.run mongosh --port $set.port --quiet "/scripts/$($set.file)"
    }
    Wait-For "$($set.name) primary" 90 { (Mongo $set.run $set.port 'try { rs.status().members.filter(m => m.state === 1).length } catch (e) { 0 }') -eq '1' }
}
# mongos is the router: the app talks to it, and it sends each query to the right shard
Wait-For 'Router (mongos)' 120 { (Mongo 'mongos' 27017 'db.adminCommand({ping:1}).ok') -eq '1' }

$isSharded = "db.getSiblingDB('config').collections.countDocuments({ _id: { `$in: ['prod_test.carts','prod_test.orders'] } })"
if ((Mongo 'mongos' 27017 $isSharded) -ne '2') {
    Run docker exec mongos mongosh --port 27017 --quiet /scripts/init-router.js
}
if ((Mongo 'mongos' 27017 $isSharded) -ne '2') { Stop-Setup 'carts and orders could not be sharded. The reason is printed above.' }
Ok 'carts and orders are split across the 2 shards by userid'


Step '7/8 Restoring your products, users, carts and orders'
$count = "db.getSiblingDB('prod_test').products.countDocuments({})"
if ([int]('0' + (Mongo 'mongos' 27017 $count)) -gt 0) {
    Ok 'Products are already there, skipping'
} else {
    Run docker cp db-backup/prod_test.archive.gz mongos:/tmp/prod_test.archive.gz
    Run docker exec mongos mongorestore --port 27017 --gzip --archive=/tmp/prod_test.archive.gz --nsInclude 'prod_test.*'
    $restored = Mongo 'mongos' 27017 $count
    if ([int]('0' + $restored) -eq 0) { Stop-Setup 'The backup was not restored. The reason is printed above.' }
    Ok "$restored products restored"
}


Step '8/8 Building and starting the website (the first time takes several minutes)'
# One image at a time, so the PC is not overloaded. Each gets 3 tries, because downloads can fail on a weak connection.
# Finished images are kept, so running this script again continues where it stopped.
foreach ($image in 'auth-service', 'user-service', 'product-service', 'cart-service', 'order-service', 'frontend') {
    for ($try = 1; $try -le 3; $try++) {
        Write-Host "   Building $image (try $try of 3)"
        Run docker compose build $image
        if ($LASTEXITCODE -eq 0) { break }
        if ($try -eq 3) { Stop-Setup "$image could not be built. The reason is printed above." }
        Start-Sleep -Seconds 5
    }
    Ok "$image is built"
}
# --remove-orphans removes the old single "backend" container, if there is one
Run docker compose up -d --remove-orphans auth-service user-service product-service cart-service order-service nginx frontend
if ($LASTEXITCODE -ne 0) { Stop-Setup 'The website could not be started. The reason is printed above.' }

function Test-Url($url) {
    try { return (Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 60).StatusCode -eq 200 } catch { return $false }
}
Run docker compose restart nginx   # so it reads the current nginx.conf
foreach ($service in 'auth', 'user', 'product', 'cart', 'order') {
    Wait-For "$service-service" 120 { Test-Url "http://localhost:3001/health/$service" }
}
Wait-For 'Website' 180 { Test-Url 'http://localhost:3000/' }

Write-Host "`nALL DONE. Open http://localhost:3000" -ForegroundColor Green
Stop-Transcript | Out-Null
