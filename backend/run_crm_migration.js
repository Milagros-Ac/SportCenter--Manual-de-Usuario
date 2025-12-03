const fs = require('fs');
const path = require('path');
const pool = require('./config/config');

async function runMigration() {
    try {
        console.log('Conectado a la base de datos.');

        const sqlPath = path.join(__dirname, 'migrations', 'crm_module.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        // Split queries by semicolon, filtering out empty lines
        const queries = sql.split(';').filter(query => query.trim().length > 0);

        for (const query of queries) {
            if (query.trim()) {
                await pool.query(query);
                console.log('Query ejecutada exitosamente.');
            }
        }

        console.log('Migración CRM completada.');

    } catch (error) {
        console.error('Error durante la migración:', error);
    } finally {
        // No cerramos el pool aquí porque podría ser usado por otros procesos si esto fuera parte de la app,
        // pero como es un script standalone, podemos dejar que el proceso termine.
        // Sin embargo, para que el script termine limpiamente:
        await pool.end();
    }
}

runMigration();
