import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  name: {
    type: String,
    default: '',
  },
  role: {
    type: String,
    enum: ['super_admin', 'faculty'],
    required: true,
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved',
  },
  otp: {
    type: String,
    default: null,
  },
  otpExpiry: {
    type: Date,
    default: null,
  },
  otpAttempts: {
    type: Number,
    default: 0,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  department: String,
  designation: String,
  phone: String,
  bio: String,
  officeHours: String,
  officeRoom: String,
  courses: [String],
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  avatar: String,
  lastLogin: Date,
}, { timestamps: true });

// Clear OTP after use
UserSchema.methods.clearOTP = function () {
  this.otp = null;
  this.otpExpiry = null;
  this.otpAttempts = 0;
  return this.save();
};

export default mongoose.model('User', UserSchema);
