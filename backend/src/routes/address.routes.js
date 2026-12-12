const express = require('express');
const addressController = require('../controllers/address.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { addressSchema } = require('../validations/commerce.validation');

const router = express.Router();

router.use(authenticate);
router.get('/', addressController.getAddresses);
router.post('/', validate(addressSchema), addressController.createAddress);
router.put('/:id', validate(addressSchema.partial()), addressController.updateAddress);
router.delete('/:id', addressController.deleteAddress);

module.exports = router;
