/**
 * Logs in as admin and makes a single-CIN Probe fetch + bulk fetch test.
 * Run: node test-probe-live.js
 */

const http = require('http');

const API = 'http://localhost:3000';
const TEST_CIN = 'L74120MH1985PLC035308';

function httpRequest(opts, body) {
    return new Promise((resolve, reject) => {
        const req = http.request(opts, res => {
            let data = '';
            res.on('data', d => data += d);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
                catch { resolve({ status: res.statusCode, body: data }); }
            });
        });
        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function main() {
    // 1. Login
    console.log('1️⃣  Logging in as admin@unlisted.com...');
    const loginRes = await httpRequest({
        hostname: 'localhost', port: 3000,
        path: '/auth/login', method: 'POST',
        headers: { 'Content-Type': 'application/json' },
    }, { email: 'admin@unlisted.com', password: 'password123' });

    if (loginRes.status !== 200 || !loginRes.body.token) {
        console.error('❌ Login failed:', loginRes.status, JSON.stringify(loginRes.body));
        process.exit(1);
    }

    const token = loginRes.body.token;
    console.log('   ✅ Got JWT:', token.substring(0, 40) + '...\n');

    // 2. Single CIN fetch (direct, synchronous response)
    console.log(`2️⃣  Fetching single CIN: ${TEST_CIN}...`);
    const singleRes = await httpRequest({
        hostname: 'localhost', port: 3000,
        path: `/admin/companies/probe/${TEST_CIN}`, method: 'GET',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    console.log(`   Response ${singleRes.status}:`);
    if (singleRes.body?.data) {
        const d = singleRes.body.data;
        console.log(`   name       = ${d.name}`);
        console.log(`   cin        = ${d.cin}`);
        console.log(`   city       = ${d.city}`);
        console.log(`   state      = ${d.state}`);
        console.log(`   description= ${String(d.description).substring(0, 80)}...`);
        console.log(`   PnL rows   = ${d.financials?.pnl?.length}`);
        console.log(`   directors  = ${d.directors?.length}`);
    } else {
        console.log('  ', JSON.stringify(singleRes.body).substring(0, 300));
    }

    // 3. Bulk fetch (async — queues jobs)
    console.log('\n3️⃣  Triggering bulk fetch for 3 CINs...');
    const bulkRes = await httpRequest({
        hostname: 'localhost', port: 3000,
        path: '/admin/companies/probe/bulk', method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }, {
        cins: [
            'L16005WB1910PLC001985',
            'L18101MH2007PLC233901',
            'U74999DL2004PLC125090',
        ]
    });
    console.log(`   Response ${bulkRes.status}:`, JSON.stringify(bulkRes.body, null, 2));

    console.log('\n✅ Test complete. Check the API gateway logs to see worker progress.');
    console.log('   Run: node check-raw-table.js    → verify probe_raw_data rows');
}

main().catch(e => { console.error(e); process.exit(1); });
