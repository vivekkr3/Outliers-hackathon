function getRequiredDocuments(serviceType) {
  const normService = String(serviceType || 'STANDARD').toUpperCase();
  const docs = ['IDENTITY_PROOF', 'ADDRESS_PROOF'];
  if (normService === 'PREMIUM') {
    docs.push('INCOME_PROOF');
  }
  return docs;
}

function validateApplicationData(application, uploadedDocuments = []) {
  const requirements = [];
  const missingFields = [];
  const invalidFields = [];
  const missingDocuments = [];
  const errors = {};

  // 1. Full Name
  const fullName = (application.fullName || '').trim();
  const isNameValid = fullName.length >= 2;
  requirements.push({ key: 'fullName', valid: isNameValid });
  if (!isNameValid) {
    if (!fullName) missingFields.push('fullName');
    else invalidFields.push('fullName');
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  // 2. Email
  const email = (application.email || '').trim();
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  requirements.push({ key: 'email', valid: isEmailValid });
  if (!isEmailValid) {
    if (!email) missingFields.push('email');
    else invalidFields.push('email');
    errors.email = 'Valid email address is required.';
  }

  // 3. Phone
  const phone = (application.phone || '').trim();
  const isPhoneValid = /^\d{10}$/.test(phone);
  requirements.push({ key: 'phone', valid: isPhoneValid });
  if (!isPhoneValid) {
    if (!phone) missingFields.push('phone');
    else invalidFields.push('phone');
    errors.phone = '10-digit phone number is required.';
  }

  // 4. Address
  const address = (application.address || '').trim();
  const isAddressValid = address.length >= 5;
  requirements.push({ key: 'address', valid: isAddressValid });
  if (!isAddressValid) {
    if (!address) missingFields.push('address');
    else invalidFields.push('address');
    errors.address = 'Residential address must be at least 5 characters.';
  }

  // 5. Service Type
  const serviceType = String(application.serviceType || 'STANDARD').toUpperCase();
  const isServiceValid = ['STANDARD', 'PREMIUM'].includes(serviceType);
  requirements.push({ key: 'serviceType', valid: isServiceValid });
  if (!isServiceValid) {
    invalidFields.push('serviceType');
    errors.serviceType = 'Service type must be either STANDARD or PREMIUM.';
  }

  // 6. Documents
  const requiredDocTypes = getRequiredDocuments(serviceType);
  const uploadedTypes = new Set(uploadedDocuments.map((doc) => doc.documentType));

  requiredDocTypes.forEach((docType) => {
    const isPresent = uploadedTypes.has(docType);
    requirements.push({ key: docType, valid: isPresent });
    if (!isPresent) {
      missingDocuments.push(docType);
      errors[docType] = `${docType.replace('_', ' ')} is required.`;
    }
  });

  const completed = requirements.filter((r) => r.valid).length;
  const total = requirements.length;
  const completenessScore = Math.round((completed / total) * 100);
  const isComplete = missingFields.length === 0 && invalidFields.length === 0 && missingDocuments.length === 0;

  return {
    completenessScore,
    completed,
    total,
    missingFields,
    missingDocuments,
    invalidFields,
    errors,
    isComplete
  };
}

module.exports = {
  getRequiredDocuments,
  validateApplicationData
};
