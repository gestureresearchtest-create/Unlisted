const axios = require('axios');

async function test() {
    try {
        const res = await axios.get('http://127.0.0.1:3000/admin/probe/fetch-and-map/U93030MH2011PTC222709');
        console.log('Total Shares:', res.data.totalShares);
        if (res.data.chartData) {
            console.log('Price History Count:', res.data.chartData.priceHistory?.length);
            console.log('Sample Price History:', res.data.chartData.priceHistory?.[0]);
        } else {
            console.log('Chart Data is MISSING from response');
        }
    } catch (e) {
        console.error('Error fetching:', e.message);
    }
}
test();
