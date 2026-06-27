require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Service = require('./models/Service');
const Appointment = require('./models/Appointment');
const Token = require('./models/Token');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ Error: MONGODB_URI is not defined in the environment.');
  process.exit(1);
}

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected. Clearing database...');

    // Clear collections
    await User.deleteMany({});
    await Service.deleteMany({});
    await Appointment.deleteMany({});
    await Token.deleteMany({});

    console.log('Creating users...');
    // Create Admin
    const adminUser = await User.create({
      name: 'QueueLess Admin',
      email: 'admin@queueless.com',
      password: 'Admin@123',
      phone: '9876543210',
      role: 'admin'
    });

    // Create Test User
    const testUser = await User.create({
      name: 'John Doe',
      email: 'user@queueless.com',
      password: 'User@123',
      phone: '8765432109',
      role: 'user'
    });

    console.log('Creating services...');
    const services = await Service.create([
      {
        name: 'General Consultation',
        description: 'Standard medical consultation and check-up services.',
        avgDuration: 15,
        prefix: 'GC',
        isActive: true,
        maxCapacity: 30,
        counterCount: 2
      },
      {
        name: 'Blood Test',
        description: 'Routine blood collection and diagnostics.',
        avgDuration: 10,
        prefix: 'BT',
        isActive: true,
        maxCapacity: 20,
        counterCount: 1
      },
      {
        name: 'Document Verification',
        description: 'Submission and review of official document sets.',
        avgDuration: 20,
        prefix: 'DV',
        isActive: true,
        maxCapacity: 15,
        counterCount: 1
      },
      {
        name: 'Account Opening',
        description: 'New banking account setup and documentation.',
        avgDuration: 30,
        prefix: 'AO',
        isActive: true,
        maxCapacity: 10,
        counterCount: 2
      }
    ]);

    console.log('Creating sample appointments...');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const timeSlots = [
      '09:00 - 09:30',
      '09:30 - 10:00',
      '10:00 - 10:30',
      '10:30 - 11:00',
      '11:00 - 11:30',
      '11:30 - 12:00'
    ];

    const appointmentsData = [
      // 1. Serving General Consultation (Today)
      {
        userId: testUser._id,
        serviceId: services[0]._id,
        tokenNumber: 'GC-001',
        date: today,
        timeSlot: timeSlots[0],
        status: 'serving',
        queuePosition: 0,
        estimatedWaitTime: 0
      },
      // 2. Confirmed/Waiting General Consultation (Today)
      {
        userId: testUser._id,
        serviceId: services[0]._id,
        tokenNumber: 'GC-002',
        date: today,
        timeSlot: timeSlots[1],
        status: 'confirmed',
        queuePosition: 1,
        estimatedWaitTime: 15
      },
      // 3. Pending General Consultation (Today)
      {
        userId: testUser._id,
        serviceId: services[0]._id,
        tokenNumber: 'GC-003',
        date: today,
        timeSlot: timeSlots[2],
        status: 'pending',
        queuePosition: 2,
        estimatedWaitTime: 30
      },
      // 4. Completed General Consultation (Today)
      {
        userId: testUser._id,
        serviceId: services[0]._id,
        tokenNumber: 'GC-000',
        date: today,
        timeSlot: timeSlots[0],
        status: 'completed',
        queuePosition: 0,
        estimatedWaitTime: 0
      },
      // 5. Serving Blood Test (Today)
      {
        userId: testUser._id,
        serviceId: services[1]._id,
        tokenNumber: 'BT-001',
        date: today,
        timeSlot: timeSlots[0],
        status: 'serving',
        queuePosition: 0,
        estimatedWaitTime: 0
      },
      // 6. Confirmed Blood Test (Today)
      {
        userId: testUser._id,
        serviceId: services[1]._id,
        tokenNumber: 'BT-002',
        date: today,
        timeSlot: timeSlots[1],
        status: 'confirmed',
        queuePosition: 1,
        estimatedWaitTime: 10
      },
      // 7. Cancelled Blood Test (Today)
      {
        userId: testUser._id,
        serviceId: services[1]._id,
        tokenNumber: 'BT-003',
        date: today,
        timeSlot: timeSlots[2],
        status: 'cancelled',
        queuePosition: 0,
        estimatedWaitTime: 0
      },
      // 8. Confirmed Document Verification (Today)
      {
        userId: testUser._id,
        serviceId: services[2]._id,
        tokenNumber: 'DV-001',
        date: today,
        timeSlot: timeSlots[1],
        status: 'confirmed',
        queuePosition: 1,
        estimatedWaitTime: 20
      },
      // 9. Confirmed Account Opening (Today)
      {
        userId: testUser._id,
        serviceId: services[3]._id,
        tokenNumber: 'AO-001',
        date: today,
        timeSlot: timeSlots[2],
        status: 'confirmed',
        queuePosition: 1,
        estimatedWaitTime: 30
      },
      // 10. Future Account Opening (Tomorrow)
      {
        userId: testUser._id,
        serviceId: services[3]._id,
        tokenNumber: 'AO-002',
        date: new Date(today.getTime() + 24 * 60 * 60 * 1000), // tomorrow
        timeSlot: timeSlots[0],
        status: 'confirmed',
        queuePosition: 1,
        estimatedWaitTime: 30
      }
    ];

    const appointments = [];
    for (const data of appointmentsData) {
      const appt = await Appointment.create(data);
      appointments.push(appt);

      // Create Token tracks for active states
      if (['serving', 'completed', 'confirmed'].includes(data.status)) {
        await Token.create({
          appointmentId: appt._id,
          tokenNumber: appt.tokenNumber,
          currentlyServing: data.status === 'serving',
          calledAt: data.status === 'serving' || data.status === 'completed' ? new Date() : null,
          completedAt: data.status === 'completed' ? new Date() : null
        });
      }
    }

    console.log('Database seeded successfully!');
    console.log(`Created ${await User.countDocuments()} users`);
    console.log(`Created ${await Service.countDocuments()} services`);
    console.log(`Created ${await Appointment.countDocuments()} appointments`);
    console.log(`Created ${await Token.countDocuments()} tokens`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
