# POS System - Offline Capable

Sistem Point of Sale yang dapat berjalan sepenuhnya secara offline menggunakan localStorage browser.

## Fitur Offline

### 💾 Penyimpanan Data Lokal
- **Products**: Semua data produk disimpan di localStorage
- **Cart**: Keranjang belanja tersimpan otomatis
- **Transactions**: Riwayat transaksi lengkap
- **Auto-backup**: Backup otomatis setiap 5 menit

### 📊 Indikator Status
- **Offline Indicator**: Menampilkan status koneksi internet
- **Storage Indicator**: Menampilkan penggunaan storage browser
  - 🟢 Hijau: < 50% (Aman)
  - 🟠 Kuning: 50-80% (Peringatan)
  - 🔴 Merah: > 80% (Hampir penuh)

### 🔄 Export & Import Data

#### Export Data
1. Klik tombol **Export** di header
2. File JSON akan diunduh dengan nama `pos-data-YYYY-MM-DD.json`
3. File berisi:
   - Semua produk
   - Riwayat transaksi
   - Timestamp export

#### Import Data
1. Klik tombol **Import** di header
2. Pilih file JSON yang valid
3. Data akan di-restore ke sistem

#### Reset Data
1. Klik tombol **Reset** di header
2. Konfirmasi reset
3. Data akan kembali ke default (mock data)

## Storage Limits

Browser localStorage memiliki limit sekitar **5-10MB** tergantung browser:
- Chrome/Edge: 10MB
- Firefox: 10MB
- Safari: 5MB

### Tips Manajemen Storage
- Export data lama secara berkala
- Hapus transaksi lama yang tidak diperlukan
- Pantau Storage Indicator
- Jika mendekati limit, lakukan cleanup

## Data Structure

### Products
```json
{
  "id": "string",
  "name": "string",
  "price": number,
  "costPrice": number,
  "stock": number,
  "category": "string",
  "image": "string (optional)"
}
```

### Transactions
```json
{
  "id": "string",
  "items": CartItem[],
  "subtotal": number,
  "profit": number,
  "profitMargin": number,
  "cashReceived": number,
  "change": number,
  "timestamp": "ISO Date String",
  "receiptNumbers": string[]
}
```

## Cara Kerja

### 1. Initial Load
- Saat pertama kali dibuka, sistem load mock data ke localStorage
- Jika sudah ada data, gunakan data yang tersimpan

### 2. Auto-save
- Setiap perubahan data langsung disimpan ke localStorage
- Menggunakan custom hook `useLocalStorage`

### 3. Auto-backup
- Setiap 5 menit, sistem membuat backup lengkap
- Backup disimpan terpisah dengan key `pos_backup`

### 4. Transaction Flow
```
Add Product → Cart (saved) → Payment → Update Stock (saved) → Transaction History (saved)
```

## Troubleshooting

### Data Hilang?
1. Check localStorage di DevTools
2. Restore dari export terakhir
3. Atau reset ke default data

### Storage Penuh?
1. Export data penting
2. Reset sistem
3. Import kembali data yang diperlukan

### Offline Mode
- Sistem 100% berfungsi tanpa internet
- Semua fitur tetap available
- Data tetap aman di browser

## Browser Compatibility

✅ Chrome/Edge (Recommended)
✅ Firefox
✅ Safari
⚠️ Private/Incognito mode: Data akan hilang setelah tab ditutup

## Security Notes

⚠️ **Penting:**
- Data disimpan di browser lokal
- Tidak ada enkripsi
- Jangan simpan data sensitif
- Backup data penting secara berkala
- localStorage dapat dibersihkan oleh user

## Best Practices

1. **Regular Exports**: Export data minimal 1x seminggu
2. **Monitor Storage**: Perhatikan Storage Indicator
3. **Clean Old Data**: Hapus transaksi lama secara berkala
4. **Test Imports**: Test import setelah export untuk memastikan data valid
5. **Multiple Backups**: Simpan beberapa versi backup

## Future Improvements

- [ ] Cloud sync capability
- [ ] Automatic cleanup old transactions
- [ ] Compression untuk data besar
- [ ] IndexedDB untuk storage lebih besar
- [ ] PWA untuk install ke device
- [ ] Background sync saat online
