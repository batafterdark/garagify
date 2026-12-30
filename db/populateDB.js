
import Pool from "./pool.js";

const schema = `
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    price DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS stock (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL UNIQUE REFERENCES products(id),
    quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0)
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    total_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0)
);
`;

const orderSeeds = [
    {
        daysAgo: 15,
        items: [
            { name: "Laptop", quantity: 1 },
            { name: "Wireless Mouse", quantity: 2 },
            { name: "Notebook Set", quantity: 3 },
        ],
    },
    {
        daysAgo: 11,
        items: [
            { name: "Clean Code", quantity: 1 },
            { name: "Atomic Habits", quantity: 2 },
            { name: "French Press", quantity: 1 },
        ],
    },
    {
        daysAgo: 7,
        items: [
            { name: "Denim Jacket", quantity: 1 },
            { name: "Hoodie", quantity: 2 },
        ],
    },
    {
        daysAgo: 4,
        items: [
            { name: "Basmati Rice (5kg)", quantity: 2 },
            { name: "Olive Oil (1L)", quantity: 1 },
            { name: "Green Tea (100 bags)", quantity: 3 },
            { name: "Honey (500g)", quantity: 1 },
        ],
    },
    {
        daysAgo: 2,
        items: [
            { name: "LEGO Classic Set", quantity: 1 },
            { name: "Monopoly Board Game", quantity: 1 },
            { name: "Jigsaw Puzzle", quantity: 2 },
        ],
    },
    {
        daysAgo: 1,
        items: [
            { name: "Vitamin C Serum", quantity: 2 },
            { name: "Nivea Creme", quantity: 3 },
            { name: "Vaseline", quantity: 1 },
        ],
    },
    {
        daysAgo: 0,
        items: [
            { name: "Filet Mignon", quantity: 2 },
            { name: "Chicken Breast (1kg)", quantity: 3 },
        ],
    },
];

const seed = async (client) => {
    // Seed categories
    await client.query(`
        INSERT INTO categories (name)
        VALUES
            ('Electronics'),
            ('Clothing'),
            ('Books'),
            ('Home & Kitchen'),
            ('Meats'),
            ('Beauty'),
            ('Sports & Outdoors'),
            ('Toys & Games'),
            ('Office & Stationery'),
            ('Groceries')
        ON CONFLICT (name) DO NOTHING;
    `);

    // Seed products
    await client.query(`
        INSERT INTO products (name, category_id, price)
        SELECT
            data.name,
            categories.id,
            data.price
        FROM (VALUES
            ('Laptop', 'Electronics', 1200.00),
            ('T-Shirt', 'Clothing', 25.00),
            ('JavaScript: The Definitive Guide', 'Books', 45.00),
            ('Meat Loaf', 'Meats', 12.00),
            ('Smoked Sausage', 'Meats', 15.00),
            ('Filet Mignon', 'Meats', 35.00),
            ('Samsung 32" OLED', 'Electronics', 450.00),
            ('Damascus Steel Knives Set', 'Home & Kitchen', 85.00),
            ('Rolling Pin', 'Home & Kitchen', 12.00),
            ('China Set', 'Home & Kitchen', 75.00),
            ('Crop Top', 'Clothing', 20.00),
            ('Chelsea Boots', 'Clothing', 110.00),
            ('Yeezy', 'Clothing', 200.00),
            ('Nvidia RTX 3090', 'Electronics', 900.00),
            ('Foil Shaver', 'Electronics', 60.00),
            ('A Vindication of the Rights of Women', 'Books', 18.00),
            ('The Second Sex', 'Books', 22.00),
            ('Bioderma Sensibio H2O Micellar Water', 'Beauty', 15.00),
            ('Estée Lauder Advanced Night Repair', 'Beauty', 85.00),
            ('Vaseline', 'Beauty', 5.00),
            ('Nivea Creme', 'Beauty', 8.00),
            ('Wireless Mouse', 'Electronics', 25.00),
            ('Mechanical Keyboard', 'Electronics', 85.00),
            ('Noise-Cancelling Headphones', 'Electronics', 180.00),
            ('Denim Jacket', 'Clothing', 65.00),
            ('Hoodie', 'Clothing', 40.00),
            ('Clean Code', 'Books', 38.00),
            ('Atomic Habits', 'Books', 20.00),
            ('Cast Iron Skillet', 'Home & Kitchen', 35.00),
            ('French Press', 'Home & Kitchen', 28.00),
            ('Chicken Breast (1kg)', 'Meats', 8.50),
            ('Lamb Chops', 'Meats', 22.00),
            ('Vitamin C Serum', 'Beauty', 18.00),
            ('Yoga Mat', 'Sports & Outdoors', 25.00),
            ('Dumbbell Set', 'Sports & Outdoors', 40.00),
            ('Camping Tent', 'Sports & Outdoors', 120.00),
            ('Badminton Racket', 'Sports & Outdoors', 30.00),
            ('LEGO Classic Set', 'Toys & Games', 50.00),
            ('Monopoly Board Game', 'Toys & Games', 25.00),
            ('Remote Control Car', 'Toys & Games', 45.00),
            ('Jigsaw Puzzle', 'Toys & Games', 15.00),
            ('Notebook Set', 'Office & Stationery', 10.00),
            ('Gel Pen Pack', 'Office & Stationery', 6.00),
            ('Desk Organizer', 'Office & Stationery', 18.00),
            ('Laptop Stand', 'Office & Stationery', 30.00),
            ('Basmati Rice (5kg)', 'Groceries', 18.00),
            ('Olive Oil (1L)', 'Groceries', 14.00),
            ('Green Tea (100 bags)', 'Groceries', 9.00),
            ('Honey (500g)', 'Groceries', 11.00)
        ) AS data(name, category_name, price)
        JOIN categories ON categories.name = data.category_name
        WHERE NOT EXISTS (
            SELECT 1 FROM products WHERE products.name = data.name
        );
    `);

    // Seed stock for all products
    await client.query(`
        INSERT INTO stock (product_id, quantity)
        SELECT products.id, data.quantity
        FROM (VALUES
            ('Laptop', 81),
            ('T-Shirt', 21),
            ('JavaScript: The Definitive Guide', 77),
            ('Meat Loaf', 59),
            ('Smoked Sausage', 16),
            ('Filet Mignon', 3),
            ('Samsung 32" OLED', 63),
            ('Damascus Steel Knives Set', 60),
            ('Rolling Pin', 24),
            ('China Set', 12),
            ('Crop Top', 99),
            ('Chelsea Boots', 0),
            ('Yeezy', 39),
            ('Nvidia RTX 3090', 17),
            ('Foil Shaver', 32),
            ('A Vindication of the Rights of Women', 45),
            ('The Second Sex', 28),
            ('Bioderma Sensibio H2O Micellar Water', 54),
            ('Estée Lauder Advanced Night Repair', 19),
            ('Vaseline', 120),
            ('Nivea Creme', 67),
            ('Wireless Mouse', 75),
            ('Mechanical Keyboard', 40),
            ('Noise-Cancelling Headphones', 28),
            ('Denim Jacket', 34),
            ('Hoodie', 52),
            ('Clean Code', 41),
            ('Atomic Habits', 60),
            ('Cast Iron Skillet', 38),
            ('French Press', 26),
            ('Chicken Breast (1kg)', 44),
            ('Lamb Chops', 18),
            ('Vitamin C Serum', 47),
            ('Yoga Mat', 33),
            ('Dumbbell Set', 22),
            ('Camping Tent', 9),
            ('Badminton Racket', 41),
            ('LEGO Classic Set', 30),
            ('Monopoly Board Game', 36),
            ('Remote Control Car', 14),
            ('Jigsaw Puzzle', 58),
            ('Notebook Set', 88),
            ('Gel Pen Pack', 130),
            ('Desk Organizer', 35),
            ('Laptop Stand', 27),
            ('Basmati Rice (5kg)', 64),
            ('Olive Oil (1L)', 53),
            ('Green Tea (100 bags)', 72),
            ('Honey (500g)', 49)
        ) AS data(name, quantity)
        JOIN products ON products.name = data.name
        ON CONFLICT (product_id) DO NOTHING;
    `);

    // Seed orders and order_items only when there are no orders yet
    const { rows: existingOrders } = await client.query(
        "SELECT COUNT(*)::int AS count FROM orders"
    );

    if (existingOrders[0].count === 0) {
        for (const order of orderSeeds) {
            const lines = [];
            let total = 0;

            for (const item of order.items) {
                const { rows } = await client.query(
                    "SELECT id, price FROM products WHERE name = $1 ORDER BY id LIMIT 1",
                    [item.name]
                );

                if (rows.length === 0) {
                    throw new Error(`Seed product not found: ${item.name}`);
                }

                const unitPrice = Number(rows[0].price);
                total += unitPrice * item.quantity;
                lines.push({
                    productId: rows[0].id,
                    quantity: item.quantity,
                    unitPrice,
                });
            }

            const createdAt = new Date(Date.now() - order.daysAgo * 86400000);
            const { rows: insertedOrder } = await client.query(
                `INSERT INTO orders (total_price, created_at)
                 VALUES ($1, $2)
                 RETURNING id`,
                [total.toFixed(2), createdAt]
            );

            for (const line of lines) {
                await client.query(
                    `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
                     VALUES ($1, $2, $3, $4)`,
                    [insertedOrder[0].id, line.productId, line.quantity, line.unitPrice.toFixed(2)]
                );
            }
        }
    }
};

const initializeDatabase = async () => {
    const client = await Pool.connect();

    try {
        console.log("Initializing database...");

        await client.query("BEGIN");

        await client.query(schema);
        await seed(client);

        await client.query("COMMIT");

        console.log("Database initialized successfully!");
    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Database initialization failed:", error);
        process.exitCode = 1;
    } finally {
        client.release();
        await Pool.end();
    }
};

initializeDatabase();
