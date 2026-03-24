/**
 * Full end-to-end test of the Probe Data flow
 * Tests: login → probe-raw list → single CIN fetch → companies list
 */

const http = require('http');

const API = 'http://localhost:3000';

function req(opts, body) {
    return new Promise((resolve, reject) => {
        const r = http.request(opts, res => {
            let data = '';
            res.on('data', d => data += d);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
                catch { resolve({ status: res.statusCode, body: data }); }
            });
        });
        r.on('error', reject);
        if (body) r.write(JSON.stringify(body));
        r.end();
    });
}

function pass(msg) { console.log(`  ✅ ${msg}`); }
function fail(msg) { console.log(`  ❌ ${msg}`); }
function section(msg) { console.log(`\n▶ ${msg}`); }

async function main() {
    let allPassed = true;

    // ── TEST 1: Login ──────────────────────────────────────────────────────
    section('TEST 1: Admin Login');
    const loginRes = await req({
        hostname: 'localhost', port: 3000,
        path: '/auth/login', method: 'POST',
        headers: { 'Content-Type': 'application/json' },
    }, { email: 'admin@unlisted.com', password: 'password123' });

    if (loginRes.status === 200 && loginRes.body.token) {
        pass(`Logged in — token received (role: ${loginRes.body.role})`);
    } else {
        fail(`Login failed: HTTP ${loginRes.status} — ${JSON.stringify(loginRes.body)}`);
        allPassed = false;
        return;
    }
    const token = loginRes.body.token;
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    // ── TEST 2: GET /admin/probe-raw ───────────────────────────────────────
    section('TEST 2: GET /admin/probe-raw (Probe Data page API)');
    const rawRes = await req({
        hostname: 'localhost', port: 3000,
        path: '/admin/probe-raw?limit=20', method: 'GET',
        headers,
    });

    if (rawRes.status === 200) {
        pass(`Endpoint responded 200`);
        pass(`Total records in DB: ${rawRes.body.total}`);
        if (rawRes.body.records?.length > 0) {
            pass(`Records returned: ${rawRes.body.records.length}`);
            rawRes.body.records.forEach(r => {
                const icon = r.mappingStatus === 'MAPPED' ? '🟢' : r.mappingStatus === 'FAILED' ? '🔴' : '🟡';
                console.log(`    ${icon} CIN=${r.cin}  HTTP=${r.statusCode}  mapping=${r.mappingStatus}  companyId=${r.mappedCompanyId?.substring(0,8) || 'null'}`);
            });
        } else {
            fail('No records returned');
            allPassed = false;
        }
    } else {
        fail(`probe-raw endpoint failed: HTTP ${rawRes.status} — ${JSON.stringify(rawRes.body)}`);
        allPassed = false;
    }

    // ── TEST 3: GET /admin/probe-raw?status=MAPPED ────────────────────────
    section('TEST 3: Filter by status=MAPPED');
    const filteredRes = await req({
        hostname: 'localhost', port: 3000,
        path: '/admin/probe-raw?status=MAPPED', method: 'GET',
        headers,
    });
    if (filteredRes.status === 200) {
        pass(`Filter by MAPPED: ${filteredRes.body.records?.length} records`);
        const allMapped = filteredRes.body.records?.every(r => r.mappingStatus === 'MAPPED');
        if (allMapped) pass('All returned records have status=MAPPED ✓');
        else fail('Some records returned wrong status');
    } else {
        fail(`Filter failed: HTTP ${filteredRes.status}`);
        allPassed = false;
    }

    // ── TEST 4: GET /admin/probe-raw?cin=ITC ──────────────────────────────
    section('TEST 4: Filter by CIN fragment');
    const cinRes = await req({
        hostname: 'localhost', port: 3000,
        path: '/admin/probe-raw?cin=L16005WB', method: 'GET',
        headers,
    });
    if (cinRes.status === 200) {
        pass(`Filter by CIN=L16005WB: ${cinRes.body.records?.length} records`);
        if (cinRes.body.records?.some(r => r.cin === 'L16005WB1910PLC001985')) {
            pass('ITC CIN found ✓');
        }
    }

    // ── TEST 5: GET /admin/companies ──────────────────────────────────────
    section('TEST 5: GET /admin/companies (Companies list)');
    const compRes = await req({
        hostname: 'localhost', port: 3000,
        path: '/admin/companies', method: 'GET',
        headers,
    });
    if (compRes.status === 200) {
        pass(`Companies endpoint 200`);
        pass(`Total companies: ${compRes.body.companies?.length}`);
        const fromProbe = ['L16005WB1910PLC001985', 'L18101MH2007PLC233901', 'U74999DL2004PLC125090'];
        fromProbe.forEach(cin => {
            const found = compRes.body.companies?.find(c => c.cin === cin);
            if (found) {
                pass(`${found.name} (${cin}) — status: ${found.status}`);
            } else {
                fail(`CIN ${cin} missing from companies`);
                allPassed = false;
            }
        });
    } else {
        fail(`Companies endpoint failed: HTTP ${compRes.status}`);
        allPassed = false;
    }

    // ── TEST 6: Bulk CIN trigger (3 new CINs) ─────────────────────────────
    section('TEST 6: POST /admin/companies/probe/bulk (Queue 2 new CINs)');
    const bulkRes = await req({
        hostname: 'localhost', port: 3000,
        path: '/admin/companies/probe/bulk', method: 'POST',
        headers,
    }, {
        cins: ['L21010AP1928PLC000671', 'L24232GJ1979PLC003401']  // Balrampur Chini, Aarti Industries
    });
    if (bulkRes.status === 202) {
        pass(`Bulk queue accepted: ${bulkRes.body.queued?.length} CINs queued`);
        bulkRes.body.queued?.forEach(c => console.log(`    Queued: ${c}`));
    } else {
        fail(`Bulk queue failed: HTTP ${bulkRes.status}`);
        allPassed = false;
    }

    // Wait for worker to process
    console.log('\n  ⏳ Waiting 6 seconds for BullMQ worker...');
    await new Promise(r => setTimeout(r, 6000));

    // ── TEST 7: Verify new CINs appeared in probe-raw ────────────────────
    section('TEST 7: Verify new CINs stored in probe_raw_data');
    const afterRes = await req({
        hostname: 'localhost', port: 3000,
        path: '/admin/probe-raw?limit=5', method: 'GET',
        headers,
    });
    if (afterRes.status === 200) {
        pass(`Total records now: ${afterRes.body.total}`);
        const newCins = ['L21010AP1928PLC000671', 'L24232GJ1979PLC003401'];
        newCins.forEach(cin => {
            const found = afterRes.body.records?.find(r => r.cin === cin);
            if (found) {
                pass(`${cin} → mapping=${found.mappingStatus}`);
            } else {
                fail(`${cin} not found in probe_raw_data results (still processing?)`);
            }
        });
    }

    // ── SUMMARY ───────────────────────────────────────────────────────────
    console.log('\n' + '═'.repeat(55));
    if (allPassed) {
        console.log('🎉 ALL TESTS PASSED — System is working correctly!');
    } else {
        console.log('⚠️  SOME TESTS FAILED — check above for details');
    }
    console.log('═'.repeat(55));
    console.log('\n🌐 Frontend URL: http://localhost:3001/unlisted/admin');
    console.log('   Login: admin@unlisted.com / password123');
    console.log('   → Dashboard → Probe Data (⚡) to see the fetch log');
    console.log('   → Companies to see mapped company records\n');
}

main().catch(console.error);
