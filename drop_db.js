const mysql = require('mysql2');
const connection = mysql.createConnection({ host: 'localhost', user: 'root', password: '' });
connection.connect(err => {
    if (err) throw err;
    connection.query("DROP DATABASE IF EXISTS bakery_ola", err => {
        if (err) throw err;
        console.log("Database dropped");
        process.exit();
    });
});
