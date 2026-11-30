const crypto = require('crypto');

function generateApplicationId() {
  const year = new Date().getFullYear();
  const randomSuffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `APP-${year}-${randomSuffix}`;
}

module.exports = { generateApplicationId };
