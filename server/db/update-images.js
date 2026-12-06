const pool = require('../config/db');

const images = {
  'Wireless Headphones': 'images/headphones.jpg',
  'Smart Watch': 'images/watch.jpg',
  'Backpack': 'images/backpack.jpg',
  'Running Sneakers': 'images/sneakers.jpg',
  'Desk Lamp': 'images/lamp.jpg',
  'Water Bottle': 'images/bottle.jpg',
};

(async () => {
  try {
    for (const [name, path] of Object.entries(images)) {
      const result = await pool.query('UPDATE products SET image_url = $1 WHERE name = $2', [path, name]);
      console.log(`${name}: ${result.rowCount} updated`);
    }
  } catch (err) {
    console.error('Update failed:', err.message);
  } finally {
    await pool.end();
  }
})();