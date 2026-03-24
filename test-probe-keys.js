const fs = require('fs');

try {
    const data = JSON.parse(fs.readFileSync('d:/WorkSpace/Unlisted/probe42_companies_data.json', 'utf8'));
    const firstCompany = data[0]; // Assuming it's an array
    if (firstCompany && firstCompany.data && firstCompany.data.company) {
        const comp = firstCompany.data.company;
        console.log("Keys in company object:", Object.keys(comp).join(', '));
        // check anything related to description
        console.log("description:", comp.description);
        console.log("business_description:", comp.business_description);
        console.log("brief:", comp.brief);
        console.log("overview:", comp.overview);
        console.log("nature_of_business:", comp.nature_of_business);
        console.log("status:", comp.status);
    }
} catch (e) {
    console.log(e.message);
}
