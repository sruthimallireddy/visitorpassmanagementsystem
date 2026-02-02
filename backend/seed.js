import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Visitor from './models/Visitor.js';
import Appointment from './models/Appointment.js';
import Pass from './models/Pass.js';
import CheckLog from './models/CheckLog.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/visitor_pass_db');
    console.log('✓ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Visitor.deleteMany({});
    await Appointment.deleteMany({});
    await Pass.deleteMany({});
    await CheckLog.deleteMany({});
    console.log('✓ Cleared existing data');

    // Create demo users
    // Create demo users (password is hashed by pre-save middleware)
    const users = await User.create([
      {
        fullName: 'Admin User',
        email: 'admin@test.com',
        password: 'password123',
        phone: '9876543210',
        role: 'admin',
        department: 'IT',
        isActive: true
      },
      {
        fullName: 'Employee One',
        email: 'employee1@test.com',
        password: 'password123',
        phone: '9876543211',
        role: 'employee',
        department: 'HR',
        isActive: true
      },
      {
        fullName: 'Employee Two',
        email: 'employee2@test.com',
        password: 'password123',
        phone: '9876543212',
        role: 'employee',
        department: 'Operations',
        isActive: true
      },
      {
        fullName: 'Security Staff',
        email: 'security@test.com',
        password: 'password123',
        phone: '9876543213',
        role: 'security',
        department: 'Security',
        isActive: true
      }
    ]);
    console.log('✓ Created 4 demo users');

    // Create demo visitors
    const visitors = await Visitor.create([
      {
        firstName: 'Rajesh',
        lastName: 'Kumar',
        email: 'rajesh@external.com',
        phone: '9988776655',
        organizationName: 'Tech Solutions',
        purpose: 'Client Meeting',
        hostEmployee: users[1]._id,
        idProofType: 'aadhar',
        idProofNumber: '123456789012',
        vehicleNumber: 'KA-01-AB-1234',
        address: '123 Main St, Bangalore',
        emergencyContact: '9988776654',
        status: 'approved',
        visitDate: new Date('2026-01-25'),
        numberOfVisitors: 1,
        isPreRegistered: true
      },
      {
        firstName: 'Priya',
        lastName: 'Singh',
        email: 'priya@external.com',
        phone: '9988776656',
        organizationName: 'Design Co',
        purpose: 'Project Discussion',
        hostEmployee: users[1]._id,
        idProofType: 'passport',
        idProofNumber: 'P123456',
        vehicleNumber: 'KA-01-AB-5678',
        address: '456 Oak Ave, Bangalore',
        emergencyContact: '9988776657',
        status: 'pending',
        visitDate: new Date('2026-01-26'),
        numberOfVisitors: 1,
        isPreRegistered: true
      },
      {
        firstName: 'Arjun',
        lastName: 'Patel',
        email: 'arjun@external.com',
        phone: '9988776658',
        organizationName: 'Finance Consultants',
        purpose: 'Audit',
        hostEmployee: users[2]._id,
        idProofType: 'driving_license',
        idProofNumber: 'DL123456',
        vehicleNumber: 'KA-01-AB-9012',
        address: '789 Pine Rd, Bangalore',
        emergencyContact: '9988776659',
        status: 'approved',
        visitDate: new Date('2026-01-24'),
        numberOfVisitors: 2,
        isPreRegistered: true
      },
      {
        firstName: 'Sneha',
        lastName: 'Desai',
        email: 'sneha@external.com',
        phone: '9988776660',
        organizationName: 'Marketing Agency',
        purpose: 'Campaign Planning',
        hostEmployee: users[1]._id,
        idProofType: 'pan',
        idProofNumber: 'ABCDE1234F',
        vehicleNumber: null,
        address: '321 Elm St, Bangalore',
        emergencyContact: '9988776661',
        status: 'rejected',
        rejectionReason: 'Schedule conflict',
        visitDate: new Date('2026-01-27'),
        numberOfVisitors: 1,
        isPreRegistered: true
      }
    ]);
    console.log('✓ Created 4 demo visitors');

    // Create demo appointments
    const appointments = await Appointment.create([
      {
        visitorName: `${visitors[0].firstName} ${visitors[0].lastName}`,
        visitorEmail: visitors[0].email,
        visitorPhone: visitors[0].phone,
        hostEmployee: users[1]._id,
        purpose: 'Client Meeting',
        numberOfGuests: 1,
        appointmentDate: new Date('2026-01-25T10:30:00'),
        timeSlot: '10:00-11:00',
        status: 'approved',
        visitorDetails: visitors[0]._id,
        approvalRemark: 'Approved'
      },
      {
        visitorName: `${visitors[1].firstName} ${visitors[1].lastName}`,
        visitorEmail: visitors[1].email,
        visitorPhone: visitors[1].phone,
        hostEmployee: users[1]._id,
        purpose: 'Project Discussion',
        numberOfGuests: 1,
        appointmentDate: new Date('2026-01-26T14:00:00'),
        timeSlot: '14:00-15:00',
        status: 'pending',
        visitorDetails: visitors[1]._id,
        notes: 'Awaiting approval'
      },
      {
        visitorName: `${visitors[2].firstName} ${visitors[2].lastName}`,
        visitorEmail: visitors[2].email,
        visitorPhone: visitors[2].phone,
        hostEmployee: users[2]._id,
        purpose: 'Audit',
        numberOfGuests: 2,
        appointmentDate: new Date('2026-01-24T09:00:00'),
        timeSlot: '09:00-10:00',
        status: 'approved',
        visitorDetails: visitors[2]._id,
        approvalRemark: 'Approved'
      },
      {
        visitorName: `${visitors[3].firstName} ${visitors[3].lastName}`,
        visitorEmail: visitors[3].email,
        visitorPhone: visitors[3].phone,
        hostEmployee: users[1]._id,
        purpose: 'Campaign Planning',
        numberOfGuests: 1,
        appointmentDate: new Date('2026-01-27T16:00:00'),
        timeSlot: '16:00-17:00',
        status: 'rejected',
        visitorDetails: visitors[3]._id,
        approvalRemark: 'Schedule conflict'
      }
    ]);
    console.log('✓ Created 4 demo appointments');

    // Create demo passes
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const passes = await Pass.create([
      {
        passNumber: 'PASS-2026-001',
        visitorId: visitors[0]._id,
        appointmentId: appointments[0]._id,
        hostEmployee: users[1]._id,
        issuedBy: users[0]._id,
        issuedDate: today,
        validFrom: today,
        validUpto: tomorrow,
        expiryDate: tomorrow,
        status: 'active',
        qrCode: 'PASS-2026-001-QR-DATA',
        visitorDetails: {
          firstName: visitors[0].firstName,
          lastName: visitors[0].lastName,
          email: visitors[0].email,
          phone: visitors[0].phone,
          purpose: 'Client Meeting',
          organization: visitors[0].organizationName
        },
        numberOfScans: 2,
        lastScannedAt: new Date()
      },
      {
        passNumber: 'PASS-2026-002',
        visitorId: visitors[2]._id,
        appointmentId: appointments[2]._id,
        hostEmployee: users[2]._id,
        issuedBy: users[0]._id,
        issuedDate: today,
        validFrom: today,
        validUpto: tomorrow,
        expiryDate: tomorrow,
        status: 'active',
        qrCode: 'PASS-2026-002-QR-DATA',
        visitorDetails: {
          firstName: visitors[2].firstName,
          lastName: visitors[2].lastName,
          email: visitors[2].email,
          phone: visitors[2].phone,
          purpose: 'Audit',
          organization: visitors[2].organizationName
        },
        numberOfScans: 0,
        lastScannedAt: null
      },
      {
        passNumber: 'PASS-2026-003',
        visitorId: visitors[1]._id,
        appointmentId: appointments[1]._id,
        hostEmployee: users[1]._id,
        issuedBy: users[0]._id,
        issuedDate: today,
        validFrom: today,
        validUpto: nextWeek,
        expiryDate: nextWeek,
        status: 'active',
        qrCode: 'PASS-2026-003-QR-DATA',
        visitorDetails: {
          firstName: visitors[1].firstName,
          lastName: visitors[1].lastName,
          email: visitors[1].email,
          phone: visitors[1].phone,
          purpose: 'Project Discussion',
          organization: visitors[1].organizationName
        },
        numberOfScans: 0,
        lastScannedAt: null
      }
    ]);
    console.log('✓ Created 3 demo passes');

    // Create demo check logs
    await CheckLog.create([
      {
        visitorId: visitors[0]._id,
        passId: passes[0]._id,
        visitorName: `${visitors[0].firstName} ${visitors[0].lastName}`,
        visitorEmail: visitors[0].email,
        checkInTime: new Date(),
        checkInGate: 'Main Gate',
        checkedInBy: users[3]._id,
        hostEmployee: users[1]._id,
        purpose: 'Client Meeting',
        status: 'checked_in'
      },
      {
        visitorId: visitors[0]._id,
        passId: passes[0]._id,
        visitorName: `${visitors[0].firstName} ${visitors[0].lastName}`,
        visitorEmail: visitors[0].email,
        checkInTime: new Date('2026-01-25T09:55:00'),
        checkOutTime: new Date('2026-01-25T17:31:00'),
        checkInGate: 'Main Gate',
        checkOutGate: 'Main Gate',
        checkedInBy: users[3]._id,
        checkedOutBy: users[3]._id,
        hostEmployee: users[1]._id,
        duration: 482,
        status: 'checked_out'
      },
      {
        visitorId: visitors[2]._id,
        passId: passes[1]._id,
        visitorName: `${visitors[2].firstName} ${visitors[2].lastName}`,
        visitorEmail: visitors[2].email,
        checkInTime: new Date('2026-01-24T08:50:00'),
        checkInGate: 'Admin Gate',
        checkedInBy: users[3]._id,
        hostEmployee: users[2]._id,
        purpose: 'Audit',
        status: 'checked_in'
      }
    ]);
    console.log('✓ Created 3 demo check logs');

    console.log('\n✅ Database seeded successfully!\n');
    console.log('Demo Users:');
    console.log('  Admin: admin@test.com / password123');
    console.log('  Employee 1: employee1@test.com / password123');
    console.log('  Employee 2: employee2@test.com / password123');
    console.log('  Security: security@test.com / password123\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
