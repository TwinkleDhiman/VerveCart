const prisma = require('../config/prisma');
const { AppError, asyncHandler } = require('../utils/errors');

const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await prisma.address.findMany({
    where: { userId: req.user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
  res.status(200).json({ success: true, data: { addresses } });
});

const createAddress = asyncHandler(async (req, res) => {
  const address = await prisma.$transaction(async (tx) => {
    if (req.body.isDefault) {
      await tx.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }

    const existingCount = await tx.address.count({ where: { userId: req.user.id } });
    return tx.address.create({
      data: {
        ...req.body,
        userId: req.user.id,
        isDefault: req.body.isDefault || existingCount === 0,
      },
    });
  });

  res.status(201).json({
    success: true,
    message: 'Address saved successfully.',
    data: { address },
  });
});

const updateAddress = asyncHandler(async (req, res) => {
  const existing = await prisma.address.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.user.id) {
    throw new AppError('Address not found.', 404);
  }

  const address = await prisma.$transaction(async (tx) => {
    if (req.body.isDefault) {
      await tx.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }
    return tx.address.update({
      where: { id: req.params.id },
      data: req.body,
    });
  });

  res.status(200).json({
    success: true,
    message: 'Address updated.',
    data: { address },
  });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const existing = await prisma.address.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.user.id) {
    throw new AppError('Address not found.', 404);
  }

  await prisma.address.delete({ where: { id: req.params.id } });
  res.status(200).json({ success: true, message: 'Address deleted.' });
});

module.exports = { getAddresses, createAddress, updateAddress, deleteAddress };
