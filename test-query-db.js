const { AppDataSource } = require('./services/api-gateway/src/utils/database');
const { Company } = require('./services/api-gateway/src/models/Company');

async function main() {
    await AppDataSource.initialize();
    const repo = AppDataSource.getRepository(Company);
    const comps = await repo.find();
    console.log(`Found ${comps.length} companies`);
    if (comps.length > 0) {
        console.log(JSON.stringify(comps[0], null, 2));
    }
    process.exit(0);
}
main().catch(console.error);
