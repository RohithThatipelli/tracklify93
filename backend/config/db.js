const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const bcrypt = require("bcryptjs");

// Models
const User = require("../models/user");
const Project = require("../models/project");
const TimeLog = require("../models/timeLog");
const Invoice = require("../models/invoice");
const Notification = require("../models/notification");

const seedDatabase = async () => {
  console.log("🌱 Seeding a complete sample environment...");
  const password = await bcrypt.hash("password123", 12);

  // 1. Create Users (Freelancers & Clients)
  const clientUser = await User.create({
    name: "Acme Corp Client",
    email: "client@tracklify.com",
    password,
    role: "client",
  });

  const freelancer1 = await User.create({
    name: "Jane Doe (Developer)",
    email: "freelancer@tracklify.com",
    password,
    role: "freelancer",
    hourlyRate: 75,
    skills: ["React", "Node.js", "MongoDB"]
  });

  const freelancer2 = await User.create({
    name: "Alex Smith (Designer)",
    email: "designer@tracklify.com",
    password,
    role: "freelancer",
    hourlyRate: 50,
    skills: ["Figma", "UI/UX"]
  });

  // 2. Create Projects
  const project1 = await Project.create({
    projectTitle: "E-Commerce Frontend Rebuild",
    description: "Complete overhaul of the React codebase for Acme Corp.",
    hourlyRate: 75,
    clientId: clientUser._id,
    freelancerId: freelancer1._id,
    status: "active"
  });

  const project2 = await Project.create({
    projectTitle: "Mobile App Wireframes",
    description: "Design system and wireframes for mobile launch.",
    hourlyRate: 50,
    clientId: clientUser._id,
    freelancerId: freelancer2._id,
    status: "completed"
  });

  // 3. Create Time Logs
  await TimeLog.create({
    projectId: project1._id,
    userId: freelancer1._id,
    taskDescription: "Setup initial React repository and design system",
    duration: 14400, // 4 hours in seconds
    date: new Date(Date.now() - 86400000 * 2) // 2 days ago
  });

  await TimeLog.create({
    projectId: project1._id,
    userId: freelancer1._id,
    taskDescription: "Build login pages and dashboard layout",
    duration: 21600, // 6 hours
    date: new Date(Date.now() - 86400000) // 1 day ago
  });

  await TimeLog.create({
    projectId: project2._id,
    userId: freelancer2._id,
    taskDescription: "Figma wireframes completion",
    duration: 36000, // 10 hours
    date: new Date(Date.now() - 86400000 * 5)
  });

  // 4. Create Invoices
  await Invoice.create({
    projectId: project1._id,
    clientId: clientUser._id,
    clientEmail: clientUser.email,
    freelancerId: freelancer1._id,
    totalHours: 10,
    hourlyRate: 75,
    totalAmount: 750,
    status: "UNPAID"
  });

  await Invoice.create({
    projectId: project2._id,
    clientId: clientUser._id,
    clientEmail: clientUser.email,
    freelancerId: freelancer2._id,
    totalHours: 10,
    hourlyRate: 50,
    totalAmount: 500,
    status: "PAID"
  });

  // 5. Notifications
  await Notification.create({
    userId: freelancer1._id,
    message: "Acme Corp hired you for 'E-Commerce Frontend Rebuild'",
    projectId: project1._id,
    type: "NEW_PROJECT"
  });

  console.log("✅ Database seeding complete!");
  console.log("-----------------------------------------");
  console.log("🧪 TEST CREDENTIALS (Password for all: password123)");
  console.log("   ▶ Freelancer : freelancer@tracklify.com");
  console.log("   ▶ Client     : client@tracklify.com");
  console.log("-----------------------------------------");
};

const connectDB = async () => {
  try {
    const defaultUri = process.env.MONGO_URI || "mongodb://localhost:27017/tracklify";
    
    try {
      await mongoose.connect(defaultUri, { serverSelectionTimeoutMS: 2000 });
      console.log(`✅ MongoDB Connected: ${mongoose.connection.host}`);
    } catch (localErr) {
      console.log("⚠️ Local MongoDB not found on 27017. Starting In-Memory DB for testing...");
      
      const mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      
      await mongoose.connect(memoryUri);
      console.log(`✅ In-Memory MongoDB Connected at: ${memoryUri}`);

      // Seed if the database is brand new
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        await seedDatabase();
      }
    }
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;