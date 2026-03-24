const fs = require('fs');
try {
    const raw = fs.readFileSync('d:/WorkSpace/Unlisted/probe42_companies_data.json', 'utf8');
    const data = JSON.parse(raw);
    const keys = Object.keys(data);
    console.log('Top level keys:', keys);
    if (Array.isArray(data) && data.length > 0) {
        let comp = data[0];
        if (comp.data && comp.data.company) comp = comp.data.company;
        console.log("Keys in company object:", Object.keys(comp).join(', '));
        console.log("description:", comp.description);
        console.log("brief:", comp.brief);
    } else if (data.data && data.data.company) {
        console.log("Keys in data.company:", Object.keys(data.data.company).join(', '));
    } else if (keys.length > 0) {
        const firstValue = data[keys[0]];
        if (firstValue.data && firstValue.data.company) {
            const comp = firstValue.data.company;
            console.log("Keys in company object:", Object.keys(comp).join(', '));
            console.log("briefing:", comp.briefing);
            console.log("description:", comp.description);
        }
    }
} catch (e) {
    console.log(e.message);
}
