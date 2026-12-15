require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { connectDB } = require('../src/config/database');
const { seed } = require('../src/config/seed');

const run = async () => {
  await connectDB();
  await seed();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
