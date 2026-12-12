const express = require('express');
const adminController = require('../controllers/admin.controller');
const { authenticate, requireAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { updateUserRoleSchema } = require('../validations/commerce.validation');

const router = express.Router();

router.use(authenticate, requireAdmin);
router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.getUsers);
router.patch('/users/:id/role', validate(updateUserRoleSchema), adminController.updateUserRole);
router.get('/orders', adminController.getOrders);
router.get('/products', adminController.getProducts);

module.exports = router;
