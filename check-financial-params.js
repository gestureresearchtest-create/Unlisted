const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/unlisted'
});

async function checkFinancialParams() {
    const client = await pool.connect();
    try {
        // Get financialParams from first company with data
        const res = await client.query(`
            SELECT 
                name,
                cin,
                (financials->>'financialParams') as fp_json,
                jsonb_array_length(COALESCE(financials->'financialParams', '[]'::jsonb)) as fp_count
            FROM companies 
            WHERE financials->'financialParams' IS NOT NULL
            LIMIT 3
        `);
        
        for (const row of res.rows) {
            console.log(`\n=== ${row.name} (${row.cin}) ===`);
            console.log(`financialParams count: ${row.fp_count}`);
            if (row.fp_json) {
                const fp = JSON.parse(row.fp_json);
                if (fp.length > 0) {
                    console.log('First entry keys:', Object.keys(fp[0]));
                    console.log('First entry:', JSON.stringify(fp[0], null, 2));
                }
            }
        }
        
        // Check if there are companies where financials exist but financialParams is missing
        const missingRes = await client.query(`
            SELECT count(*) as total,
                   SUM(CASE WHEN financials IS NOT NULL AND (financials->'financialParams') IS NULL THEN 1 ELSE 0 END) as missing_fp
            FROM companies
        `);
        console.log('\nCompanies with financials but missing financialParams:', missingRes.rows[0]);
    } finally {
        client.release();
        pool.end();
    }
}

checkFinancialParams().catch(console.error);
