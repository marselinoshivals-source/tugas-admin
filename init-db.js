const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./toko.db');

db.serialize(() => {
    // Buat Tabel Produk
    db.run(`CREATE TABLE IF NOT EXISTS produk (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nama TEXT,
        harga REAL,
        stok INTEGER
    )`);

    // Buat Tabel Pembelian
    db.run(`CREATE TABLE IF NOT EXISTS pembelian (
        id_trx TEXT PRIMARY KEY,
        produk_id INTEGER,
        nama_item TEXT,
        jumlah INTEGER,
        status TEXT,
        waktu DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Masukkan 10 Produk Awal (SQL Insert)
    const stmt = db.prepare("INSERT INTO produk (nama, harga, stok) VALUES (?, ?, ?)");
    const produkAwal = [
        ['Laptop Pro', 15000000, 5], ['Mouse Gaming', 350000, 20], 
        ['Keyboard Mech', 850000, 15], ['Monitor 24"', 2100000, 8],
        ['Headset BT', 500000, 12], ['Webcam HD', 450000, 10],
        ['SSD 512GB', 900000, 25], ['RAM 16GB', 1200000, 18],
        ['Cooling Pad', 150000, 30], ['USB Hub', 100000, 40]
    ];

    produkAwal.forEach(p => stmt.run(p));
    stmt.finalize();

    console.log("✅ Database SQL (toko.db) berhasil dibuat dengan 10 produk!");
});
db.close();