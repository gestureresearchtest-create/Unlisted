const fs = require('fs');
try {
    const raw = fs.readFileSync('d:/WorkSpace/Unlisted/probe42_companies_data.json', 'utf8');
    const data = JSON.parse(raw);
    const keys = Object.keys(data);
    const firstValue = data[keys[0]];
    const dataObj = firstValue.data;
    console.log("classification:", dataObj.company.classification);
    console.log("business_address:", dataObj.company.business_address);
    console.log("nature_of_business:", dataObj.nature_of_business);
    console.log("about:", dataObj.about);
    console.log("company summary:", dataObj.company_summary);
    console.log("industry:", dataObj.industry);
} catch (e) {
    console.log(e.message);
}
