const { asyncHandler } = require('../utils/errors');
const couponService = require('../services/coupon.service');

const validateCoupon = asyncHandler(async (req, res) => {
  const result = await couponService.validateCouponForUser(
    req.user?.id,
    req.body.code,
    req.body.subtotal
  );
  res.status(200).json({
    success: true,
    message: `Coupon ${result.coupon.code} applied!`,
    data: result,
  });
});

const getActiveCoupons = asyncHandler(async (_req, res) => {
  const coupons = await couponService.listActiveCoupons();
  res.status(200).json({
    success: true,
    data: { coupons },
  });
});

module.exports = { validateCoupon, getActiveCoupons };
