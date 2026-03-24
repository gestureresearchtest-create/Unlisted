const axios = require('axios');
async function test() {
    try {
        const loginRes = await axios.post('http://localhost:3000/auth/dev-login', { email: 'admin@unlisted.com' });
        const token = loginRes.data.token;
        const res = await axios.post('http://localhost:3000/admin/companies/probe/bulk', { cins: ['123'] }, { headers: { Authorization: `Bearer ${token}` } });
        console.log(res.status, res.data);
    } catch (err) {
        if (err.response) {
            console.log("STATUS:", err.response.status);
            console.log("CONTENT-TYPE:", err.response.headers['content-type']);
            console.log("BODY:", typeof err.response.data === 'string' ? err.response.data.substring(0, 100) : err.response.data);
        } else {
            console.log("ERROR:", err.message);
        }
    }
}
test();
