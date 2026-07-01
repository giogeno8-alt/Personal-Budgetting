Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   SaaS Personal Budgeting MVP Setup Script             " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# Check if npm is available
$npmCheck = Get-Command npm -ErrorAction SilentlyContinue

if ($npmCheck -eq $null) {
    Write-Host "[!] Node.js dan npm tidak terdeteksi di system PATH Anda." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Untuk menjalankan proyek ini, Anda perlu menginstal Node.js."
    Write-Host "Langkah-langkah:"
    Write-Host "1. Unduh dan instal Node.js versi LTS dari: https://nodejs.org/"
    Write-Host "2. Setelah instalasi selesai, buka terminal baru (PowerShell / Command Prompt) di folder ini."
    Write-Host "3. Jalankan perintah berikut untuk menginstal dependensi:"
    Write-Host "   npm install"
    Write-Host "4. Jalankan server pengembangan lokal dengan:"
    Write-Host "   npm run dev"
    Write-Host ""
    Write-Host "Struktur folder dan berkas kode telah siap dibuat di direktori Anda!" -ForegroundColor Green
} else {
    Write-Host "[+] Node.js/npm terdeteksi!" -ForegroundColor Green
    Write-Host "Menginstal dependensi proyek..." -ForegroundColor Cyan
    Write-Host ""
    
    # Run npm install
    npm install
    
    Write-Host ""
    Write-Host "[+] Dependensi berhasil diinstal!" -ForegroundColor Green
    Write-Host "Untuk memulai server pengembangan lokal, jalankan:" -ForegroundColor Green
    Write-Host "   npm run dev" -ForegroundColor Yellow
    Write-Host ""
}
