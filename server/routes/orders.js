const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

const httpError = (status, message) => Object.assign(new Error(message), { status });

// POST /api/orders (protected): create an order from the cart
router.post('/', auth, async (req, res) => {
  const { items, shippingAddress } = req.body;

  if (!shippingAddress || !shippingAddress.trim()) {
    return res.status(400).json({ message: 'Shipping address is required' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Your cart is empty' });
  }

  // Validate items and merge duplicates
  const wanted = new Map();
  for (const item of items) {
    const productId = Number(item.productId);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Invalid cart item' });
    }
    wanted.set(productId, (wanted.get(productId) || 0) + quantity);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Lock the product rows so two orders can't oversell the same stock
    const ids = [...wanted.keys()];
    const { rows: products } = await client.query(
      'SELECT id, name, price, stock FROM products WHERE id = ANY($1::int[]) FOR UPDATE',
      [ids]
    );

    if (products.length !== ids.length) {
      throw httpError(400, 'One or more products no longer exist');
    }

    // Prices come from the database, never from the browser
    let totalCents = 0;
    for (const p of products) {
      const qty = wanted.get(p.id);
      if (p.stock < qty) {
        throw httpError(409, `Not enough stock for "${p.name}" (only ${p.stock} left)`);
      }
      totalCents += Math.round(Number(p.price) * 100) * qty;
    }

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_price, shipping_address)
       VALUES ($1, $2, $3)
       RETURNING id, total_price, status, created_at`,
      [req.user.id, totalCents / 100, shippingAddress.trim()]
    );
    const order = orderResult.rows[0];

    for (const p of products) {
      const qty = wanted.get(p.id);
      await client.query(
        'INSERT INTO order_items (order_id, product_id, name, price, quantity) VALUES ($1, $2, $3, $4, $5)',
        [order.id, p.id, p.name, p.price, qty]
      );
      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [qty, p.id]);
    }

    await client.query('COMMIT');
    res.status(201).json(order);
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.status) return res.status(err.status).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    client.release();
  }
});

// GET /api/orders/my (protected): the logged-in user's orders, newest first
router.get('/my', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT o.id, o.total_price, o.status, o.shipping_address, o.created_at,
              COALESCE(
                json_agg(json_build_object('name', oi.name, 'price', oi.price, 'quantity', oi.quantity) ORDER BY oi.id)
                FILTER (WHERE oi.id IS NOT NULL), '[]'
              ) AS items
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.user_id = $1
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;