const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static('public'));

// --- ENDPOINTS ---

// 1. Get all products
app.get('/api/products', (req, res) => {
    db.query("SELECT * FROM products ORDER BY id DESC", (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: rows
        });
    });
});

// 1.1 Add new product
app.post('/api/products', (req, res) => {
    const { name, price, image_url } = req.body;
    if (!name || price === undefined) {
        return res.status(400).json({ error: "Nama dan harga produk wajib diisi" });
    }
    db.query(
        "INSERT INTO products (name, price, image_url) VALUES (?, ?, ?)",
        [name, price, image_url || ''],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({
                message: "Produk berhasil ditambahkan",
                id: result.insertId
            });
        }
    );
});

// 1.2 Update product
app.put('/api/products/:id', (req, res) => {
    const productId = req.params.id;
    const { name, price, image_url } = req.body;
    if (!name || price === undefined) {
        return res.status(400).json({ error: "Nama dan harga produk wajib diisi" });
    }
    db.query(
        "UPDATE products SET name = ?, price = ?, image_url = ? WHERE id = ?",
        [name, price, image_url || '', productId],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: "Produk tidak ditemukan" });
            }
            res.json({ message: "Produk berhasil diperbarui" });
        }
    );
});

// 1.3 Delete product
app.delete('/api/products/:id', (req, res) => {
    const productId = req.params.id;
    db.query(
        "DELETE FROM products WHERE id = ?",
        [productId],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: "Produk tidak ditemukan" });
            }
            res.json({ message: "Produk berhasil dihapus" });
        }
    );
});

// 2. Submit an order
app.post('/api/orders', (req, res) => {
    const { customer_name, phone, address, latitude, longitude, payment_method, items } = req.body;

    if (!customer_name || !latitude || !longitude || !items || items.length === 0) {
        return res.status(400).json({ error: "Data pesanan tidak lengkap (customer_name, latitude, longitude, items required)" });
    }

    // Insert order
    db.query(
        "INSERT INTO orders (customer_name, phone, address, latitude, longitude, payment_method) VALUES (?, ?, ?, ?, ?, ?)",
        [customer_name, phone || '', address || '', latitude, longitude, payment_method || 'COD'],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            
            const orderId = result.insertId;
            
            // Insert order items
            if (items && items.length > 0) {
                const orderItemsData = items.map(item => [orderId, item.product_id, item.quantity]);
                const query = "INSERT INTO order_items (order_id, product_id, quantity) VALUES ?";
                
                db.query(query, [orderItemsData], (err) => {
                    if (err) {
                        return res.status(500).json({ error: err.message });
                    }
                    res.json({
                        message: "Pesanan berhasil dibuat",
                        orderId: orderId
                    });
                });
            }
        }
    );
});

// 2.5 Get order status
app.get('/api/orders/:id/status', (req, res) => {
    const orderId = req.params.id;
    db.query("SELECT status FROM orders WHERE id = ?", [orderId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        if (rows.length === 0) return res.status(404).json({ error: "Pesanan tidak ditemukan" });
        res.json({ status: rows[0].status });
    });
});

// 3. Get all orders for admin
app.get('/api/admin/orders', (req, res) => {
    const query = `
        SELECT o.id as order_id, o.customer_name, o.phone, o.address, o.latitude, o.longitude, o.status, o.payment_method, o.courier_latitude, o.courier_longitude, o.created_at,
               oi.product_id, p.name as product_name, p.price, oi.quantity, p.image_url as product_image
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        JOIN products p ON oi.product_id = p.id
        ORDER BY o.created_at DESC
    `;
    
    db.query(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        // Group items by order
        const orders = {};
        rows.forEach(row => {
            if (!orders[row.order_id]) {
                orders[row.order_id] = {
                    order_id: row.order_id,
                    customer_name: row.customer_name,
                    phone: row.phone,
                    address: row.address,
                    latitude: row.latitude,
                    longitude: row.longitude,
                    status: row.status,
                    payment_method: row.payment_method || 'COD',
                    courier_latitude: row.courier_latitude,
                    courier_longitude: row.courier_longitude,
                    created_at: row.created_at,
                    total_price: 0,
                    items: []
                };
            }
            
            const itemTotal = row.price * row.quantity;
            orders[row.order_id].total_price += itemTotal;
            orders[row.order_id].items.push({
                product_id: row.product_id,
                product_name: row.product_name,
                price: row.price,
                quantity: row.quantity,
                image: row.product_image,
                subtotal: itemTotal
            });
        });
        
        res.json({
            message: "success",
            data: Object.values(orders)
        });
    });
});

// 3.1 Update courier location
app.put('/api/orders/:id/courier', (req, res) => {
    const orderId = req.params.id;
    const { courier_latitude, courier_longitude } = req.body;
    db.query(
        "UPDATE orders SET courier_latitude = ?, courier_longitude = ? WHERE id = ?",
        [courier_latitude, courier_longitude, orderId],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: "Lokasi kurir diperbarui" });
        }
    );
});

// 4. Update order status (Admin)
app.put('/api/admin/orders/:id/status', (req, res) => {
    const orderId = req.params.id;
    const { status } = req.body;

    if (!status) {
        return res.status(400).json({ error: "Status diperlukan" });
    }

    db.query(
        "UPDATE orders SET status = ? WHERE id = ?",
        [status, orderId],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: "Pesanan tidak ditemukan" });
            }
            res.json({ message: "Status pesanan berhasil diperbarui", status });
        }
    );
});

// 5. User Registration
app.post('/api/register', (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: "Nama, email, dan kata sandi wajib diisi" });
    }

    // Check if email already exists
    db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (results.length > 0) {
            return res.status(409).json({ error: "Email sudah terdaftar" });
        }

        // Insert new user
        db.query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, password],
            (err, result) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }
                res.json({ message: "Pendaftaran berhasil", userId: result.insertId });
            }
        );
    });
});

// 6. User Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email dan kata sandi wajib diisi" });
    }

    db.query(
        "SELECT id, name, email, phone, photo FROM users WHERE email = ? AND password = ?",
        [email, password],
        (err, results) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (results.length === 0) {
                return res.status(401).json({ error: "Email atau kata sandi salah" });
            }

            const user = results[0];
            
            // Catat ke histori login
            db.query(
                "INSERT INTO login_history (user_id, name, email, login_method) VALUES (?, ?, ?, ?)",
                [user.id, user.name, user.email, 'manual'],
                (logErr) => { if (logErr) console.error("Gagal mencatat login manual:", logErr); }
            );

            // Return user data (excluding password)
            res.json({
                message: "Login berhasil",
                user: user
            });
        }
    );
});

// 6.1 Google Login
app.post('/api/login-google', (req, res) => {
    const { name, email, photo } = req.body;

    if (!email || !name) {
        return res.status(400).json({ error: "Email dan nama wajib diisi" });
    }

    db.query("SELECT id, name, email, phone, photo FROM users WHERE email = ?", [email], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (results.length > 0) {
            // Optional: update photo if it was not set previously
            const existingUser = results[0];
            if (!existingUser.photo && photo) {
                db.query("UPDATE users SET photo = ? WHERE id = ?", [photo, existingUser.id], () => {});
                existingUser.photo = photo;
            }

            // Catat ke histori login
            db.query(
                "INSERT INTO login_history (user_id, name, email, login_method) VALUES (?, ?, ?, ?)",
                [existingUser.id, existingUser.name, existingUser.email, 'google'],
                (logErr) => { if (logErr) console.error("Gagal mencatat login Google:", logErr); }
            );

            return res.json({
                message: "Login berhasil",
                user: existingUser
            });
        } else {
            db.query(
                "INSERT INTO users (name, email, password, photo) VALUES (?, ?, ?, ?)",
                [name, email, 'google-auth', photo || ''],
                (err, result) => {
                    if (err) {
                        return res.status(500).json({ error: err.message });
                    }
                    
                    db.query("SELECT id, name, email, phone, photo FROM users WHERE id = ?", [result.insertId], (err, newResults) => {
                        if (err) {
                            return res.status(500).json({ error: err.message });
                        }
                        const newUser = newResults[0];

                        // Catat ke histori login
                        db.query(
                            "INSERT INTO login_history (user_id, name, email, login_method) VALUES (?, ?, ?, ?)",
                            [newUser.id, newUser.name, newUser.email, 'google'],
                            (logErr) => { if (logErr) console.error("Gagal mencatat login Google baru:", logErr); }
                        );

                        res.json({
                            message: "Login dan registrasi berhasil",
                            user: newUser
                        });
                    });
                }
            );
        }
    });
});


// 7. Update Profile
app.put('/api/profile', (req, res) => {
    const { email, name, phone, photo } = req.body;

    if (!email) {
        return res.status(400).json({ error: "Email wajib disertakan" });
    }

    const updates = [];
    const values = [];

    if (name) { updates.push("name = ?"); values.push(name); }
    if (phone !== undefined) { updates.push("phone = ?"); values.push(phone); }
    if (photo !== undefined) { updates.push("photo = ?"); values.push(photo); }

    if (updates.length === 0) {
        return res.status(400).json({ error: "Tidak ada data yang diubah" });
    }

    values.push(email);

    db.query(
        `UPDATE users SET ${updates.join(', ')} WHERE email = ?`,
        values,
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            
            // Return updated user
            db.query("SELECT id, name, email, phone, photo FROM users WHERE email = ?", [email], (err, results) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: "Profil berhasil diperbarui", user: results[0] });
            });
        }
    );
});

// 8. Delete Order (Admin/User Cancel)
app.delete('/api/admin/orders/:id', (req, res) => {
    const orderId = req.params.id;

    db.query(
        "DELETE FROM orders WHERE id = ?",
        [orderId],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: "Pesanan tidak ditemukan" });
            }
            res.json({ message: "Pesanan berhasil dihapus secara permanen" });
        }
    );
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

