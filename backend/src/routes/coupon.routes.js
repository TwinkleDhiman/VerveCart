const express = require('express');
const couponController = require('../controllers/coupon.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { validateCouponSchema } = require('../validations/commerce.validation');

const router = express.Router();

router.get('/', couponController.getActiveCoupons);
router.post('/validate', authenticate, validate(validateCouponSchema), couponController.validateCoupon);

module.exports = router;
