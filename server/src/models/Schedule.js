import mongoose from 'mongoose';

const ScheduleSchema = new mongoose.Schema({
  facultyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: String, // YYYY-MM-DD
    required: true,
  },
  startTime: {
    type: String, // HH:MM AM/PM
    required: true,
  },
  endTime: {
    type: String, // HH:MM AM/PM
    required: true,
  },
  course: {
    type: String,
    required: true,
  },
  room: {
    type: String,
    required: true,
  },
}, { timestamps: true });

export default mongoose.model('Schedule', ScheduleSchema);
