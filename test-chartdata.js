// Run with: node test-chartdata.js
// Tests what the /admin/probe/fetch-and-map/:cin endpoint actually returns for chartData

const http = require('http');

// Get auth token - you can paste a valid token here
const TOKEN = process.argv[2] || '';
const CIN   = process.argv[3] || 'U93030MH2011PTC222709';

if (!TOKEN) {
    console.error('Usage: node test-chartdata.js <authToken> [CIN]');
    process.exit(1);
}

const options = {
    hostname: '127.0.0.1',
    port: 3000,
    path: `/admin/probe/fetch-and-map/${CIN}`,
    headers: { Authorization: `Bearer ${TOKEN}` }
};

http.get(options, res => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
        try {
            const data = JSON.parse(body);
            if (data.error) { console.error('API error:', data.error); return; }

            const cd = data.chartData;
            console.log('\n=== CHART DATA FROM API ===');
            console.log('priceHistory count:', cd?.priceHistory?.length ?? 'MISSING');
            console.log('ocfPatHistory count:', cd?.ocfPatHistory?.length ?? 'MISSING');
            console.log('\n--- OCF/PAT records ---');
            (cd?.ocfPatHistory ?? []).forEach(o => {
                console.log(`  FY=${o.fy} nature=${o.nature} PAT=${o.pat} OCF=${o.ocf} ratio=${o.ratio}`);
            });
            console.log('\n--- Price History (first 3) ---');
            (cd?.priceHistory ?? []).slice(0, 3).forEach(p => {
                console.log(`  date=${p.date} label=${p.label} face=${p.faceValue} prem=${p.premiumAmount} price=${p.price}`);
            });

            console.log('\n=== RAW financials sample ===');
            const fins = data.financials;
            console.log('financials structure type:', typeof fins, Array.isArray(fins) ? `array[${fins.length}]` : '');
            if (Array.isArray(fins)) {
                fins.slice(0, 3).forEach(f => {
                    console.log(`  year=${f.year} nature=${f.nature} PAT=${f.pnl?.profit_after_tax} OCF=${f.cash_flow?.cash_flows_from_used_in_operating_activities}`);
                });
            } else if (fins?.pnl) {
                console.log('  financials is nested object {pnl, balanceSheet, ...}');
            }
        } catch (e) { console.error('Parse error:', e.message, '\nRaw:', body.slice(0, 500)); }
    });
}).on('error', err => console.error('Request error:', err.message));
