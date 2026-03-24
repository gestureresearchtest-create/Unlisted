const { PDFParse } = require('pdf-parse');
const fs = require('fs');
const path = require('path');

const buf = fs.readFileSync(path.resolve(__dirname, '../API_sandbox_entities_list.pdf'));
const parser = new PDFParse();
parser.pdf(buf).then(data => {
    console.log('Pages:', data.numpages);
    console.log('Text length:', data.text.length);
    console.log('First 1000 chars:\n', data.text.slice(0, 1000));
    fs.writeFileSync(path.resolve(__dirname, '../probe42_reports/pdf_full_text.txt'), data.text);
    console.log('\nSaved to pdf_full_text.txt');

    // Extract CINs
    const cinRegex = /[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}/g;
    const cins = [...new Set(data.text.match(cinRegex) || [])];
    console.log('\nCINs found:', cins.length);
    cins.forEach(c => console.log(' -', c));
}).catch(e => {
    console.error('Error:', e.message);
});
