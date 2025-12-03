const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'gym_db1',
    multipleStatements: true
};

async function runMigration() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log('Conectado a la base de datos.');

        const sqlPath = path.join(__dirname, 'migrations', 'finance_module.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        await connection.query(sql);
        console.log('✅ Tabla de pagos creada exitosamente.');

        await connection.end();
    } catch (error) {
        console.error('❌ Error al ejecutar la migración:', error);
    }
}

runMigration();
