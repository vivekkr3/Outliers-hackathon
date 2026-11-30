const test = require('node:test');
const assert = require('node:assert/strict');
const { validateApplicationData, getRequiredDocuments } = require('../src/services/validationService');

test('Validation Service: Service Tier Requirements', () => {
  const standardDocs = getRequiredDocuments('STANDARD');
  assert.deepEqual(standardDocs, ['IDENTITY_PROOF', 'ADDRESS_PROOF']);

  const premiumDocs = getRequiredDocuments('PREMIUM');
  assert.deepEqual(premiumDocs, ['IDENTITY_PROOF', 'ADDRESS_PROOF', 'INCOME_PROOF']);
});

test('Validation Service: Detects Missing Mandatory Fields', () => {
  const app = {
    fullName: '',
    email: 'bad-email',
    phone: '123',
    address: 'sh',
    serviceType: 'STANDARD'
  };

  const result = validateApplicationData(app, []);
  assert.equal(result.isComplete, false);
  assert.ok(result.missingFields.includes('fullName'));
  assert.ok(result.invalidFields.includes('email'));
  assert.ok(result.invalidFields.includes('phone'));
  assert.ok(result.invalidFields.includes('address'));
  assert.equal(result.completed, 1); // only serviceType is valid
  assert.equal(result.completenessScore, 14);
});

test('Validation Service: Standard Tier Completeness with Valid Fields and Docs', () => {
  const app = {
    fullName: 'Alex Sample',
    email: 'alex@example.com',
    phone: '9876543210',
    address: '21 Sample Street, City',
    serviceType: 'STANDARD'
  };

  const docs = [
    { documentType: 'IDENTITY_PROOF', originalName: 'id.pdf' },
    { documentType: 'ADDRESS_PROOF', originalName: 'bill.pdf' }
  ];

  const result = validateApplicationData(app, docs);
  assert.equal(result.isComplete, true);
  assert.equal(result.completenessScore, 100);
  assert.equal(result.missingFields.length, 0);
  assert.equal(result.missingDocuments.length, 0);
});

test('Validation Service: Premium Tier Requires Income Proof (75% -> 100%)', () => {
  const app = {
    fullName: 'Alex Sample',
    email: 'alex@example.com',
    phone: '9876543210',
    address: '21 Sample Street, City',
    serviceType: 'PREMIUM'
  };

  // Only 2 docs uploaded for Premium (missing INCOME_PROOF)
  const partialDocs = [
    { documentType: 'IDENTITY_PROOF', originalName: 'id.pdf' },
    { documentType: 'ADDRESS_PROOF', originalName: 'bill.pdf' }
  ];

  const partialResult = validateApplicationData(app, partialDocs);
  assert.equal(partialResult.isComplete, false);
  assert.ok(partialResult.missingDocuments.includes('INCOME_PROOF'));
  // 5 fields + 2 docs valid = 7 out of 8 total = 88%
  assert.equal(partialResult.completed, 7);
  assert.equal(partialResult.total, 8);

  // Now add INCOME_PROOF
  const completeDocs = [
    ...partialDocs,
    { documentType: 'INCOME_PROOF', originalName: 'salary.pdf' }
  ];

  const completeResult = validateApplicationData(app, completeDocs);
  assert.equal(completeResult.isComplete, true);
  assert.equal(completeResult.completenessScore, 100);
});
