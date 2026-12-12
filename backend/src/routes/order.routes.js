const express = require('express');
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createOrderSchema, updateOrderStatusSchema } = require('../validations/commerce.validation');

const router = express.Router();

router.use(authenticate);
router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/', orderController.getOrders);
router.get('/:id', orderController.getOrderById);
router.patch('/:id/status', validate(updateOrderStatusSchema), orderController.updateOrderStatus);

module.exports = router;
