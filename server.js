const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
});

function parseSizes(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

app.get('/', (req, res) => {
  res.json({ status: 'ok', database: 'MySQL Aiven Cloud' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'MySQL Aiven Cloud' });
});

app.get('/api/products', async (req, res) => {
  try {
    const { category, search } = req.query;
    const conditions = [];
    const params = [];

    if (category && typeof category === 'string' && category.trim() !== '') {
      conditions.push('category = ?');
      params.push(category.trim());
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      conditions.push('(name LIKE ? OR description LIKE ?)');
      const q = `%${search.trim()}%`;
      params.push(q, q);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(`SELECT * FROM products ${where} ORDER BY name ASC`, params);

    const products = rows.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      description: r.description,
      price: Number(r.price),
      oldPrice: Number(r.old_price),
      rating: Number(r.rating),
      reviews: Number(r.reviews_count),
      sizes: parseSizes(r.sizes),
      imageUrl: r.image_url,
      badge: r.badge,
      stock: Number(r.stock),
    }));

    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al obtener productos' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ? LIMIT 1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    const r = rows[0];
    res.json({
      id: r.id,
      name: r.name,
      category: r.category,
      description: r.description,
      price: Number(r.price),
      oldPrice: Number(r.old_price),
      rating: Number(r.rating),
      reviews: Number(r.reviews_count),
      sizes: parseSizes(r.sizes),
      imageUrl: r.image_url,
      badge: r.badge,
      stock: Number(r.stock),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al obtener producto' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email y password son requeridos' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'El correo ya está registrado' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    await pool.query('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', [
      String(name),
      String(email),
      passwordHash,
    ]);

    res.status(201).json({ name: String(name), email: String(email), guest: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al registrar usuario' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'email y password son requeridos' });
    }

    const [rows] = await pool.query('SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1', [
      String(email),
    ]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const user = rows[0];
    const ok = await bcrypt.compare(String(password), user.password_hash);
    if (!ok) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    res.json({ name: user.name, email: user.email, guest: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al iniciar sesión' });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const [orders] = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    const [items] = await pool.query('SELECT * FROM order_items');

    const itemsByOrder = new Map();
    for (const it of items) {
      const list = itemsByOrder.get(it.order_id) || [];
      list.push({
        productId: it.product_id,
        size: it.size,
        quantity: Number(it.quantity),
        unitPrice: Number(it.unit_price),
      });
      itemsByOrder.set(it.order_id, list);
    }

    const result = orders.map((o) => ({
      id: o.id,
      customerName: o.customer_name,
      phone: o.phone,
      address: o.address,
      reference: o.reference || '',
      paymentMethod: o.payment_method,
      deliveryMode: o.delivery_mode,
      subtotal: Number(o.subtotal),
      shipping: Number(o.shipping),
      total: Number(o.total),
      status: o.status,
      createdAt: Number(o.created_at),
      items: itemsByOrder.get(o.id) || [],
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al obtener pedidos' });
  }
});

app.get('/api/orders/:id', async (req, res) => {
  try {
    const [orders] = await pool.query('SELECT * FROM orders WHERE id = ? LIMIT 1', [req.params.id]);
    if (orders.length === 0) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    const o = orders[0];
    const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [o.id]);

    res.json({
      id: o.id,
      customerName: o.customer_name,
      phone: o.phone,
      address: o.address,
      reference: o.reference || '',
      paymentMethod: o.payment_method,
      deliveryMode: o.delivery_mode,
      subtotal: Number(o.subtotal),
      shipping: Number(o.shipping),
      total: Number(o.total),
      status: o.status,
      createdAt: Number(o.created_at),
      items: items.map((it) => ({
        productId: it.product_id,
        size: it.size,
        quantity: Number(it.quantity),
        unitPrice: Number(it.unit_price),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al obtener pedido' });
  }
});

app.post('/api/orders', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { customerName, phone, address, reference, paymentMethod, deliveryMode, items, subtotal, shipping, total } =
      req.body || {};

    if (!customerName || !phone || !address || !paymentMethod || !deliveryMode || !Array.isArray(items) || items.length === 0) {
      conn.release();
      return res.status(400).json({ message: 'Datos de pedido incompletos' });
    }

    const id = String(Date.now()).slice(-6);
    const createdAt = Date.now();

    await conn.beginTransaction();

    await conn.query(
      `INSERT INTO orders (id, customer_name, phone, address, reference, payment_method, delivery_mode, subtotal, shipping, total, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        String(customerName),
        String(phone),
        String(address),
        String(reference || ''),
        String(paymentMethod),
        String(deliveryMode),
        Number(subtotal || 0),
        Number(shipping || 0),
        Number(total || 0),
        'Confirmado',
        createdAt,
      ]
    );

    for (const it of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, size, quantity, unit_price) VALUES (?, ?, ?, ?, ?)',
        [id, String(it.productId), String(it.size), Number(it.quantity), Number(it.unitPrice || 0)]
      );
    }

    await conn.commit();
    conn.release();

    res.status(201).json({ id, createdAt, status: 'Confirmado' });
  } catch (err) {
    try {
      await conn.rollback();
    } catch {}
    conn.release();
    console.error(err);
    res.status(500).json({ message: 'Error al crear pedido' });
  }
});

app.listen(PORT, () => {
  console.log(`Urban Step API listening on port ${PORT}`);
});