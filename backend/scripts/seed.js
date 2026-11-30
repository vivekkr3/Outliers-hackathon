require('dotenv').config();
const { connectDB, disconnectDB } = require('../src/config/db');
const User = require('../src/models/User');
const Application = require('../src/models/Application');
const Document = require('../src/models/Document');
const ApplicationHistory = require('../src/models/ApplicationHistory');
const { generateApplicationId } = require('../src/utils/generateApplicationId');

async function seed() {
  console.log('Seeding OnboardIQ database...');
  await connectDB();

  // Clear existing demo users
  await User.deleteMany({ email: { $in: ['customer@example.com', 'employee@onboardiq.com', 'alex@example.com'] } });

  // 1. Create demo users
  const customerPassword = await User.hashPassword('password123');
  const employeePassword = await User.hashPassword('admin123');

  const customer = await User.create({
    name: 'Demo Customer',
    email: 'customer@example.com',
    passwordHash: customerPassword,
    role: 'CUSTOMER'
  });

  const employee = await User.create({
    name: 'Compliance Officer',
    email: 'employee@onboardiq.com',
    passwordHash: employeePassword,
    role: 'EMPLOYEE'
  });

  console.log('Created Users:');
  console.log(' - Customer: customer@example.com / password123');
  console.log(' - Employee: employee@onboardiq.com / admin123');

  // 2. Create sample applications
  const sampleApp1 = await Application.create({
    applicationId: generateApplicationId(),
    userId: customer._id,
    fullName: 'Alex Sample',
    email: 'customer@example.com',
    phone: '9876543210',
    address: '21 Sample Street, Demo City',
    serviceType: 'PREMIUM',
    status: 'NEEDS_CORRECTION',
    completenessScore: 75,
    missingFields: [],
    missingDocuments: ['INCOME_PROOF'],
    invalidFields: [],
    employeeFeedback: 'Please provide official proof of income (e.g. salary slip or tax return) for the Premium tier.',
    reviewedBy: employee._id
  });

  await ApplicationHistory.create({
    applicationId: sampleApp1._id,
    previousStatus: 'SUBMITTED',
    newStatus: 'NEEDS_CORRECTION',
    changedBy: employee._id,
    actorRole: 'EMPLOYEE',
    remarks: 'Please provide official proof of income for the Premium tier.'
  });

  // Attach sample documents
  await Document.create([
    {
      applicationId: sampleApp1._id,
      documentType: 'IDENTITY_PROOF',
      originalName: 'passport_alex.pdf',
      cloudinaryPublicId: 'onboardiq/demo_passport_id',
      resourceType: 'raw',
      deliveryType: 'authenticated',
      format: 'pdf',
      fileSize: 1024 * 450
    },
    {
      applicationId: sampleApp1._id,
      documentType: 'ADDRESS_PROOF',
      originalName: 'utility_bill_june.png',
      cloudinaryPublicId: 'onboardiq/demo_utility_bill',
      resourceType: 'image',
      deliveryType: 'authenticated',
      format: 'png',
      fileSize: 1024 * 720
    }
  ]);

  // Complete approved application
  const sampleApp2 = await Application.create({
    applicationId: generateApplicationId(),
    userId: customer._id,
    fullName: 'Jordan Morgan',
    email: 'jordan@example.com',
    phone: '9123456780',
    address: '42 High Street, Metrotown',
    serviceType: 'STANDARD',
    status: 'APPROVED',
    completenessScore: 100,
    missingFields: [],
    missingDocuments: [],
    invalidFields: [],
    reviewedBy: employee._id,
    submittedAt: new Date(Date.now() - 86400000)
  });

  await ApplicationHistory.create({
    applicationId: sampleApp2._id,
    previousStatus: 'SUBMITTED',
    newStatus: 'APPROVED',
    changedBy: employee._id,
    actorRole: 'EMPLOYEE',
    remarks: 'All documents verified. Application approved.'
  });

  console.log('Sample applications seeded successfully!');
  await disconnectDB();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
