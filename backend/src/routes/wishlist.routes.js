const express = require('express');
const wishlistController = require('../controllers/wishlist.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { wishlistSchema } = require('../validations/commerce.validation');

const router = express.Router();

router.use(authenticate);
router.get('/', wishlistController.getWishlist);
router.post('/', validate(wishlistSchema), wishlistController.addToWishlist);
router.delete('/:productId', wishlistController.removeFromWishlist);

module.exports = router;
