const { Op } = require('sequelize');
const { Product } = require('../models');
const ApiError = require('../utils/ApiError');


const getAllProducts = async (query, isAdmin = false) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    category = '',
    sortBy = 'createdAt',
    sortOrder = 'DESC',
  } = query;

  const offset = (page - 1) * limit;


  const whereConditions = { isDeleted: false };

  if (!isAdmin) {
    whereConditions.isVisible = true;
  }


  if (search) {
    whereConditions.name = { [Op.iLike]: `%${search}%` };
  }

  
  if (category) {
    whereConditions.category = category;
  }

  const { count, rows: products } = await Product.findAndCountAll({
    where: whereConditions,
    order: [[sortBy, sortOrder.toUpperCase()]],
    limit: parseInt(limit),
    offset: parseInt(offset),
  });

  return {
    products,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(count / limit),
      totalItems: count,
      itemsPerPage: parseInt(limit),
    },
  };
};


const getProductById = async (id) => {
  const product = await Product.findByPk(id);

  if (!product || product.isDeleted) {
    throw new ApiError(404, 'Product not found');
  }

  return product;
};


const createProduct = async (productData) => {
  const product = await Product.create(productData);
  return product;
};


const updateProduct = async (id, updateData) => {
  const product = await Product.findByPk(id);

  if (!product || product.isDeleted) {
    throw new ApiError(404, 'Product not found');
  }

  await product.update(updateData);
  return product;
};


const deleteProduct = async (id) => {
  const product = await Product.findByPk(id);

  if (!product || product.isDeleted) {
    throw new ApiError(404, 'Product not found');
  }

  await product.update({ isDeleted: true, isVisible: false });
  return { message: 'Product deleted successfully' };
};


const updateVisibility = async (id, isVisible) => {
  const product = await Product.findByPk(id);

  if (!product || product.isDeleted) {
    throw new ApiError(404, 'Product not found');
  }

  await product.update({ isVisible });
  return product;
};


const updateStock = async (id, stock) => {
  const product = await Product.findByPk(id);

  if (!product || product.isDeleted) {
    throw new ApiError(404, 'Product not found');
  }

  await product.update({ stock });
  return product;
};


const getCategories = async () => {
  const categories = await Product.findAll({
    attributes: ['category'],
    where: { isVisible: true, isDeleted: false, category: { [Op.ne]: null } },
    group: ['category'],
    order: [['category', 'ASC']],
  });

  return categories.map((c) => c.category);
};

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
