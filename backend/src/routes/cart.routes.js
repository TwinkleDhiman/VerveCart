const express = require('express');
const cartController = require('../controllers/cart.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { addCartItemSchema, updateCartItemSchema } = require('../validations/commerce.validation');

const router = express.Router();

router.use(authenticate);
router.get('/', cartController.getCart);
router.post('/', validate(addCartItemSchema), cartController.addToCart);
router.put('/:itemId', validate(updateCartItemSchema), cartController.updateCartItem);
router.delete('/:itemId', cartController.removeCartItem);

module.exports = router;
