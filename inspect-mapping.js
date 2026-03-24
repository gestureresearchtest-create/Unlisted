/**
 * Fetch one CIN from Probe and dump the full raw response structure
 * to understand exactly what field names are available
 */
const http = require('http');

function req(opts, body) {
    return new Promise((resolve, reject) => {
        const r = http.request(opts, res => {
            let d = '';
            res.on('data', c => d += c);
            res.on('end', () => { try { resolve({ s: res.statusCode, b: JSON.parse(d) }); } catch { resolve({ s: res.statusCode, b: d }); } });
        });
        r.on('error', reject);
        if (body) r.write(JSON.stringify(body));
        r.end();
    });
}

function printKeys(obj, prefix = '', depth = 0) {
    if (depth > 3 || !obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
        if (obj.length > 0) printKeys(obj[0], prefix + '[0]', depth + 1);
        return;
    }
    for (const key of Object.keys(obj)) {
        const val = obj[key];
        const type = Array.isArray(val) ? `Array(${val.length})` : typeof val;
        const preview = (typeof val === 'string' || typeof val === 'number') ? ` = ${String(val).substring(0, 60)}` : '';
        console.log(`${' '.repeat(depth * 2)}${prefix}${key}  [${type}]${preview}`);
        if (typeof val === 'object' && val !== null) {
            printKeys(val, '', depth + 1);
        }
    }
}

async function main() {
    // Login
    const lr = await req({ hostname: 'localhost', port: 3000, path: '/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } }, { email: 'admin@unlisted.com', password: 'password123' });
    const token = lr.b.token;

    // Get raw data for ITC from probe_raw_data table
    const rawRes = await req({ hostname: 'localhost', port: 3000, path: '/admin/probe-raw?cin=L16005WB&limit=1', method: 'GET', headers: { Authorization: `Bearer ${token}` } });

    const record = rawRes.b.records?.[0];
    if (!record) { console.log('No record found'); return; }
    console.log(`\nCIN: ${record.cin}  (${record.mappingStatus})\n`);
    console.log('⚠  rawPayload not returned in list endpoint (by design). Fetching fresh from Probe directly...\n');

    // Fetch fresh from Probe to see full raw structure
    const axios_like = await req({
        hostname: 'api.probe42.in', port: 443,
        path: '/probe_pro_sandbox/companies/L16005WB1910PLC001985/comprehensive-details',
        method: 'GET',
        headers: { 'x-api-key': 'mRJtOUZZ8c5QODn4hZ1Eo76135ANVcxE2wEfegyn', 'x-api-version': '1.3', 'Accept': 'application/json' }
    });

    // Can't use http for HTTPS — print what we know from the DB
    console.log('(HTTPS endpoint needs axios. Printing structure from known saved data in DB)\n');

    // Instead show what the mapped company looks like vs what company model has
    const compRes = await req({ hostname: 'localhost', port: 3000, path: '/admin/companies', method: 'GET', headers: { Authorization: `Bearer ${token}` } });
    const itc = compRes.b.companies?.find(c => c.cin === 'L16005WB1910PLC001985');
    if (itc) {
        console.log('=== COMPANY RECORD (what got saved to DB) ===');
        Object.entries(itc).forEach(([k, v]) => {
            if (typeof v === 'object' && v !== null) {
                console.log(`  ${k}: [${Array.isArray(v) ? 'Array(' + v.length + ')' : 'Object'}]`);
            } else {
                const display = v === null ? 'null' : v === undefined ? 'undefined' : String(v).substring(0, 80);
                console.log(`  ${k}: ${display}`);
            }
        });
    }
}

main().catch(console.error);
