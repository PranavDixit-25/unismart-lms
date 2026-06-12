import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { generateOTP, sendOTP } from '../utils/otpService.js';

const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;

// POST /api/auth/request-otp
export const requestOTP = async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email || !role) {
      return res.status(400).json({ success: false, message: 'Email and role are required' });
    }

    if (!['super_admin', 'faculty'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    // Find or create user
    let user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      if (role === 'super_admin') {
        return res.status(403).json({ success: false, message: 'Super Admin registration is restricted. Please contact system administrator.' });
      }
      
      // Faculty auto-creation, pending status
      user = new User({ 
        email: email.toLowerCase(), 
        role, 
        approvalStatus: 'pending' 
      });
      await user.save();
      
      return res.status(403).json({ 
        success: false, 
        message: 'Your account has been created and is pending admin approval.' 
      });
    }

    if (user.role !== role) {
      return res.status(403).json({ success: false, message: 'Email is registered with a different role' });
    }

    // Check approval status for existing users
    if (user.approvalStatus === 'pending') {
      return res.status(403).json({ success: false, message: 'Your account is still pending admin approval.' });
    }
    if (user.approvalStatus === 'rejected') {
      return res.status(403).json({ success: false, message: 'Your account access was denied.' });
    }

    const otp = generateOTP();
    const expiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    user.otp = otp;
    user.otpExpiry = expiry;
    user.otpAttempts = 0;
    await user.save();

    const result = await sendOTP(email, otp, role);

    res.json({
      success: true,
      message: `OTP sent to ${email}`,
      expiresIn: OTP_EXPIRY_MINUTES,
      // Dev mode only: return OTP in response if SHOW_DEV_OTP is true
      ...(result.devMode && process.env.SHOW_DEV_OTP === 'true' ? { otp } : {}),
    });
  } catch (err) {
    console.error('requestOTP error:', err);
    res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
};

// POST /api/auth/verify-otp
export const verifyOTP = async (req, res) => {
  try {
    const { email, otp, role } = req.body;

    if (!email || !otp || !role) {
      return res.status(400).json({ success: false, message: 'Email, OTP, and role are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase(), role });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found. Please request an OTP first.' });
    }

    // Check OTP
    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({ success: false, message: 'No OTP requested. Please request a new code.' });
    }

    if (new Date() > user.otpExpiry) {
      await user.clearOTP();
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new code.' });
    }

    // Max attempts check
    if (user.otpAttempts >= 5) {
      await user.clearOTP();
      return res.status(429).json({ success: false, message: 'Too many attempts. Please request a new code.' });
    }

    if (user.otp !== otp) {
      user.otpAttempts += 1;
      await user.save();
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please check the code and try again.' });
    }

    // OTP valid — issue JWT
    user.isVerified = true;
    user.lastLogin = new Date();
    await user.clearOTP();

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
        designation: user.designation,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    console.error('verifyOTP error:', err);
    res.status(500).json({ success: false, message: 'Verification failed' });
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};
