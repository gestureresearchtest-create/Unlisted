const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join('d:\\', 'WorkSpace', 'Unlisted', 'Probe-CompanyfieldMapping.xlsx');
const wb = XLSX.readFile(filePath);

console.log('=== SHEETS ===');
console.log(wb.SheetNames);
console.log('');

wb.SheetNames.forEach(sheetName => {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`SHEET: ${sheetName}`);
    console.log('='.repeat(70));

    const ws = wb.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(ws, { defval: '' });

    if (data.length === 0) {
        // Try raw output
        const raw = XLSX.utils.sheet_to_csv(ws);
        console.log(raw);
        return;
    }

    // Print headers
    const headers = Object.keys(data[0]);
    console.log('Columns:', headers.join(' | '));
    console.log('-'.repeat(70));

    data.forEach((row, i) => {
        const line = headers.map(h => `${h}: ${String(row[h] || '').substring(0, 60)}`).join('  |  ');
        console.log(`[${i + 1}] ${line}`);
    });
});
