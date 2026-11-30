Add-Type -AssemblyName System.Drawing

function Crop-Sprite {
  param(
    [string]$Source,
    [string]$Dest,
    [int]$X,
    [int]$Y,
    [int]$W,
    [int]$H
  )
  $img = [System.Drawing.Image]::FromFile((Resolve-Path $Source))
  $rect = New-Object System.Drawing.Rectangle $X, $Y, $W, $H
  $bmp = $img.Clone($rect, $img.PixelFormat)
  $dir = Split-Path $Dest -Parent
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  $bmp.Save((Join-Path (Get-Location) $Dest), [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  $img.Dispose()
  Write-Output "wrote $Dest ($W x $H)"
}

$ui = 'public/sprites/atlas-ui.png'
$world = 'public/sprites/atlas-world.png'
$adv = 'public/sprites/atlas-adventure.png'

# Atlas UI — Reality Investigator branding sheet
Crop-Sprite $ui 'public/sprites/hero-portrait.png' 24 48 220 220
Crop-Sprite $ui 'public/sprites/hero-idle-0.png' 280 40 72 96
Crop-Sprite $ui 'public/sprites/hero-idle-1.png' 360 40 72 96
Crop-Sprite $ui 'public/sprites/hero-idle-2.png' 440 40 72 96
Crop-Sprite $ui 'public/sprites/hero-idle-3.png' 520 40 72 96
Crop-Sprite $ui 'public/sprites/hero-interact-0.png' 280 360 72 96
Crop-Sprite $ui 'public/sprites/item-chip.png' 40 760 48 48
Crop-Sprite $ui 'public/sprites/item-crystal.png' 100 760 48 48
Crop-Sprite $ui 'public/sprites/item-coin.png' 160 760 48 48
Crop-Sprite $ui 'public/sprites/item-key.png' 220 760 48 48
Crop-Sprite $ui 'public/sprites/item-doc.png' 280 760 48 48
Crop-Sprite $ui 'public/sprites/item-folder.png' 340 760 48 48
Crop-Sprite $ui 'public/sprites/item-medkit.png' 400 760 48 48
Crop-Sprite $ui 'public/sprites/item-shield.png' 460 760 48 48
Crop-Sprite $ui 'public/sprites/hud-bar.png' 700 760 360 120
Crop-Sprite $ui 'public/sprites/dialogue.png' 40 900 700 100
Crop-Sprite $ui 'public/sprites/skyline.png' 900 520 560 200
Crop-Sprite $ui 'public/sprites/terminal.png' 900 740 120 120
Crop-Sprite $ui 'public/sprites/icon-examine.png' 560 820 48 48
Crop-Sprite $ui 'public/sprites/icon-inventory.png' 620 820 48 48
Crop-Sprite $ui 'public/sprites/npc-scientist.png' 40 560 64 96
Crop-Sprite $ui 'public/sprites/npc-archivist.png' 280 560 64 96

# World sheet — alternate hero + city props
Crop-Sprite $world 'public/sprites/hero-alt-portrait.png' 20 20 200 160
Crop-Sprite $world 'public/sprites/hero-world-idle-0.png' 40 200 64 80
Crop-Sprite $world 'public/sprites/city-block.png' 40 620 280 200
Crop-Sprite $world 'public/sprites/door.png' 900 700 100 140
Crop-Sprite $world 'public/sprites/canister.png' 700 720 80 100

# Adventure sheet — large portrait + HUD
Crop-Sprite $adv 'public/sprites/hero-adventure-portrait.png' 20 20 240 240
Crop-Sprite $adv 'public/sprites/hud-adventure.png' 900 760 520 200
Crop-Sprite $adv 'public/sprites/vfx-slash.png' 900 40 160 80
