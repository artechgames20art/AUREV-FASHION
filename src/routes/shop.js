// AUREV FASHION — public storefront routes
const express = require('express');
const router = express.Router();
const db = require('../db');

// Home
router.get('/', (req, res) => {
  const featured = db.getProducts({ featured: true });
  const newArrivals = db.getProducts({ limit: 8 });
  const byCat = (cat) => db.getProducts({ category: cat, limit: 4 });
  const sections = [
    { key: 'hoodies', title: 'Hoodies Collection', cat: 'Hoodies' },
    { key: 'jackets', title: 'Jackets Collection', cat: 'Jackets' },
    { key: 'sweatshirts', title: 'Sweatshirts Collection', cat: 'Sweatshirts' },
    { key: 'varsity', title: "Men's Varsity Collection", cat: 'Varsity Jackets' },
    { key: 'winter', title: 'Winter Collection', cat: 'Windbreaker Jackets' },
  ];
  // Winter collection = windbreakers + jackets
  const winter = db.getProducts({ category: 'Windbreaker Jackets' }).concat(db.getProducts({ category: 'Jackets' })).slice(0, 4);
  res.render('pages/home', {
    title: 'AUREV FASHION — Only For Millionaires',
    featured, newArrivals, byCat, sections, winter,
  });
});

// Category / collection pages
router.get('/shop/:category', (req, res) => {
  const cat = req.params.category;
  const categories = db.getCategories().map(c => ({ slug: c.slug, name: c.name }));
  const valid = categories.find(c => c.slug === cat) || categories.find(c => c.name.toLowerCase().replace(/[^a-z]+/g, '-') === cat);
  let products = db.getProducts({ category: valid ? valid.name : cat });
  if (!products.length) products = db.getProducts({ category: cat });
  const heading = valid ? valid.name : cat.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  res.render('pages/collection', {
    title: `${heading} — AUREV FASHION`,
    heading, products, activeCategory: valid ? valid.name : cat,
  });
});

// All products
router.get('/shop', (req, res) => {
  const q = (req.query.q || '').trim();
  const cat = req.query.category || '';
  let products = db.getProducts({ search: q || undefined, category: cat || undefined });
  res.render('pages/collection', {
    title: 'All Products — AUREV FASHION',
    heading: 'Explore All Products',
    products, activeCategory: cat, search: q, isAll: true,
  });
});

// Search
router.get('/search', (req, res) => {
  const q = (req.query.q || '').trim();
  const products = q ? db.getProducts({ search: q }) : [];
  res.render('pages/collection', {
    title: `Search — AUREV FASHION`,
    heading: q ? `Results for “${q}”` : 'Search Products',
    products, activeCategory: '', search: q,
  });
});

// Product detail
router.get('/product/:slug', (req, res) => {
  const product = db.getProductBySlug(req.params.slug);
  if (!product) return res.status(404).render('pages/404', { title: 'Product Not Found' });
  const related = db.getProducts({ category: product.category })
    .filter(p => p.slug !== product.slug).slice(0, 4);
  res.render('pages/product', {
    title: `${product.name} — AUREV FASHION`, product, related,
  });
});

// Static pages
router.get('/about', (req, res) => res.render('pages/about', { title: 'About Us — AUREV FASHION' }));
router.get('/contact', (req, res) => res.render('pages/contact', { title: 'Contact Us — AUREV FASHION' }));
router.get('/privacy', (req, res) => res.render('pages/privacy', { title: 'Privacy Policy — AUREV FASHION' }));
router.get('/terms', (req, res) => res.render('pages/terms', { title: 'Terms & Conditions — AUREV FASHION' }));

module.exports = router;
