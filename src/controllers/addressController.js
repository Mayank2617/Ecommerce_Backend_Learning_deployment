const addressService = require('../services/addressService');
const asyncHandler = require('../utils/asyncHandler');

const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await addressService.getAddresses(req.user.id);
  res.status(200).json({ success: true, addresses });
});

const addAddress = asyncHandler(async (req, res) => {
  const address = await addressService.addAddress(req.user.id, req.body);
  res.status(201).json({ success: true, message: 'Address added successfully', address });
});

const updateAddress = asyncHandler(async (req, res) => {
  const address = await addressService.updateAddress(req.user.id, req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Address updated successfully', address });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const result = await addressService.deleteAddress(req.user.id, req.params.id);
  res.status(200).json({ success: true, ...result });
});

const setDefaultAddress = asyncHandler(async (req, res) => {
  const result = await addressService.setDefaultAddress(req.user.id, req.params.id);
  res.status(200).json({ success: true, ...result });
});

module.exports = {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};
