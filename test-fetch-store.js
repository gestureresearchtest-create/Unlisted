/**
 * Quick smoke-test: triggers a single-CIN Probe fetch via the existing
 * GET /admin/companies/probe/:cin endpoint, then checks both DB tables.
 *
 * Run: node test-fetch-store.js
 * (Requires API gateway running on :3000 and a valid JWT for an admin/ops user)
 */

const http = require('http');
const { Client } = require('pg');

// ── Config ─────────────────────────────────────────────────────────────────
const TEST_CIN = 'L74120MH1985PLC035308'; // one of the CINs from extracted_cins.txt
const API_BASE = 'http://localhost:3000';

// Paste a valid JWT for an Admin/Ops user here
const JWT = process.env.ADMIN_JWT || '';

// ── DB client ──────────────────────────────────────────────────────────────
const db = new Client({
    host: '127.0.0.1', port: 5433,
    user: 'platform_user', password: 'platform_password',
    database: 'unlisted_platform',
});

async function main() {
    await db.connect();

    if (!JWT) {
        // Can't call authenticated endpoint — just check current table state
        console.log('ℹ  No ADMIN_JWT set. Checking DB tables without API call.\n');
    } else {
        // Call the single-CIN endpoint
        console.log(`▶ Fetching CIN: ${TEST_CIN} via API...`);
        await new Promise((resolve, reject) => {
            const req = http.request({
                hostname: 'localhost', port: 3000,
                path: `/admin/companies/probe/${TEST_CIN}`,
                method: 'GET',
                headers: { Authorization: `Bearer ${JWT}`, Accept: 'application/json' },
            }, res => {
                let body = '';
                res.on('data', d => body += d);
                res.on('end', () => {
                    console.log(`   API response ${res.statusCode}:`, body.substring(0, 300));
                    resolve(null);
                });
            });
            req.on('error', reject);
            req.end();
        });

        // Wait for async queue to process
        console.log('\n⏳ Waiting 4s for BullMQ worker...\n');
        await new Promise(r => setTimeout(r, 4000));
    }

    // Check probe_raw_data
    const rawRes = await db.query(
        `SELECT id, cin, "statusCode", "mappingStatus", "mappedCompanyId", "fetchedAt"
         FROM probe_raw_data ORDER BY "fetchedAt" DESC LIMIT 5`
    );
    console.log(`\n📦 probe_raw_data (last 5 rows):`);
    if (rawRes.rows.length === 0) {
        console.log('   (empty — no fetches yet)');
    } else {
        rawRes.rows.forEach(r => console.log(
            `   CIN=${r.cin}  status=${r.statusCode}  mapping=${r.mappingStatus}  compId=${r.mappedCompanyId}`
        ));
    }

    // Check companies
    const compRes = await db.query(
        `SELECT id, cin, name, status, "createdAt"
         FROM companies ORDER BY "createdAt" DESC LIMIT 5`
    );
    console.log(`\n🏢 companies (last 5 rows):`);
    if (compRes.rows.length === 0) {
        console.log('   (empty)');
    } else {
        compRes.rows.forEach(r => console.log(
            `   CIN=${r.cin}  name=${r.name}  status=${r.status}`
        ));
    }

    await db.end();
}

main().catch(e => { console.error(e); db.end(); });
