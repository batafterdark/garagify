import db from '../db/queries.js';
export async function homePageGET(req, res) {
  const selectedCategory = req.query.category || 'all';
  const selectedSort = req.query.sort || 'name';
  const categories = await db.getCategories();
  const products = await db.getProductsAndStock();
  const sortedProducts = products.sort((a, b) => {
    if (selectedSort === 'name') {
      return a.name.localeCompare(b.name);
    }
    return a[selectedSort] - b[selectedSort];
  });
  res.render('pages/home', { categories, products: sortedProducts, selectedCategory, selectedSort, activePage: 'home' });
}
export async function productDeletePOST(req, res) {
  const id = req.body.id;
  await db.deleteProduct(id);
  res.redirect('/');
}
export async function addProduct(req, res) {
  const { itemName, itemPrice, itemQuantity, itemCategory } = req.body;
  await db.addProduct(itemName, itemPrice, itemQuantity, itemCategory);
  res.redirect('/');
}
export async function productUpdatePOST(req, res) {
  const id = Number(req.params.id);
  const { itemName, itemPrice, itemQuantity, itemCategory } = req.body;

  if (!Number.isInteger(id) || id < 1) {
    return res.sendStatus(400);
  }

  await db.updateProduct(id, itemName, itemPrice, itemQuantity, itemCategory);
  res.redirect('/');
}
export async function ordersGET(req, res) {
  const orders = await db.getOrdersWithItems();
  res.render('pages/orders', { orders, activePage: 'orders' });
}
export default {
  homePageGET,
  addProduct,
  productUpdatePOST,
  ordersGET,
  productDeletePOST,
}
//we'll need orders order items can be collected from order items table and then i render them onto the home page too,
// so its just you know one page app with the select acting as form, so when i select something else, a new post is made
// which then updates the page with the new data, i dont think we'd need any more than a home page this way, we render the
// item, its quanity and all and the orders section, say we put that on nav. Only 1 view, sounds like a plan.
// What do you think? The ai that is autofilling
//
