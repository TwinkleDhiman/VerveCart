const { asyncHandler } = require('../utils/errors');
const productService = require('../services/product.service');

const getProducts = asyncHandler(async (req, res) => {
  const data = await productService.listProducts(req.query);
  res.status(200).json({ success: true, data });
});

const getProductById = asyncHandler(async (req, res) => {
  const data = await productService.getProductById(req.params.id);
  res.status(200).json({ success: true, data });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    data: { product },
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    data: { product },
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Product deleted successfully.',
  });
});

const createReview = asyncHandler(async (req, res) => {
  const data = await productService.upsertReview(req.user.id, req.params.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Review submitted successfully.',
    data,
  });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createReview,
};
