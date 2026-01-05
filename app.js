const express = require('express');
const mysql = require ('mysql2');
const app = express();

app.use(express.urlencoded({ extended: true }));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'toko_db'
});

db.connect((err) => {
    if (err) throw err;
    console.log('✅ Database Terhubung: 10 Produk Siap.');
});

app.get('/', (req, res) => {
    const sqlQuery = `
        SELECT p.id, p.name, p.price, s.quantity 
        FROM products p 
        LEFT JOIN stocks s ON p.id = s.product_id
    `;

    db.query(sqlQuery, (err, products) => {
        // Kita join dengan products di riwayat agar bisa ambil harga untuk struk
        const sqlHistory = `
            SELECT pur.*, prod.price 
            FROM purchases pur 
            JOIN products prod ON pur.product_id = prod.id 
            ORDER BY pur.created_at DESC
        `;
        
        db.query(sqlHistory, (err, purchases) => {
            res.send(`
            <!DOCTYPE html>
            <html lang="id">
            <head>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
                <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
                <title>Admin Toko </title>
                <style>
                    body { background: #f0f2f5; padding: 30px; }
                    .card { border-radius: 15px; border: none; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
                </style>
            </head>
            <body>
                <div class="container">
                    <h2 class="mb-4 text-primary fw-bold"><i class="fas fa-store me-2"></i>Sistem Toko & Kasir</h2>
                    
                    <div class="row g-4">
                        <div class="col-md-4">
                            <div class="card p-4">
                                <h5 class="text-primary mb-3">🛒 Input Transaksi</h5>
                                <form action="/beli" method="POST">
                                    <label class="small fw-bold mb-1">Pilih Produk</label>
                                    <select name="productId" class="form-select mb-3" required>
                                        <option value="">-- Pilih --</option>
                                        ${products.map(p => `<option value="${p.id}">${p.name} (Rp ${p.price})</option>`).join('')}
                                    </select>
                                    <input type="number" name="qty" class="form-control mb-3" placeholder="Jumlah" min="1" required>
                                    <button class="btn btn-primary w-100 fw-bold">PROSES PEMBELIAN</button>
                                </form>
                            </div>
                        </div>

                        <div class="col-md-8">
                            <div class="card p-4 mb-4">
                                <h5 class="text-success mb-3"><i class="fas fa-boxes me-2"></i>Stok 10 Produk</h5>
                                <table class="table table-hover">
                                    <thead class="table-primary">
                                        <tr><th>Nama</th><th>Harga</th><th>Stok</th></tr>
                                    </thead>
                                    <tbody>
                                        ${products.map(p => `
                                            <tr>
                                                <td><b>${p.name}</b></td>
                                                <td>Rp ${p.price.toLocaleString()}</td>
                                                <td><span class="badge ${p.quantity < 10 ? 'bg-danger':'bg-success'}">${p.quantity || 0}</span></td>
                                            </tr>`).join('')}
                                    </tbody>
                                </table>
                            </div>

                            <div class="card p-4">
                                <h5 class="text-secondary mb-3"><i class="fas fa-history me-2"></i>Riwayat Transaksi</h5>
                                <table class="table align-middle">
                                    <thead class="table-dark">
                                        <tr><th>Item</th><th>Qty</th><th>Total</th><th>Aksi</th></tr>
                                    </thead>
                                    <tbody>
                                        ${purchases.map(t => `
                                            <tr>
                                                <td><b>${t.item_name}</b></td>
                                                <td>${t.quantity}</td>
                                                <td>Rp ${(t.price * t.quantity).toLocaleString()}</td>
                                                <td>
                                                    ${t.status === 'SUCCESS' ? `
                                                        <button onclick="cetakStruk('${t.item_name}', ${t.quantity}, ${t.price})" class="btn btn-sm btn-success">
                                                            <i class="fas fa-print"></i> Struk
                                                        </button>
                                                        <a href="/cancel/${t.id}/${t.product_id}/${t.quantity}" class="btn btn-sm btn-outline-danger">Batal</a>
                                                    ` : '<span class="text-muted">Dibatalkan</span>'}
                                                </td>
                                            </tr>`).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <script>
                function cetakStruk(nama, qty, harga) {
                    const total = qty * harga;
                    const printWindow = window.open('', '_blank', 'width=300,height=600');
                    printWindow.document.write(\`
                        <html>
                        <head><style>
                            body { font-family: 'Courier New', monospace; width: 220px; padding: 10px; font-size: 12px; }
                            .center { text-align: center; }
                            .line { border-top: 1px dashed black; margin: 8px 0; }
                            .bold { font-weight: bold; }
                        </style></head>
                        <body>
                            <div class="center bold">STRUK PEMBELIAN<br>TOKO SAYA</div>
                            <div class="line"></div>
                            <div>Tgl: \${new Date().toLocaleString()}</div>
                            <div class="line"></div>
                            <div style="display:flex; justify-content:space-between">
                                <span>\${nama}</span>
                                <span>\${qty} x \${harga.toLocaleString()}</span>
                            </div>
                            <div class="line"></div>
                            <div style="display:flex; justify-content:space-between" class="bold">
                                <span>TOTAL</span>
                                <span>Rp \${total.toLocaleString()}</span>
                            </div>
                            <div class="line"></div>
                            <div class="center">TERIMA KASIH</div>
                        </body>
                        </html>
                    \`);
                    printWindow.document.close();
                    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
                }
                </script>
            </body>
            </html>`);
        });
    });
});

app.post('/beli', (req, res) => {
    const { productId, qty } = req.body;
    db.query("SELECT p.name, s.quantity FROM products p JOIN stocks s ON p.id = s.product_id WHERE p.id = ?", [productId], (err, results) => {
        const p = results[0];
        if (p && p.quantity >= qty) {
            db.query("UPDATE stocks SET quantity = quantity - ? WHERE product_id = ?", [qty, productId], () => {
                db.query("INSERT INTO purchases (product_id, item_name, quantity, status) VALUES (?, ?, ?, 'SUCCESS')", [productId, p.name, qty], () => {
                    res.redirect('/');
                });
            });
        } else { res.send("<script>alert('Stok Habis!'); window.location='/';</script>"); }
    });
});

app.get('/cancel/:idTrx/:idProd/:qty', (req, res) => {
    const { idTrx, idProd, qty } = req.params;
    db.query("UPDATE stocks SET quantity = quantity + ? WHERE product_id = ?", [qty, idProd], () => {
        db.query("UPDATE purchases SET status = 'CANCELLED' WHERE id = ?", [idTrx], () => {
            res.redirect('/');
        });
    });
});

app.listen(3000, () => console.log('🚀 Dashboard Aktif di http://localhost:3000'));