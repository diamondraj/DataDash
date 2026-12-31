require('dotenv').config();
const DataRecord = require('./models/DataRecord');
async function seed() {
    await require('./config/db')();
    if (await DataRecord.exists({})) return console.log('Existing data preserved.');
    await DataRecord.insertMany(require('./sample')());
    console.log('Added 100 sample rows.');
}
seed().catch(err => {console.error(err); process.exitCode=1}).finally(()=>require('mongoose').disconnect());
