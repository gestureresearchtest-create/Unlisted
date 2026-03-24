const http = require('http');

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
    const loginRes = await httpRequest({
        hostname: 'localhost', port: 3000,
        path: '/auth/login', method: 'POST',
        headers: { 'Content-Type': 'application/json' },
    }, { email: 'admin@unlisted.com', password: 'password123' });

    const token = loginRes.body.token;

    const res = await httpRequest({
        hostname: 'localhost', port: 3000,
        path: '/admin/probe-raw?limit=10', method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
    });

    console.log(`GET /admin/probe-raw → HTTP ${res.status}`);
    console.log(`Total records: ${res.body.total}`);
    if (res.body.records?.length > 0) {
        res.body.records.forEach(r => {
            console.log(`  CIN=${r.cin}  status=${r.mappingStatus}  HTTP=${r.statusCode}`);
        });
    }
}

main().catch(console.error);
