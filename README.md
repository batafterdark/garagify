# Garagify

A small inventory app for tracking products, stock, and orders. Built with Express, EJS, and PostgreSQL.

## Features

- Product list with category filtering and sorting by name, price, or stock
- Add, edit, and delete products (delete marks a product inactive instead of removing the row)
- Stock quantity kept alongside each product
- Orders page showing each order's items, quantities, unit prices, and total
- Seed script with 10 categories, 49 products, and 7 orders

## Stack

- Node.js (ES modules)
- Express 5
- EJS
- PostgreSQL (`pg`)
- dotenv

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   DATABASE_URL=postgres://user:password@host:5432/dbname
   ```

3. Create the tables and seed them:

   ```bash
   node db/populateDB.js
   ```

4. Start the server:

   ```bash
   node index.js
   ```

The app runs at <http://localhost:3000>.

## Project layout

```
index.js              Express app setup
routers/router.js     Routes
controllers/          Request handlers
db/pool.js            Postgres pool and .env loading
db/queries.js         SQL queries
db/populateDB.js      Schema and seed data
views/                EJS pages and partials
public/styles.css     Styles
```
