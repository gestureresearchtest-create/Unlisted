const { Client } = require('pg');
const client = new Client({
    host: '127.0.0.1', port: 5433,
    user: 'platform_user', password: 'platform_password', database: 'unlisted_platform'
});
client.connect().then(async () => {
    await client.query('ALTER TABLE companies ADD COLUMN IF NOT EXISTS "totalShares" decimal(20,0)');
    await client.query('ALTER TABLE companies ADD COLUMN IF NOT EXISTS "chartData" jsonb');
    console.log('Migration OK — totalShares and chartData columns added');
    await client.end();
}).catch(e => { console.error('Error:', e.message); process.exit(1); });
