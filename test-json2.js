const fs = require('fs');
try {
    const raw = fs.readFileSync('d:/WorkSpace/Unlisted/probe42_companies_data.json', 'utf8');
    const data = JSON.parse(raw);
    const keys = Object.keys(data);
    const firstValue = data[keys[0]];
    const dataObj = firstValue.data;
    console.log("Keys in dataObj:", Object.keys(dataObj).join(', '));
    // Let's inspect the keys one by one if they are objects
    for (let k of Object.keys(dataObj)) {
        if (typeof dataObj[k] === 'object' && dataObj[k] !== null) {
            console.log(`Keys in dataObj.${k}:`, Object.keys(dataObj[k]).join(', '));
            if (dataObj[k] && dataObj[k].description) {
                console.log("description:", dataObj[k].description);
            }
        } else {
            console.log(k, ":", dataObj[k]);
        }
    }
} catch (e) {
    console.log(e.message);
}
