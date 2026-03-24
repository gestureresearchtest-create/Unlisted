/**
 * Probe42 API Extractor
 * Reads CINs from PDF -> calls /comprehensive-details for each -> generates report
 * Usage: node scripts/probe42_extract.js
 */

const _pdfParseModule = require('pdf-parse');
const pdfParse = typeof _pdfParseModule === 'function' ? _pdfParseModule : (_pdfParseModule.default || _pdfParseModule);
const fs = require('fs');
const path = require('path');
const https = require('https');

const API_KEY = 'mRJtOUZZ8c5QODn4hZ1Eo76135ANVcxE2wEfegyn';
const HTML_HOST = 'api.probe42.in';
const API_VERSION = '1.3';
const PDF_PATH = path.resolve(__dirname, '../API_sandbox_entities_list.pdf');
const OUTPUT_DIR = path.resolve(__dirname, '../probe42_reports');

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// HTTP GET helper
function apiGet(cin) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: HTML_HOST,
            path: `/probe_pro_sandbox/companies/${encodeURIComponent(cin)}/comprehensive-details`,
            method: 'GET',
            headers: {
                'x-api-key': API_KEY,
                'Accept': 'application/json',
                'x-api-version': API_VERSION,
            },
        };
        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', chunk => (data += chunk));
            res.on('end', () => {
                try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
                catch { resolve({ status: res.statusCode, body: data }); }
            });
        });
        req.on('error', reject);
        req.end();
    });
}

// Extract CINs (21-char format: U/L + 5d + 2A + 4d + 3A + 6d)
function extractCINs(text) {
    const cinRegex = /[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}/g;
    return [...new Set(text.match(cinRegex) || [])];
}

function getField(obj, ...keys) {
    for (const key of keys) {
        if (obj && obj[key] !== undefined && obj[key] !== null && obj[key] !== '') return obj[key];
    }
    return '—';
}

function summarise(cin, response) {
    if (!response || response.status !== 200) {
        const msg = typeof response?.body === 'string' ? response.body : JSON.stringify(response?.body || '');
        return { cin, error: `HTTP ${response?.status}: ${msg.slice(0, 200)}` };
    }
    const d = response.body?.data || response.body?.company || response.body || {};
    const directors = Array.isArray(d.directors)
        ? d.directors.map(dir => `${dir.name || dir.director_name || ''} (DIN: ${dir.din || dir.din_or_pan || ''})`).join('; ')
        : '—';
    const signatories = Array.isArray(d.signatories)
        ? d.signatories.map(s => s.name || s.signatory_name || '').join(', ')
        : '—';
    return {
        cin,
        name: getField(d, 'company_name', 'companyName', 'name'),
        pan: getField(d, 'pan', 'company_pan'),
        status: getField(d, 'company_status', 'companyStatus', 'status'),
        category: getField(d, 'company_category', 'companyCategory', 'category'),
        class: getField(d, 'company_class', 'companyClass'),
        registrationDate: getField(d, 'date_of_incorporation', 'dateOfIncorporation', 'registration_date'),
        authorizedCapital: getField(d, 'authorized_capital', 'authorizedCapital'),
        paidUpCapital: getField(d, 'paidup_capital', 'paidUpCapital', 'paid_up_capital'),
        address: getField(d, 'registered_address', 'registeredAddress'),
        email: getField(d, 'email', 'company_email'),
        directors,
        signatories,
        rawData: d,
    };
}

function buildMarkdown(summaries) {
    const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    const ok = summaries.filter(s => !s.error).length;
    let md = `# Probe42 — Company Extraction Report\n\n`;
    md += `**Generated:** ${now}  \n**Total:** ${summaries.length} | ✅ ${ok} | ❌ ${summaries.length - ok}\n\n`;
    md += `**Endpoint:** \`/probe_pro_sandbox/companies/{cin}/comprehensive-details\` (v${API_VERSION})\n\n---\n\n`;

    for (const s of summaries) {
        md += `## ${s.name !== '—' ? s.name : s.cin}\n\n`;
        if (s.error) {
            md += `> ⚠️ **Error:** \`${s.error}\`\n\n**CIN:** \`${s.cin}\`\n\n---\n\n`;
            continue;
        }
        const addr = typeof s.address === 'object'
            ? [s.address.address, s.address.city, s.address.state, s.address.pin_code].filter(Boolean).join(', ')
            : String(s.address);

        md += `| Field | Value |\n|---|---|\n`;
        md += `| **CIN** | \`${s.cin}\` |\n`;
        md += `| **PAN** | ${s.pan} |\n`;
        md += `| **Status** | ${s.status} |\n`;
        md += `| **Category** | ${s.category} |\n`;
        md += `| **Class** | ${s.class} |\n`;
        md += `| **Incorporated** | ${s.registrationDate} |\n`;
        md += `| **Authorized Capital** | ₹${s.authorizedCapital} |\n`;
        md += `| **Paid Up Capital** | ₹${s.paidUpCapital} |\n`;
        md += `| **Registered Address** | ${addr} |\n`;
        md += `| **Email** | ${s.email} |\n`;
        md += `| **Directors** | ${s.directors} |\n`;
        md += `| **Signatories** | ${s.signatories} |\n\n---\n\n`;
    }

    const failed = summaries.filter(s => s.error);
    if (failed.length > 0) {
        md += `## ❌ Failed CINs\n\n| CIN | Error |\n|---|---|\n`;
        for (const f of failed) md += `| \`${f.cin}\` | ${f.error} |\n`;
    }
    return md;
}

async function main() {
    console.log('📄 Reading PDF:', PDF_PATH);

    const pdfBuffer = fs.readFileSync(PDF_PATH);
    const pdfData = await pdfParse(pdfBuffer);
    const textContent = pdfData.text;
    console.log(`✅ PDF parsed — ${textContent.length} chars, ${pdfData.numpages} pages`);

    fs.writeFileSync(path.join(OUTPUT_DIR, 'pdf_full_text.txt'), textContent);
    console.log(`   Saved full PDF text → probe42_reports/pdf_full_text.txt`);

    const cins = extractCINs(textContent);
    console.log(`\n🔍 Found ${cins.length} CINs:`);
    cins.forEach(c => console.log(`   • ${c}`));

    if (cins.length === 0) {
        console.log('\n❌ No CINs found. Check pdf_full_text.txt for raw content.');
        return;
    }

    const summaries = [];
    console.log(`\n📡 Fetching data from Probe42...\n`);

    for (const cin of cins) {
        process.stdout.write(`   ${cin} ... `);
        try {
            const result = await apiGet(cin);
            const summary = summarise(cin, result);
            summaries.push(summary);
            console.log(result.status === 200 ? `✅  ${summary.name}` : `❌  HTTP ${result.status}`);
            fs.writeFileSync(path.join(OUTPUT_DIR, `${cin}.json`), JSON.stringify(result.body, null, 2));
        } catch (err) {
            console.log(`❌  ${err.message}`);
            summaries.push({ cin, error: err.message });
        }
        await new Promise(r => setTimeout(r, 1100)); // 1 req/sec
    }

    const reportMd = buildMarkdown(summaries);
    const reportJson = JSON.stringify(summaries.map(({ rawData, ...rest }) => rest), null, 2);

    const mdPath = path.join(OUTPUT_DIR, 'report.md');
    const jsonPath = path.join(OUTPUT_DIR, 'report.json');
    fs.writeFileSync(mdPath, reportMd);
    fs.writeFileSync(jsonPath, reportJson);

    console.log(`\n✅ Done!`);
    console.log(`   📄 Report (Markdown) : ${mdPath}`);
    console.log(`   📊 Report (JSON)     : ${jsonPath}`);
    console.log(`   📁 Raw API responses : ${OUTPUT_DIR}/<CIN>.json`);
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });
