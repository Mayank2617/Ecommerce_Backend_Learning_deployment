const crypto = require('crypto');
const { Order, OrderItem, CartItem, Product, Address, User, sequelize } = require('../models');
const ApiError = require('../utils/ApiError');
const razorpay = require('../config/razorpay');
const env = require('../config/env');
const { sendOrderStatusEmail } = require('../utils/emailSender');

const createOrder = async (userId, { addressId, items }) => {
  const address = await Address.findOne({ where: { id: addressId, userId } });
  if (!address) {
    throw new ApiError(404, 'Address not found');
  }

  let orderItems = [];

  if (items && items.length > 0) {
    orderItems = items;
  } else {
    const cartItems = await CartItem.findAll({ where: { userId } });

    if (cartItems.length === 0) {
      throw new ApiError(400, 'Cart is empty. Add items before checkout.');
    }

    orderItems = cartItems.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));
  }

  
  let totalAmount = 0;
  const validatedItems = [];

  for (const item of orderItems) {
    const product = await Product.findByPk(item.productId);

    if (!product) {
      throw new ApiError(404, `Product with ID ${item.productId} not found`);
    }
    if (!product.isVisible) {
      throw new ApiError(400, `Product "${product.name}" is currently unavailable`);
    }
    if (product.stock < item.quantity) {
      throw new ApiError(400, `Insufficient stock for "${product.name}". Available: ${product.stock}`);
    }

    const itemTotal = parseFloat(product.price) * item.quantity;
    totalAmount += itemTotal;

    validatedItems.push({
      productId: product.id,
      quantity: item.quantity,
      price: parseFloat(product.price),
    });
  }

  totalAmount = parseFloat(totalAmount.toFixed(2));


  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(totalAmount * 100),
    currency: 'INR',
    receipt: `order_${Date.now()}`,
  });

  
  const order = await sequelize.transaction(async (t) => {
    const newOrder = await Order.create(
      {
        userId,
        addressId,
        totalAmount,
        status: 'pending',
        paymentId: razorpayOrder.id, 
        paymentStatus: 'pending',
      },
      { transaction: t }
    );

    const orderItemsData = validatedItems.map((item) => ({
      orderId: newOrder.id,
      productId: item.productId,
      quantity: item.quantity,
      price: item.price,
    }));

    await OrderItem.bulkCreate(orderItemsData, { transaction: t });

    return newOrder;
  });

  return {
    message: 'Order created. Complete payment to confirm.',
    order: {
      id: order.id,
      totalAmount: order.totalAmount,
      status: order.status,
    },
    razorpayOrder: {
      id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: env.RAZORPAY_KEY_ID, 
    },
  };
};


const verifyPayment = async (userId, { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId }) => {
  const order = await Order.findOne({
    where: { id: orderId, userId },
    include: [{ model: OrderItem, as: 'items' }],
  });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.paymentStatus === 'paid') {
    throw new ApiError(400, 'Payment already verified for this order');
  }

  const body = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSignature = crypto
    .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    await order.update({ paymentStatus: 'failed' });
    throw new ApiError(400, 'Payment verification failed. Invalid signature.');
  }

  await sequelize.transaction(async (t) => {
    await order.update(
      {
        paymentId: razorpay_payment_id,
        paymentStatus: 'paid',
        status: 'confirmed',
      },
      { transaction: t }
    );

    for (const item of order.items) {
      await Product.decrement('stock', {
        by: item.quantity,
        where: { id: item.productId },
        transaction: t,
      });
    }

    await CartItem.destroy({ where: { userId }, transaction: t });
  });

  const user = await User.findByPk(userId);
  try {
    await sendOrderStatusEmail(user.email, order.id, 'confirmed');
  } catch (emailError) {
    console.error('Failed to send order confirmation email:', emailError.message);
  }

  return {
    message: 'Payment verified successfully. Order confirmed!',
    order: {
      id: order.id,
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentId: razorpay_payment_id,
    },
  };
};


const getUserOrders = async (userId, query) => {
  const { page = 1, limit = 10, status } = query;
  const offset = (page - 1) * limit;

  const whereConditions = { userId };
  if (status) {
    whereConditions.status = status;
  }

  const { count, rows: orders } = await Order.findAndCountAll({
    where: whereConditions,
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'imageUrl', 'price'] }],
      },
      {
        model: Address,
        as: 'address',
      },
    ],
    order: [['createdAt', 'DESC']],
    limit: parseInt(limit),
    offset: parseInt(offset),
  });

  return {
    orders,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(count / limit),
      totalItems: count,
      itemsPerPage: parseInt(limit),
    },
  };
};


const getOrderById = async (orderId, userId, isAdmin) => {
  const whereConditions = { id: orderId };

  if (!isAdmin) {
    whereConditions.userId = userId;
  }

  const order = await Order.findOne({
    where: whereConditions,
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'imageUrl', 'price', 'category'] }],
      },
      { model: Address, as: 'address' },
      { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] },
    ],
  });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  return order;
};


const getAllOrders = async (query) => {
  const { page = 1, limit = 10, status } = query;
  const offset = (page - 1) * limit;

  const whereConditions = {};
  if (status) {
    whereConditions.status = status;
  }

  const { count, rows: orders } = await Order.findAndCountAll({
    where: whereConditions,
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'imageUrl'] }],
      },
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
      { model: Address, as: 'address' },
    ],
    order: [['createdAt', 'DESC']],
    limit: parseInt(limit),
    offset: parseInt(offset),
  });

  return {
    orders,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(count / limit),
      totalItems: count,
      itemsPerPage: parseInt(limit),
    },
  };
};


const updateOrderStatus = async (orderId, status) => {
  const order = await Order.findByPk(orderId, {
    include: [{ model: User, as: 'user', attributes: ['id', 'email'] }],
  });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.paymentStatus !== 'paid' && status !== 'cancelled') {
    throw new ApiError(400, 'Cannot update status. Payment not yet completed.');
  }

  await order.update({ status });

  try {
    await sendOrderStatusEmail(order.user.email, order.id, status);
  } catch (emailError) {
    console.error('Failed to send order status email:', emailError.message);
  }

  return {
    message: `Order status updated to ${status}`,
    order: {
      id: order.id,
      status: order.status,
    },
  };
};

module.exports = {
  createOrder,
  verifyPayment,
  getUserOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
