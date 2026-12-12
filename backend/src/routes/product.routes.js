const express = require('express');
const productController = require('../controllers/product.controller');
const { authenticate, requireAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  productBodySchema,
  productUpdateSchema,
  reviewSchema,
} = require('../validations/catalog.validation');

const router = express.Router();

router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);
router.post('/', authenticate, requireAdmin, validate(productBodySchema), productController.createProduct);
router.put('/:id', authenticate, requireAdmin, validate(productUpdateSchema), productController.updateProduct);
router.delete('/:id', authenticate, requireAdmin, productController.deleteProduct);
router.post('/:id/reviews', authenticate, validate(reviewSchema), productController.createReview);

module.exports = router;
