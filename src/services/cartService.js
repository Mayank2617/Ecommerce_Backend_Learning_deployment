const { CartItem, Product } = require('../models');
const ApiError = require('../utils/ApiError');


const getCart = async (userId) => {
  const cartItems = await CartItem.findAll({
    where: { userId },
    include: [
      {
        model: Product,
        as: 'product',
        attributes: ['id', 'name', 'price', 'stock', 'imageUrl', 'isVisible'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  let totalAmount = 0;
  const items = cartItems.map((item) => {
    const itemTotal = parseFloat(item.product.price) * item.quantity;
    totalAmount += itemTotal;
    return item;
  });

  return {
    items,
    totalAmount: parseFloat(totalAmount.toFixed(2)),
    totalItems: items.length,
  };
};

const addToCart = async (userId, { productId, quantity = 1 }) => {
  const product = await Product.findByPk(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  if (!product.isVisible) {
    throw new ApiError(400, 'This product is currently unavailable');
  }

  if (product.stock < quantity) {
    throw new ApiError(400, `Only ${product.stock} items available in stock`);
  }

  const existingItem = await CartItem.findOne({
    where: { userId, productId },
  });

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;

    if (newQuantity > product.stock) {
      throw new ApiError(400, `Cannot add more. Only ${product.stock} items available in stock`);
    }

    await existingItem.update({ quantity: newQuantity });
    return { message: 'Cart item quantity updated', cartItem: existingItem };
  }

  const cartItem = await CartItem.create({ userId, productId, quantity });
  return { message: 'Product added to cart', cartItem };
};


const updateCartItem = async (userId, cartItemId, quantity) => {
  const cartItem = await CartItem.findOne({
    where: { id: cartItemId, userId },
  });

  if (!cartItem) {
    throw new ApiError(404, 'Cart item not found');
  }

  const product = await Product.findByPk(cartItem.productId);
  if (quantity > product.stock) {
    throw new ApiError(400, `Only ${product.stock} items available in stock`);
  }

  await cartItem.update({ quantity });
  return { message: 'Cart item updated', cartItem };
};

const removeCartItem = async (userId, cartItemId) => {
  const cartItem = await CartItem.findOne({
    where: { id: cartItemId, userId },
  });

  if (!cartItem) {
    throw new ApiError(404, 'Cart item not found');
  }

  await cartItem.destroy();
  return { message: 'Item removed from cart' };
};


const clearCart = async (userId) => {
  await CartItem.destroy({ where: { userId } });
  return { message: 'Cart cleared' };
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
