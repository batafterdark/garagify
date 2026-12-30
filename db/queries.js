import Pool from './pool.js';
async function getCategories() {
    const result = await Pool.query('SELECT * FROM categories');
    return result.rows;
}
async function getProductsAndStock() {
  const result = await Pool.query(`
    SELECT
      p.id,
      p.name,
      p.price,
      c.id AS "categoryId",
      c.name AS category,
      s.quantity AS stock
    FROM categories c
    JOIN products p ON c.id = p.category_id
    JOIN stock s ON p.id = s.product_id
    WHERE p.is_active = true;
  `);
  return result.rows;
}
async function getProductsByCategory(categoryId) {
    const result = await Pool.query('SELECT * FROM products WHERE category_id = $1', [categoryId]);
    return result.rows;
}
async function getProductById(id) {
    const result = await Pool.query('SELECT * FROM products WHERE id = $1', [id]);
    return result.rows[0];
}
async function getOrdersWithItems() {
  const result = await Pool.query(`
    SELECT
      o.id AS "orderId",
      o.created_at AS "createdAt",
      o.total_price AS "totalPrice",
      COALESCE(
        json_agg(
          json_build_object(
            'productName', p.name,
            'quantity', oi.quantity,
            'unitPrice', oi.unit_price::text
          )
          ORDER BY oi.id
        ) FILTER (WHERE oi.id IS NOT NULL),
        '[]'::json
      ) AS items
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN products p ON p.id = oi.product_id
    GROUP BY o.id, o.created_at, o.total_price
    ORDER BY o.created_at ASC, o.id ASC
  `);

  return result.rows;
}
async function addProduct(name, price, quantity, categoryId) {
  const client = await Pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO products (name, price, category_id)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [name, price, categoryId]
    );

    await client.query(
      "INSERT INTO stock (product_id, quantity) VALUES ($1, $2)",
      [result.rows[0].id, quantity]
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
async function updateProduct(id, name, price, quantity, categoryId) {
  const client = await Pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      'UPDATE products SET name = $1, price = $2, category_id = $3 WHERE id = $4',
      [name, price, categoryId, id]
    );
    await client.query(
      `INSERT INTO stock (product_id, quantity)
       VALUES ($1, $2)
       ON CONFLICT (product_id)
       DO UPDATE SET quantity = EXCLUDED.quantity`,
      [id, quantity]
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
async function deleteProduct(id) {
  await Pool.query('UPDATE products SET is_active = false WHERE id = $1', [id]);
}
export default { getCategories, getProductsByCategory, getProductsAndStock, getProductById, getOrdersWithItems, addProduct, updateProduct, deleteProduct };
