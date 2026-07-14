const express = require('express');
const router = express.Router();
const productController = require('../../controllers/productController');
const { authenticate, authorize } = require('../../middleware/authMiddleware');
const { validate, validateQuery } = require('../../middleware/validateMiddleware');
const { uploadProductImage } = require('../../middleware/uploadMiddleware');
const {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  updateStockSchema,
  updateVisibilitySchema,
} = require('../../validations/productValidation');

router.get('/categories', productController.getCategories);

router.get('/', (req, res, next) => {
  if (req.headers.authorization) {
    return authenticate(req, res, next);
  }
  next();
}, validateQuery(productQuerySchema), productController.getAllProducts);

router.get('/:id', productController.getProductById);

router.post(
  '/',
  authenticate,
  authorize('admin'),
  uploadProductImage.single('image'),
  validate(createProductSchema),
  productController.createProduct
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  uploadProductImage.single('image'),
  validate(updateProductSchema),
  productController.updateProduct
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  productController.deleteProduct
);

router.patch(
  '/:id/visibility',
  authenticate,
  authorize('admin'),
  validate(updateVisibilitySchema),
  productController.updateVisibility
);

router.patch(
  '/:id/stock',
  authenticate,
  authorize('admin'),
  validate(updateStockSchema),
  productController.updateStock
);

module.exports = router;
