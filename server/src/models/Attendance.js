import mongoose from 'mongoose';

const AttendanceSchema = new mongoose.Schema({
  facultyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  date: {
    type: String, // ISO date string YYYY-MM-DD
    required: true,
  },
  course: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Late'],
    required: true,
  },
  remarks: {
    type: String,
    default: '',
  },
  method: {
    type: String,
    enum: ['Manual', 'QR Scan', 'Facial Recognition'],
    default: 'Manual',
  },
}, { timestamps: true });

// Compound index for uniqueness per student per date per course
AttendanceSchema.index({ studentId: 1, date: 1, course: 1 }, { unique: true });

export default mongoose.model('Attendance', AttendanceSchema);
