/**
 * Tests the new comprehensive field mapping from probe-field-map.ts
 * Fetches ITC (L16005WB1910PLC001985) and shows all new fields
 */
const http = require('http');

function req(opts, body) {
    return new Promise((resolve, reject) => {
        const r = http.request(opts, res => {
            let d = ''; res.on('data', c => d += c);
            res.on('end', () => { try { resolve({ s: res.statusCode, b: JSON.parse(d) }); } catch { resolve({ s: res.statusCode, b: d }); } });
        });
        r.on('error', reject);
        if (body) r.write(JSON.stringify(body));
        r.end();
    });
}

function check(label, val) {
    const hasValue = val !== null && val !== undefined && val !== '' && !(Array.isArray(val) && val.length === 0);
    console.log(`  ${hasValue ? '✅' : '❌'} ${label}: ${hasValue ? JSON.stringify(val).substring(0, 100) : 'EMPTY'}`);
    return hasValue;
}

async function main() {
    // Login
    const lr = await req({ hostname: 'localhost', port: 3000, path: '/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } }, { email: 'admin@unlisted.com', password: 'password123' });
    const token = lr.b.token;
    const h = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    // Delete ITC from companies so we get a fresh re-fetch
    const listRes = await req({ hostname: 'localhost', port: 3000, path: '/admin/companies', method: 'GET', headers: h });
    const itc = listRes.b.companies?.find(c => c.cin === 'L16005WB1910PLC001985');
    if (itc) {
        await req({ hostname: 'localhost', port: 3000, path: `/admin/companies/${itc.id}`, method: 'DELETE', headers: h });
        console.log('Cleared existing ITC record for clean test\n');
    }

    // Fetch fresh from Probe via single endpoint
    console.log('Fetching ITC (L16005WB1910PLC001985) from Probe API...\n');
    const fetchRes = await req({ hostname: 'localhost', port: 3000, path: '/admin/companies/probe/L16005WB1910PLC001985', method: 'GET', headers: h });

    if (fetchRes.s !== 200) {
        console.error('Fetch failed:', fetchRes.s, fetchRes.b);
        return;
    }

    const d = fetchRes.b.data;
    console.log('=== IDENTITY (1A) ===');
    check('name',              d.name);
    check('cin',               d.cin);
    check('website',           d.website);

    console.log('\n=== OPS METADATA ===');
    check('city',              d.city);
    check('state',             d.state);
    check('registeredAddress', d.registeredAddress);
    check('roc',               d.roc);
    check('authorizedCapital', d.authorizedCapital);
    check('paidUpCapital',     d.paidUpCapital);
    check('foundedYear',       d.foundedYear);

    console.log('\n=== BUSINESS SUMMARY (1B) ===');
    check('description (first 80 chars)', d.description?.substring(0, 80));
    check('sector',            d.sector);
    check('subSector',         d.subSector);
    check('directors count',   d.directors?.length);
    const dir0 = d.directors?.[0];
    if (dir0) {
        console.log(`     ↳ First director: name=${dir0.name}, din=${dir0.din}, designation=${dir0.designation}`);
        console.log(`       gender=${dir0.gender}, nationality=${dir0.nationality}, dinStatus=${dir0.dinStatus}`);
    }

    console.log('\n=== GOVERNANCE (2B) ===');
    check('auditorName',       d.auditorName);
    check('boardStructure',    d.boardStructure?.substring(0, 100));

    console.log('\n=== IPO SCORES (2C) ===');
    if (d.scores) {
        Object.entries(d.scores).forEach(([k, v]) => console.log(`  ${v ? '✅' : '⚠ '} scores.${k}: ${v}`));
    } else {
        console.log('  ❌ scores: null');
    }

    console.log('\n=== FINANCIALS (3A) ===');
    const fin = d.financials;
    check('financials.pnl rows',          fin?.pnl?.length);
    check('financials.balanceSheet rows', fin?.balanceSheet?.length);
    check('financials.cashFlow rows',     fin?.cashFlow?.length);
    check('financials.ratios rows',       fin?.ratios?.length);

    const pnl0 = fin?.pnl?.[0];
    if (pnl0) {
        console.log(`\n  P&L Sample (${pnl0.fy}):`);
        console.log(`    sales=${pnl0.sales} Cr, netProfit=${pnl0.netProfit} Cr, opm=${pnl0.opm}%`);
    }

    const ratio0 = fin?.ratios?.[0];
    if (ratio0) {
        console.log(`\n  Ratios Sample (${ratio0.fy}):`);
        console.log(`    ebitdaMargin=${ratio0.ebitdaMargin}%, roe=${ratio0.returnOnEquity}%, debtToEquity=${ratio0.debtToEquity}`);
    }

    check('relatedParties count', fin?.relatedParties?.length);

    console.log('\n=== CAP TABLE (6A/6B) ===');
    check('shareholders.byYear rows',       d.shareholders?.byYear?.length);
    check('shareholders.marqueeHolders',    d.shareholders?.marqueeHolders?.length);
    check('shareholders.summary rows',      d.shareholders?.summary?.length);

    console.log('\n=== FUNDING ROUNDS (6C) ===');
    check('ipoDetails.fundingRounds count', d.ipoDetails?.fundingRounds?.length);

    console.log('\n=== MCA DOCUMENTS (8A) ===');
    check('documents count', d.documents?.length);
    if (d.documents?.length > 0) {
        console.log(`  Types: ${[...new Set(d.documents.map(dc => dc.type))].join(', ')}`);
    }

    console.log('\n=== PEER COMPARISON (4A) ===');
    check('peerComparison.industry',     d.peerComparison?.industry);
    check('peerComparison.peers count',  d.peerComparison?.peers?.length);

    console.log('\n' + '═'.repeat(60));
    console.log('New fields now mapped from Probe42 (previously missing):');
    const newFields = ['registeredAddress', 'roc', 'authorizedCapital', 'sector', 'subSector', 'auditorName', 'boardStructure', 'scores', 'financials.ratios', 'shareholders', 'ipoDetails.fundingRounds', 'documents', 'peerComparison'];
    newFields.forEach(f => console.log(`  + ${f}`));
}

main().catch(console.error);
