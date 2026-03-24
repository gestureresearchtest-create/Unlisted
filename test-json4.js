const fs = require('fs');

try {
    const raw = fs.readFileSync('d:/WorkSpace/Unlisted/probe42_companies_data.json', 'utf8');
    const data = JSON.parse(raw);

    // recursive search for "description" key
    function search(obj, path) {
        if (!obj || typeof obj !== 'object') return;
        for (let k in obj) {
            if (k.toLowerCase().includes('desc')) {
                console.log(`Found ${k} at ${path}.${k} : ${typeof obj[k] === 'string' ? obj[k].substring(0, 50) : typeof obj[k]}`);
            }
            search(obj[k], `${path}.${k}`);
        }
    }

    const cocaCola = data['U15549PN1992FTC065522'];
    if (cocaCola) search(cocaCola.data, 'data');
    else console.log('Coca cola not found');

} catch (e) {
    console.log(e.message);
}
