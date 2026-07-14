const productService = require('../services/productService');
const asyncHandler = require('../utils/asyncHandler');


const getAllProducts = asyncHandler(async (req, res) => {
  const isAdmin = req.user && req.user.role === 'admin';
  const result = await productService.getAllProducts(req.query, isAdmin);

  res.status(200).json({ success: true, ...result });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  res.status(200).json({ success: true, product });
});

const createProduct = asyncHandler(async (req, res) => {
  const productData = { ...req.body };

  if (req.file) {
    productData.imageUrl = `/uploads/products/${req.file.filename}`;
  }

  const product = await productService.createProduct(productData);
  res.status(201).json({ success: true, message: 'Product created successfully', product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };

  if (req.file) {
    updateData.imageUrl = `/uploads/products/${req.file.filename}`;
  }

  const product = await productService.updateProduct(req.params.id, updateData);
  res.status(200).json({ success: true, message: 'Product updated successfully', product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const result = await productService.deleteProduct(req.params.id);
  res.status(200).json({ success: true, ...result });
});

const updateVisibility = asyncHandler(async (req, res) => {
  const product = await productService.updateVisibility(req.params.id, req.body.isVisible);
  res.status(200).json({ success: true, message: 'Visibility updated', product });
});

const updateStock = asyncHandler(async (req, res) => {
  const product = await productService.updateStock(req.params.id, req.body.stock);
  res.status(200).json({ success: true, message: 'Stock updated', product });
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await productService.getCategories();
  res.status(200).json({ success: true, categories });
});

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateVisibility,
  updateStock,
  getCategories,
};
