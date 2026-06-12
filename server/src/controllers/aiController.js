import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';

const getRiskLevel = (pct) => {
  if (pct >= 80) return 'Low';
  if (pct >= 60) return 'Medium';
  return 'High';
};

const getRecommendation = (pct, name) => {
  if (pct >= 80) return `${name} maintains excellent attendance. Continue current engagement and consider for academic recognition.`;
  if (pct >= 60) return `${name}'s attendance needs improvement. Schedule a one-on-one advising session and monitor attendance weekly.`;
  return `URGENT: ${name} is at high academic risk. Immediate faculty intervention required. Contact student and guardian.`;
};

// GET /api/ai/insights
export const getInsights = async (req, res) => {
  try {
    const query = req.user.role === 'faculty' ? { assignedFaculty: req.user._id } : {};
    const students = await Student.find(query).select('name studentId email attendancePercentage batch department');

    const classified = students.map(s => ({
      _id: s._id,
      name: s.name,
      studentId: s.studentId,
      email: s.email,
      batch: s.batch,
      department: s.department,
      attendancePercentage: s.attendancePercentage || 0,
      riskLevel: getRiskLevel(s.attendancePercentage || 0),
      recommendation: getRecommendation(s.attendancePercentage || 0, s.name),
    }));

    const summary = {
      total: students.length,
      lowRisk: classified.filter(s => s.riskLevel === 'Low').length,
      mediumRisk: classified.filter(s => s.riskLevel === 'Medium').length,
      highRisk: classified.filter(s => s.riskLevel === 'High').length,
      avgAttendance: students.length > 0
        ? (students.reduce((sum, s) => sum + (s.attendancePercentage || 0), 0) / students.length).toFixed(1)
        : 0,
    };

    res.json({ success: true, summary, students: classified });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/ai/insights/student/:studentId
export const getStudentRisk = async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const pct = student.attendancePercentage || 0;
    const riskLevel = getRiskLevel(pct);
    const recommendation = getRecommendation(pct, student.name);

    // Get recent trends from Attendance model
    const recentAttendance = await Attendance.find({ studentId: student._id })
      .sort({ date: -1 })
      .limit(30);

    const presentDays = recentAttendance.filter(a => a.status !== 'Absent').length;
    const recentPct = recentAttendance.length > 0 ? (presentDays / recentAttendance.length) * 100 : 0;

    const insights = [];
    if (pct >= 80) insights.push({ type: 'success', title: 'Strong Attendance', desc: 'Attendance is above the 80% threshold. Student is performing well.' });
    if (recentPct < pct - 10) insights.push({ type: 'warning', title: 'Declining Trend', desc: `Recent attendance (${recentPct.toFixed(0)}%) is lower than overall (${pct.toFixed(0)}%). Watch closely.` });
    if (pct < 60) insights.push({ type: 'error', title: 'Critical Risk', desc: 'Attendance is below 60%. This student requires immediate intervention.' });
    if (student.gpa > 3.5) insights.push({ type: 'info', title: 'High Academic Performer', desc: 'Despite attendance patterns, GPA remains strong. Possible self-study habits.' });

    res.json({
      success: true,
      riskLevel,
      recommendation,
      insights,
      attendancePercentage: pct,
      recentAttendancePercentage: recentPct,
      facultyNote: `AI assessment: ${riskLevel} risk. ${recommendation}`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/ai/dashboard-stats
export const getDashboardStats = async (req, res) => {
  try {
    const query = req.user.role === 'faculty' ? { assignedFaculty: req.user._id } : {};
    
    const [totalStudents, totalFaculty] = await Promise.all([
      Student.countDocuments(query),
      (await import('../models/User.js')).default.countDocuments({ role: 'faculty' }),
    ]);

    const students = await Student.find(query).select('attendancePercentage');
    const lowRisk = students.filter(s => (s.attendancePercentage || 0) >= 80).length;
    const mediumRisk = students.filter(s => (s.attendancePercentage || 0) >= 60 && (s.attendancePercentage || 0) < 80).length;
    const highRisk = students.filter(s => (s.attendancePercentage || 0) < 60).length;
    const avgAttendance = students.length > 0
      ? (students.reduce((s, st) => s + (st.attendancePercentage || 0), 0) / students.length).toFixed(1)
      : 0;

    res.json({
      success: true,
      totalStudents,
      activeFaculty: totalFaculty,
      atRisk: highRisk + mediumRisk,
      avgAttendance,
      lowRisk,
      mediumRisk,
      highRisk,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
