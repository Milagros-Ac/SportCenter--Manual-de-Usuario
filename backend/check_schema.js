const pool = require('./config/config');

async function checkSchema() {
    try {
        console.log('Checking schema...');

        const tables = ['socios'];

        for (const table of tables) {
            try {
                const [columns] = await pool.query(`DESCRIBE ${table}`);
                console.log(`\nTable: ${table}`);
                columns.forEach(col => {
                    console.log(` - ${col.Field} (${col.Type})`);
                });
            } catch (err) {
                console.log(`\nTable: ${table} - ERROR: ${err.message}`);
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('Fatal error:', error);
        process.exit(1);
    }
}

checkSchema();
