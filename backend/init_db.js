const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

async function initDB() {
    try {
        // Connect without database selected to ensure we can create it
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'root',
            multipleStatements: true // Enable multiple statements
        });

        console.log('Conectado a MySQL...');

        const sqlPath = path.join(__dirname, 'database.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('Ejecutando script SQL...');
        await connection.query(sql);

        console.log('¡Base de datos y tablas creadas con éxito!');
        await connection.end();
    } catch (error) {
        console.error('Error al inicializar la base de datos:', error);
    }
}

initDB();
