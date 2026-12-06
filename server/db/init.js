const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

(async () => {
  try {
    for (const file of ['schema.sql', 'seed.sql']) {
      const sql = fs.readFileSync(path.join(__dirname, file), 'utf8');
      await pool.query(sql);
      console.log(`Ran ${file}`);
    }
  } catch (err) {
    console.error('DB init failed:', err.message);
  } finally {
    await pool.end();
  }
})();