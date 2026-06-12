import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import User from './models/User.js';
import Student from './models/Student.js';
import Attendance from './models/Attendance.js';

// Load .env from root of server
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const facultyNames = [
  'Prof. Aris Sharma',
  'Prof. Neha Gupta',
  'Prof. Rahul Verma',
  'Prof. Sneha Kapoor',
  'Prof. Vivek Mehta',
];

const firstNames = ['Aarav', 'Vihaan', 'Aditya', 'Sai', 'Arjun', 'Siddharth', 'Rohan', 'Ishaan', 'Dev', 'Ananya', 'Diya', 'Suhani', 'Kavya', 'Avni', 'Riya', 'Aisha', 'Neha', 'Priya', 'Kriti', 'Aditi'];
const lastNames = ['Sharma', 'Verma', 'Gupta', 'Patel', 'Singh', 'Kumar', 'Reddy', 'Chauhan', 'Mehta', 'Kapoor'];
const departments = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil'];
const courses = ['CS101', 'CS202', 'CS301', 'CS401'];

function generateRandomStudent(index) {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const dept = departments[Math.floor(Math.random() * departments.length)];
  const year = `Year ${Math.floor(Math.random() * 4) + 1}`;
  
  // Create a distribution of risks: 10% High, 20% Medium, 70% Low
  const rand = Math.random();
  let targetPct;
  if (rand < 0.1) targetPct = Math.floor(Math.random() * 20) + 40; // 40-59 (High Risk)
  else if (rand < 0.3) targetPct = Math.floor(Math.random() * 20) + 60; // 60-79 (Medium Risk)
  else targetPct = Math.floor(Math.random() * 20) + 80; // 80-100 (Low Risk)

  return {
    studentId: `5000${1000 + index}`,
    name: `${firstName} ${lastName}`,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${1000 + index}@upes.ac.in`,
    batch: '2024-2028',
    year,
    department: dept,
    attendancePercentage: targetPct, // We'll compute real percentage later or just set it
    gpa: (Math.random() * 2 + 2).toFixed(1),
  };
}

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // 1. Seed Super Admin
    const adminEmail = 'admin@unismart.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'System Admin',
        email: adminEmail,
        role: 'super_admin',
        isVerified: true,
        approvalStatus: 'approved'
      });
      console.log('✅ Super Admin created (admin@unismart.com)');
    }

    // 2. Seed Faculty
    let facultyCount = 0;
    for (const name of facultyNames) {
      const email = `${name.split(' ').pop().toLowerCase()}@university.edu`;
      const existing = await User.findOne({ email });
      if (!existing) {
        await User.create({
          name,
          email,
          role: 'faculty',
          department: 'Computer Science',
          designation: 'Professor',
          isVerified: true
        });
        facultyCount++;
      }
    }

    // 2. Seed Students
    let studentCount = 0;
    const studentsToInsert = [];
    for (let i = 0; i < 50; i++) {
      const studentData = generateRandomStudent(i);
      const existing = await Student.findOne({ studentId: studentData.studentId });
      if (!existing) {
        studentsToInsert.push(studentData);
      }
    }
    
    let insertedStudents = [];
    if (studentsToInsert.length > 0) {
      insertedStudents = await Student.insertMany(studentsToInsert);
      studentCount = insertedStudents.length;
    }

    // Fetch all students and one faculty for attendance
    const allStudents = await Student.find();
    const facultyUser = await User.findOne({ role: 'faculty' });
    
    if (!facultyUser || allStudents.length === 0) {
      console.log('Missing faculty or students. Run seed again.');
      process.exit(0);
    }

    // 3. Seed Attendance (Last 30 days)
    let attendanceCount = 0;
    const today = new Date();
    
    for (const student of allStudents) {
      const totalDays = 30;
      // We want to approximate their assigned targetPct
      const targetPct = student.attendancePercentage; 
      const targetPresent = Math.round((targetPct / 100) * totalDays);
      
      let presentCount = 0;
      
      for (let i = 0; i < totalDays; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        // Skip weekends
        if (d.getDay() === 0 || d.getDay() === 6) continue;
        
        const dateStr = d.toISOString().split('T')[0];
        
        // Decide status based on whether we need more present days
        let status = 'Absent';
        if (presentCount < targetPresent && Math.random() < (targetPct / 100) + 0.1) {
          status = 'Present';
          presentCount++;
        }

        const course = courses[0]; // just assign to one course for demo
        
        // Prevent duplicate
        const existingAtt = await Attendance.findOne({ studentId: student._id, date: dateStr, course });
        
        if (!existingAtt) {
          await Attendance.create({
            facultyId: facultyUser._id,
            studentId: student._id,
            date: dateStr,
            course,
            status,
            method: 'Manual'
          });
          attendanceCount++;
        }
      }
      
      // Update actual attendance percentage
      const studentAtt = await Attendance.find({ studentId: student._id });
      if (studentAtt.length > 0) {
        const pres = studentAtt.filter(a => a.status === 'Present').length;
        const actualPct = (pres / studentAtt.length) * 100;
        student.attendancePercentage = actualPct;
        await student.save();
      }
    }

    console.log('--- SEEDING COMPLETE ---');
    console.log(`Faculty inserted: ${facultyCount}`);
    console.log(`Students inserted: ${studentCount}`);
    console.log(`Attendance inserted: ${attendanceCount}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
