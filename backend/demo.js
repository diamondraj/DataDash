// Single-process, loopback-only demo. Restart to clear accounts and records.
const { randomBytes } = require('node:crypto');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const DataRecord = require('./models/DataRecord');
globalThis.dataDashDemo = true;
process.env.JWT_SECRET = randomBytes(48).toString('hex');
process.env.NODE_ENV = 'demo';
const users = new Map();
const rows = require('./sample')().sort((a,b) => a.date - b.date);
User.findOne = ({email}) => users.get(email);
User.create = async fields => {
    const account = new User(fields);
    await account.validate();
    account.password = await bcrypt.hash(fields.password,10);
    if (users.has(fields.email)) throw Error('Email already registered');
    users.set(fields.email,account);
    return account;
};
User.findById = id => ({
    select: () => [...users.values()].find(user => String(user._id) === id)?.id
});
DataRecord.find = ({category,status,date}) => ({
    sort: () => rows.filter(row =>
        (!category || row.category === category) &&
        (!status || row.status === status) &&
        (!date?.$gte || row.date >= date.$gte) &&
        (!date?.$lte || row.date <= date.$lte))
});
require('./server');
