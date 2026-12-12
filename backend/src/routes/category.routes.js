const express = require('express');
const categoryController = require('../controllers/category.controller');
const { authenticate, requireAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { categorySchema } = require('../validations/catalog.validation');

const router = express.Router();

router.get('/', categoryController.getCategories);
router.post('/', authenticate, requireAdmin, validate(categorySchema), categoryController.createCategory);
router.put('/:id', authenticate, requireAdmin, validate(categorySchema.partial()), categoryController.updateCategory);
router.delete('/:id', authenticate, requireAdmin, categoryController.deleteCategory);

module.exports = router;
