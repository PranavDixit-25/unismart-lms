import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from './src/models/Student.js';
import User from './src/models/User.js';
import Attendance from './src/models/Attendance.js';

dotenv.config();

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const studentsCount = await Student.countDocuments();
    const facultyCount = await User.countDocuments({ role: 'faculty' });
    const attendanceCount = await Attendance.countDocuments();
    console.log('MongoDB Students count:', studentsCount);
    console.log('MongoDB Faculty count:', facultyCount);
    console.log('MongoDB Attendance count:', attendanceCount);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
run();
