const { Address, sequelize } = require('../models');
const ApiError = require('../utils/ApiError');

const getAddresses = async (userId) => {
  const addresses = await Address.findAll({
    where: { userId },
    order: [['isDefault', 'DESC'], ['createdAt', 'DESC']],
  });

  return addresses;
};

const addAddress = async (userId, addressData) => {
  const addressCount = await Address.count({ where: { userId } });
  if (addressCount === 0) {
    addressData.isDefault = true;
  }
  if (addressData.isDefault) {
    await Address.update({ isDefault: false }, { where: { userId } });
  }
  const address = await Address.create({ ...addressData, userId });
  return address;
};


const updateAddress = async (userId, addressId, updateData) => {
  const address = await Address.findOne({
    where: { id: addressId, userId },
  });

  if (!address) {
    throw new ApiError(404, 'Address not found');
  }

  if (updateData.isDefault) {
    await Address.update({ isDefault: false }, { where: { userId } });
  }

  await address.update(updateData);
  return address;
};


const deleteAddress = async (userId, addressId) => {
  const address = await Address.findOne({
    where: { id: addressId, userId },
  });

  if (!address) {
    throw new ApiError(404, 'Address not found');
  }

  const wasDefault = address.isDefault;
  await address.destroy();
  if (wasDefault) {
    const nextAddress = await Address.findOne({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });

    if (nextAddress) {
      await nextAddress.update({ isDefault: true });
    }
  }

  return { message: 'Address deleted successfully' };
};


const setDefaultAddress = async (userId, addressId) => {
  const address = await Address.findOne({
    where: { id: addressId, userId },
  });

  if (!address) {
    throw new ApiError(404, 'Address not found');
  }

  await sequelize.transaction(async (t) => {
    await Address.update(
      { isDefault: false },
      { where: { userId }, transaction: t }
    );
    await address.update({ isDefault: true }, { transaction: t });
  });

  return { message: 'Default address updated', address };
};

module.exports = {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};
