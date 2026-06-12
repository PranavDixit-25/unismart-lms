import mongoose from 'mongoose';

const StudentSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  batch: String,
  year: {
    type: String,
    enum: ['Year 1', 'Year 2', 'Year 3', 'Year 4'],
    default: 'Year 1',
  },
  department: String,
  phone: String,
  address: String,
  bloodGroup: String,
  allergies: String,
  emergencyContact: String,
  courses: [{
    code: String,
    name: String,
    lecturer: String,
    pct: Number,
  }],
  gpa: Number,
  credits: String,
  avatar: String,
  assignedFaculty: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  assignedDepartment: String,
  // Computed/denormalized attendance percentage
  attendancePercentage: {
    type: Number,
    default: 0,
  },
  attendanceLogs: [{
    date: String,
    time: String,
    course: String,
    status: { type: String, enum: ['Present', 'Absent', 'Late'] },
    method: String,
  }],
}, { timestamps: true });

export default mongoose.model('Student', StudentSchema);
