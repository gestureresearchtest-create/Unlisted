const { Client } = require('pg');

const client = new Client({
    host: '127.0.0.1', port: 5433,
    user: 'platform_user', password: 'platform_password', database: 'unlisted_platform'
});

async function run() {
    await client.connect();

    const { rows } = await client.query(`
        SELECT cin,
               "rawPayload"->'data'->'company'->>'efiling_status'           AS efiling_status,
               jsonb_typeof("rawPayload"->'data'->'company'->'classification') AS classification_type,
               "rawPayload"->'data'->'company'->>'classification'            AS classification_str,
               "rawPayload"->'data'->'company'->'classification'             AS classification_raw
        FROM probe_raw_data
        WHERE "rawPayload"->'data'->'company' IS NOT NULL
        LIMIT 5
    `);

    console.log('\n=== classification field inspection ===');
    for (const r of rows) {
        console.log(`\nCIN: ${r.cin}`);
        console.log(`  efiling_status      : "${r.efiling_status}"`);
        console.log(`  classification_type : ${r.classification_type}`);
        console.log(`  classification_str  : "${r.classification_str}"`);
        console.log(`  classification_raw  :`, JSON.stringify(r.classification_raw));
    }

    await client.end();
}

run().catch(console.error);
