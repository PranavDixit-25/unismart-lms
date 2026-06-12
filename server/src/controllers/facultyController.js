import User from '../models/User.js';

// GET /api/faculty
export const getFaculty = async (req, res) => {
  try {
    const { limit = 20, department, status, search } = req.query;
    const query = { role: 'faculty' };
    if (department) query.department = department;
    if (status) query.approvalStatus = status;
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];

    const faculty = await User.find(query)
      .select('-otp -otpExpiry -otpAttempts')
      .limit(Number(limit))
      .sort({ name: 1 });

    res.json({ success: true, faculty, total: faculty.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/faculty/:id
export const getFacultyById = async (req, res) => {
  try {
    const faculty = await User.findOne({ _id: req.params.id, role: 'faculty' })
      .select('-otp -otpExpiry -otpAttempts');
    if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
    res.json({ success: true, faculty });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/faculty
export const createFaculty = async (req, res) => {
  try {
    const { email, name, department, designation, courses } = req.body;
    const existing = await User.findOne({ email: email?.toLowerCase() });
    if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });

    const faculty = new User({ email: email.toLowerCase(), name, department, designation, courses, role: 'faculty' });
    await faculty.save();
    res.status(201).json({ success: true, faculty });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// PUT /api/faculty/:id
export const updateFaculty = async (req, res) => {
  try {
    const { otp, otpExpiry, role, ...updateData } = req.body; // strip sensitive fields
    const faculty = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'faculty' },
      updateData,
      { new: true }
    ).select('-otp -otpExpiry');
    if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
    res.json({ success: true, faculty });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// DELETE /api/faculty/:id
export const deleteFaculty = async (req, res) => {
  try {
    await User.findOneAndDelete({ _id: req.params.id, role: 'faculty' });
    res.json({ success: true, message: 'Faculty deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
