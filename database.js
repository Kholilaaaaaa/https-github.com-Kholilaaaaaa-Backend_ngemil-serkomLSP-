const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '' // Default XAMPP password is empty
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL server.');

    // Create database if not exists
    connection.query("CREATE DATABASE IF NOT EXISTS bakery_ola", (err) => {
        if (err) throw err;
        
        // Switch to the created database
        connection.query("USE bakery_ola", (err) => {
            if (err) throw err;

            // Create tables
            connection.query(`
                CREATE TABLE IF NOT EXISTS users (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    email VARCHAR(255) NOT NULL UNIQUE,
                    password VARCHAR(255) NOT NULL,
                    phone VARCHAR(50) DEFAULT '',
                    photo LONGTEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => { 
                if (err) console.error(err);
                
                // Ensure columns exist if table was already created before
                connection.query("ALTER TABLE users ADD COLUMN phone VARCHAR(50) DEFAULT ''", (err) => { /* ignore if exists */ });
                connection.query("ALTER TABLE users ADD COLUMN photo LONGTEXT", (err) => { /* ignore if exists */ });
            });

            connection.query(`
                CREATE TABLE IF NOT EXISTS products (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    price DECIMAL(10,2) NOT NULL,
                    image_url TEXT
                )
            `, (err) => { if (err) console.error(err); });

            connection.query(`
                CREATE TABLE IF NOT EXISTS orders (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    customer_name VARCHAR(255) NOT NULL,
                    phone VARCHAR(50) DEFAULT '',
                    address TEXT,
                    latitude DECIMAL(10,8) NOT NULL,
                    longitude DECIMAL(11,8) NOT NULL,
                    status VARCHAR(50) DEFAULT 'pending',
                    payment_method VARCHAR(100) DEFAULT 'COD',
                    courier_latitude DECIMAL(10,8) DEFAULT NULL,
                    courier_longitude DECIMAL(11,8) DEFAULT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => { 
                if (err) console.error(err); 
                connection.query("ALTER TABLE orders ADD COLUMN phone VARCHAR(50) DEFAULT ''", () => {});
                connection.query("ALTER TABLE orders ADD COLUMN address TEXT", () => {});
                connection.query("ALTER TABLE orders ADD COLUMN payment_method VARCHAR(100) DEFAULT 'COD'", () => {});
                connection.query("ALTER TABLE orders ADD COLUMN courier_latitude DECIMAL(10,8) DEFAULT NULL", () => {});
                connection.query("ALTER TABLE orders ADD COLUMN courier_longitude DECIMAL(11,8) DEFAULT NULL", () => {});
            });

            connection.query(`
                CREATE TABLE IF NOT EXISTS order_items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    order_id INT,
                    product_id INT,
                    quantity INT,
                    FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE
                )
            `, (err) => { if (err) console.error(err); });

            connection.query(`
                CREATE TABLE IF NOT EXISTS login_history (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_id INT,
                    name VARCHAR(255),
                    email VARCHAR(255),
                    login_method VARCHAR(50),
                    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
                )
            `, (err) => { if (err) console.error(err); });

            // Seed some initial products if table is empty
            connection.query("SELECT COUNT(*) AS count FROM products", (err, results) => {
                if (err) {
                    console.error(err);
                    return;
                }
                
                if (results && results[0] && results[0].count === 0) {
                    const products = [
                        ["New York Cheesecake", 65000, "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=500"],
                        ["Strawberry Cheesecake", 55000, "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500"],
                        ["Basque Burnt Cheesecake", 65000, "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=500"],
                        ["Blueberry Cheesecake", 60000, "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500"],
                        ["Matcha Cheesecake", 58000, "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500"],
                        ["Chocolate Cheesecake", 62000, "https://images.unsplash.com/photo-1508737804141-4c3b688e2546?w=500"],
                        ["Oreo Cheesecake", 55000, "https://images.unsplash.com/photo-1621236378699-8597faf6a176?w=500"],
                        ["Lemon Cheesecake", 50000, "https://images.unsplash.com/photo-1519869325930-281384150729?w=500"],
                        ["Caramel Macchiato Cheesecake", 65000, "https://images.unsplash.com/photo-1621236378699-8597faf6a176?w=500"],
                        ["Lotus Biscoff Cheesecake", 70000, "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=500"],
                        ["Donat Mochi Kenyal", 15000, "https://i.pinimg.com/736x/07/45/0e/07450e4319da1db86f6dd7e6bfac87d4.jpg"],
                        ["Donat Kentang Gula", 12000, "https://i.pinimg.com/736x/c9/54/6c/c9546c24e5cc3006b09178ec1c9f35de.jpg"],
                        ["Donat Meises Coklat", 15000, "https://i.pinimg.com/736x/61/1e/9b/611e9b141e42706847c86aa2b5e9dba6.jpg"],
                        ["Donat Glaze Original", 10000, "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500"],
                        ["Donat Matcha Almond", 18000, "https://images.unsplash.com/photo-1621236378699-8597faf6a176?w=500"],
                        ["Donat Strawberry Sprinkles", 16000, "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=500"],
                        ["Donat Tiramisu", 18000, "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500"],
                        ["Donat Keju Susu", 15000, "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=500"],
                        ["Donat Bomboloni Nutella", 20000, "https://images.unsplash.com/photo-1621236378699-8597faf6a176?w=500"],
                        ["Donat Kacang Coklat", 16000, "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500"],
                        ["Korean Bento Cake", 45000, "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500"],
                        ["Korean Strawberry Shortcake", 50000, "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500"],
                        ["Vintage Heart Cake", 55000, "https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=500"],
                        ["Minimalist Lettering Cake", 48000, "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500"],
                        ["Taro Cream Cake", 50000, "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=500"],
                        ["Choco Hazelnut Korean Cake", 55000, "https://images.unsplash.com/photo-1535141192574-5d4897c12636?w=500"],
                        ["Earl Grey Chiffon", 45000, "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=500"],
                        ["Mango Fresh Cream Cake", 52000, "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500"],
                        ["Oreo Drip Cake", 50000, "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500"],
                        ["Peach Yogurt Cake", 55000, "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500"],
                        ["Choco Lava Cookies", 25000, "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500"],
                        ["Soft Baked Choco Chip", 28000, "https://images.unsplash.com/photo-1509365465994-3b492b7c7fc7?w=500"],
                        ["Matcha White Choco Cookies", 30000, "https://images.unsplash.com/photo-1522012188892-24beb302783d?w=500"],
                        ["Red Velvet Cream Cheese Cookies", 32000, "https://images.unsplash.com/photo-1621236378699-8597faf6a176?w=500"],
                        ["Macadamia Nut Cookies", 35000, "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500"],
                        ["Oatmeal Raisin Cookies", 25000, "https://images.unsplash.com/photo-1509365465994-3b492b7c7fc7?w=500"],
                        ["Double Chocolate Fudge", 28000, "https://images.unsplash.com/photo-1621236378699-8597faf6a176?w=500"],
                        ["Biscoff Smores Cookies", 33000, "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500"],
                        ["Peanut Butter Cookies", 26000, "https://images.unsplash.com/photo-1509365465994-3b492b7c7fc7?w=500"],
                        ["Almond Crispy Cookies", 22000, "https://images.unsplash.com/photo-1522012188892-24beb302783d?w=500"],
                        ["Roti Manis Coklat", 12000, "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500"],
                        ["Roti Manis Keju", 13000, "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500"],
                        ["Croissant Butter", 22000, "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500"],
                        ["Croissant Chocolate", 25000, "https://images.unsplash.com/photo-1530610476181-d83430964d55?w=500"],
                        ["Croissant Almond", 28000, "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500"],
                        ["Cinnamon Roll Classic", 20000, "https://images.unsplash.com/photo-1509365465994-3b492b7c7fc7?w=500"],
                        ["Cinnamon Roll Caramel", 24000, "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500"],
                        ["Roti Sisir Mentega", 15000, "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500"],
                        ["Roti Sobek Coklat Keju", 28000, "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500"],
                        ["Garlic Bread Cheese", 25000, "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=500"]
                    ];
                    
                    const query = "INSERT INTO products (name, price, image_url) VALUES ?";
                    connection.query(query, [products], (err) => {
                        if (err) {
                            console.error(err);
                        } else {
                            console.log('Seeded 50 products data to match frontend.');
                        }
                    });
                }
            });
        });
    });
});

module.exports = connection;
