require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { connectDB } = require('../src/config/database');
const { migrate } = require('../src/config/migrate');

const run = async () => {
  await connectDB();
  await migrate();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
