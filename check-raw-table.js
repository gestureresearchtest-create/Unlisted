const { Client } = require('pg');

const c = new Client({
    host: '127.0.0.1',
    port: 5433,
    user: 'platform_user',
    password: 'platform_password',
    database: 'unlisted_platform',
});

c.connect()
    .then(() => c.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'probe_raw_data' 
        ORDER BY ordinal_position
    `))
    .then(r => {
        if (r.rows.length === 0) {
            console.log('❌ Table probe_raw_data does NOT exist yet');
        } else {
            console.log('✅ probe_raw_data table exists with columns:');
            r.rows.forEach(row => console.log(`   ${row.column_name} | ${row.data_type}`));
        }
        c.end();
    })
    .catch(e => {
        console.error('DB error:', e.message);
        c.end();
    });
