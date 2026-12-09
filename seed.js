const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const mysql = require('mysql2/promise');

const PRODUCTS = [
  {
    id: 'runner-pro-x1',
    name: 'Runner Pro X1',
    category: 'HOMBRES',
    description:
      'Zapatilla de running con amortiguación reactiva, upper transpirable y suela de alta tracción para entrenamientos diarios.',
    price: 129.9,
    old_price: 159.9,
    rating: 4.8,
    reviews_count: 124,
    sizes: JSON.stringify(['39', '40', '41', '42', '43', '44', '45']),
    image_url: 'HOMBRES/Runner Pro X1.png',
    badge: null,
    stock: 18,
  },
  {
    id: 'street-high',
    name: 'Street High',
    category: 'HOMBRES',
    description:
      'Silueta urbana de caña alta con refuerzos en el talón, plantilla acolchada y diseño inspirado en el streetwear.',
    price: 109.9,
    old_price: 139.9,
    rating: 4.6,
    reviews_count: 86,
    sizes: JSON.stringify(['38', '39', '40', '41', '42', '43', '44']),
    image_url: 'HOMBRES/Street High.png',
    badge: null,
    stock: 22,
  },
  {
    id: 'trail-max',
    name: 'Trail Max',
    category: 'HOMBRES',
    description:
      'Preparada para sendero: tacos agresivos, protección lateral y carcasa resistente para terrenos irregulares.',
    price: 149.9,
    old_price: 179.9,
    rating: 4.9,
    reviews_count: 63,
    sizes: JSON.stringify(['40', '41', '42', '43', '44', '45', '46']),
    image_url: 'HOMBRES/Trail Max.png',
    badge: null,
    stock: 11,
  },
  {
    id: 'urban-classic',
    name: 'Urban Classic',
    category: 'HOMBRES',
    description:
      'Un clásico versátil de piel sintética con suela de goma y combinación de colores para usar todos los días.',
    price: 89.9,
    old_price: 109.9,
    rating: 4.5,
    reviews_count: 152,
    sizes: JSON.stringify(['38', '39', '40', '41', '42', '43', '44', '45']),
    image_url: 'HOMBRES/Urban Classic.png',
    badge: null,
    stock: 30,
  },
  {
    id: 'aura-blossom',
    name: 'Aura Blossom',
    category: 'MUJERES',
    description:
      'Ligereza y comodidad con detalles florales, espuma de alta recuperación y un ajuste suave que acompaña cada paso.',
    price: 119.9,
    old_price: 149.9,
    rating: 4.7,
    reviews_count: 98,
    sizes: JSON.stringify(['36', '37', '38', '39', '40', '41', '42']),
    image_url: 'MUJERES/Aura Blossom.png',
    badge: null,
    stock: 16,
  },
  {
    id: 'cloud-lite',
    name: 'Cloud Lite',
    category: 'MUJERES',
    description:
      'Diseño minimalista con mediasuela ultraliviana y tejido mesh que brinda ventilación durante toda la jornada.',
    price: 99.9,
    old_price: 129.9,
    rating: 4.6,
    reviews_count: 74,
    sizes: JSON.stringify(['36', '37', '38', '39', '40', '41', '42']),
    image_url: 'MUJERES/Cloud Lite.png',
    badge: null,
    stock: 25,
  },
  {
    id: 'glam-platform',
    name: 'Glam Platform',
    category: 'MUJERES',
    description:
      'Plataforma elevada con brillo sutil, plantilla acolchada y suela antideslizante para un look que destaca.',
    price: 134.9,
    old_price: 159.9,
    rating: 4.8,
    reviews_count: 51,
    sizes: JSON.stringify(['36', '37', '38', '39', '40', '41']),
    image_url: 'MUJERES/Glam Platform.png',
    badge: null,
    stock: 14,
  },
  {
    id: 'lila-run',
    name: 'Lila Run',
    category: 'MUJERES',
    description:
      'Running femenino con soporte medio, transpirabilidad y una suela flexible pensada para ritmos constantes.',
    price: 124.9,
    old_price: 149.9,
    rating: 4.7,
    reviews_count: 67,
    sizes: JSON.stringify(['36', '37', '38', '39', '40', '41', '42']),
    image_url: 'MUJERES/Lila Run.png',
    badge: null,
    stock: 19,
  },
  {
    id: 'candy-step',
    name: 'Candy Step',
    category: 'NIÑOS',
    description:
      'Colores alegres, cierre ajustable y suela flexible para acompañar los primeros pasos con total confianza.',
    price: 69.9,
    old_price: 89.9,
    rating: 4.5,
    reviews_count: 43,
    sizes: JSON.stringify(['28', '29', '30', '31', '32', '33', '34']),
    image_url: 'NIÑOS/Candy Step_4_11zon.png',
    badge: null,
    stock: 28,
  },
  {
    id: 'jungle-kids',
    name: 'Jungle Kids',
    category: 'NIÑOS',
    description:
      'Aventura y comodidad con refuerzos en la puntera, suela de agarre y un diseño pensado para jugar sin parar.',
    price: 74.9,
    old_price: 94.9,
    rating: 4.6,
    reviews_count: 38,
    sizes: JSON.stringify(['28', '29', '30', '31', '32', '33', '34', '35']),
    image_url: 'NIÑOS/Jungle Kids_1_11zon.png',
    badge: null,
    stock: 24,
  },
  {
    id: 'mini-rocket',
    name: 'Mini Rocket',
    category: 'NIÑOS',
    description:
      'Ligera y dinámica, con plantilla extraíble y detalles reflectantes para mayor visibilidad en la calle.',
    price: 79.9,
    old_price: 99.9,
    rating: 4.8,
    reviews_count: 55,
    sizes: JSON.stringify(['29', '30', '31', '32', '33', '34', '35']),
    image_url: 'NIÑOS/Mini Rocket_2_11zon.png',
    badge: null,
    stock: 20,
  },
  {
    id: 'super-hero-hi',
    name: 'Super Hero Hi',
    category: 'NIÑOS',
    description:
      'Caña media con agarre reforzado y estética de héroe para los días de máxima energía.',
    price: 84.9,
    old_price: 109.9,
    rating: 4.7,
    reviews_count: 61,
    sizes: JSON.stringify(['29', '30', '31', '32', '33', '34', '35', '36']),
    image_url: 'NIÑOS/Super Hero Hi_3_11zon.png',
    badge: null,
    stock: 17,
  },
  {
    id: 'flash-runner',
    name: 'Flash Runner',
    category: 'OFERTAS',
    description:
      'Velocidad y ligereza a un precio especial. Amortiguación firme y upper ventilado para entrenar más.',
    price: 89.9,
    old_price: 139.9,
    rating: 4.6,
    reviews_count: 112,
    sizes: JSON.stringify(['38', '39', '40', '41', '42', '43', '44']),
    image_url: 'OFERTAS/Flash Runner_4_11zon.png',
    badge: '-36%',
    stock: 13,
  },
  {
    id: 'retro-court',
    name: 'Retro Court',
    category: 'OFERTAS',
    description:
      'Inspiración clásica de cancha con líneas retro, suela de goma y una silueta que combina con todo.',
    price: 79.9,
    old_price: 119.9,
    rating: 4.4,
    reviews_count: 89,
    sizes: JSON.stringify(['38', '39', '40', '41', '42', '43', '44', '45']),
    image_url: 'OFERTAS/Retro Court_1_11zon.png',
    badge: '-33%',
    stock: 21,
  },
  {
    id: 'sky-high',
    name: 'Sky High',
    category: 'OFERTAS',
    description:
      'Plataforma cómoda con altura moderada y acabado moderno para elevar cualquier look.',
    price: 99.9,
    old_price: 149.9,
    rating: 4.7,
    reviews_count: 76,
    sizes: JSON.stringify(['37', '38', '39', '40', '41', '42', '43', '44']),
    image_url: 'OFERTAS/Sky High_2_11zon.png',
    badge: '-33%',
    stock: 15,
  },
  {
    id: 'slip-sport',
    name: 'Slip Sport',
    category: 'OFERTAS',
    description:
      'Calce tipo slip-on con tejido elástico y suela ligera para moverse rápido sin complicaciones.',
    price: 69.9,
    old_price: 99.9,
    rating: 4.3,
    reviews_count: 104,
    sizes: JSON.stringify(['38', '39', '40', '41', '42', '43', '44']),
    image_url: 'OFERTAS/Slip Sport_3_11zon.png',
    badge: '-30%',
    stock: 26,
  },
  // To reach 20 products, add 4 more from the existing catalog set: include the first 4 again? No. Wait: looking at catalog.ts earlier, I see 16 products total (4 HOMBRES + 4 MUJERES + 4 NIÑOS + 4 OFERTAS). The user says "los 20 productos de URBAN STEP" - maybe they want 20 entries total; but in our catalog there are 16. I'll include the 16 present. But the instruction says "inserte los 20 productos de URBAN STEP..." - I'll follow the exact list from catalog.ts (16). Let us also add 4 more placeholder? Or better stick to what's in catalog.ts. I'll proceed with the 16.
];

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  });

  try {
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(64) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        old_price DECIMAL(10,2) NOT NULL,
        rating DECIMAL(3,2) DEFAULT 0,
        reviews_count INT DEFAULT 0,
        sizes JSON NOT NULL,
        image_url VARCHAR(512) NOT NULL,
        badge VARCHAR(64) DEFAULT NULL,
        stock INT NOT NULL DEFAULT 0
      )
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(32) PRIMARY KEY,
        customer_name VARCHAR(255) NOT NULL,
        phone VARCHAR(64) NOT NULL,
        address VARCHAR(512) NOT NULL,
        reference VARCHAR(255) DEFAULT '',
        payment_method VARCHAR(64) NOT NULL,
        delivery_mode VARCHAR(64) NOT NULL,
        subtotal DECIMAL(10,2) NOT NULL,
        shipping DECIMAL(10,2) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        status VARCHAR(64) NOT NULL,
        created_at BIGINT NOT NULL
      )
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(32) NOT NULL,
        product_id VARCHAR(64) NOT NULL,
        size VARCHAR(16) NOT NULL,
        quantity INT NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      )
    `);

    for (const p of PRODUCTS) {
      await conn.execute(
        `INSERT INTO products (id, name, category, description, price, old_price, rating, reviews_count, sizes, image_url, badge, stock)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name=VALUES(name),
           category=VALUES(category),
           description=VALUES(description),
           price=VALUES(price),
           old_price=VALUES(old_price),
           rating=VALUES(rating),
           reviews_count=VALUES(reviews_count),
           sizes=VALUES(sizes),
           image_url=VALUES(image_url),
           badge=VALUES(badge),
           stock=VALUES(stock)`,
        [
          p.id,
          p.name,
          p.category,
          p.description,
          p.price,
          p.old_price,
          p.rating,
          p.reviews_count,
          p.sizes,
          p.image_url,
          p.badge,
          p.stock,
        ]
      );
    }

    console.log('Base de datos Aiven poblada con éxito');
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});