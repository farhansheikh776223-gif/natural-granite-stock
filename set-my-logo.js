/**
 * ONE-TIME PERMANENT LOGO CONVERTER (Run with: node set-my-logo.js)
 * Place your logo.ico or icon.ico in this folder, then run: node set-my-logo.js
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const dir = __dirname;
const icoFile = ["logo.ico", "icon.ico"].find((f) => fs.existsSync(path.join(dir, f)));
if (!icoFile) {
  console.error('Please copy your "logo.ico" or "icon.ico" into this folder first:', dir);
  process.exit(1);
}

const iconsDir = path.join(dir, "www", "icons");
fs.mkdirSync(iconsDir, { recursive: true });
const icoFull = path.join(dir, icoFile).replace(/'/g, "''");
const outDirEsc = iconsDir.replace(/'/g, "''");

const psCmd = `
Add-Type -AssemblyName System.Drawing;
$ico = New-Object System.Drawing.Icon('${icoFull}', 256, 256);
$src = $ico.ToBitmap();
foreach ($item in @(@{s=512;f='icon-512.png'}, @{s=192;f='icon-192.png'}, @{s=180;f='apple-touch-icon.png'})) {
  $bmp = New-Object System.Drawing.Bitmap($item.s, $item.s);
  $g = [System.Drawing.Graphics]::FromImage($bmp);
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic;
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality;
  $g.Clear([System.Drawing.Color]::White);
  $g.DrawImage($src, 0, 0, $item.s, $item.s);
  $bmp.Save((Join-Path '${outDirEsc}' $item.f), [System.Drawing.Imaging.ImageFormat]::Png);
  $g.Dispose(); $bmp.Dispose();
}
$src.Dispose(); $ico.Dispose();
`;

execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", psCmd], {
  stdio: "inherit",
});
console.log("\n[SUCCESS] Your permanent logo from " + icoFile + " is now installed in www/icons/ !");
