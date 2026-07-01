#!/bin/bash
echo "=========================================================="
echo "   SaaS Personal Budgeting MVP Setup Script             "
echo "=========================================================="
echo ""

if ! command -v npm &> /dev/null
then
    echo "[!] Node.js dan npm tidak terdeteksi di system PATH Anda."
    echo ""
    echo "Untuk menjalankan proyek ini, Anda perlu menginstal Node.js."
    echo "Langkah-langkah:"
    echo "1. Unduh dan instal Node.js versi LTS dari: https://nodejs.org/"
    echo "2. Setelah instalasi selesai, buka terminal baru di folder ini."
    echo "3. Jalankan perintah berikut untuk menginstal dependensi:"
    echo "   npm install"
    echo "4. Jalankan server pengembangan lokal dengan:"
    echo "   npm run dev"
    echo ""
    echo "Struktur folder dan berkas kode telah siap dibuat di direktori Anda!"
else
    echo "[+] Node.js/npm terdeteksi!"
    echo "Menginstal dependensi proyek..."
    echo ""
    npm install
    echo ""
    echo "[+] Dependensi berhasil diinstal!"
    echo "Untuk memulai server pengembangan lokal, jalankan:"
    echo "   npm run dev"
    echo ""
fi
