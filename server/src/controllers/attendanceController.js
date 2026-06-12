import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import ExcelJS from 'exceljs';

// POST /api/attendance — mark attendance (bulk)
export const markAttendance = async (req, res) => {
  try {
    const { records } = req.body;
    if (!records || !records.length) {
      return res.status(400).json({ success: false, message: 'No records provided' });
    }

    const ops = records.map(r => ({
      updateOne: {
        filter: { studentId: r.studentId, date: r.date, course: r.course },
        update: {
          $set: {
            facultyId: req.user._id,
            status: r.status,
            remarks: r.remarks || '',
            method: r.method || 'Manual',
          },
        },
        upsert: true,
      },
    }));

    const result = await Attendance.bulkWrite(ops);

    // Recalculate attendance percentages for affected students
    const studentIds = [...new Set(records.map(r => r.studentId))];
    for (const studentId of studentIds) {
      const total = await Attendance.countDocuments({ studentId });
      const present = await Attendance.countDocuments({ studentId, status: { $in: ['Present', 'Late'] } });
      const pct = total > 0 ? (present / total) * 100 : 0;
      await Student.findByIdAndUpdate(studentId, { attendancePercentage: Math.round(pct * 10) / 10 });
    }

    res.json({ success: true, marked: result.upsertedCount + result.modifiedCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/attendance — admin: get all
export const getAllAttendance = async (req, res) => {
  try {
    const { date, course, studentId } = req.query;
    const query = {};
    if (date) query.date = date;
    if (course) query.course = course;
    if (studentId) query.studentId = studentId;

    const records = await Attendance.find(query)
      .populate('studentId', 'name studentId email')
      .populate('facultyId', 'name email')
      .sort({ date: -1, createdAt: -1 });

    res.json({ success: true, records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/attendance/faculty — faculty: get their own attendance records
export const getFacultyAttendance = async (req, res) => {
  try {
    const { date, course, limit = 50 } = req.query;
    
    // 1. Fetch all assigned students (or all if super_admin)
    const studentQuery = req.user.role === 'super_admin' ? {} : { assignedFaculty: req.user._id };
    const assignedStudents = await Student.find(studentQuery)
      .select('name studentId email attendancePercentage')
      .limit(Number(limit));

    const studentMap = {};
    assignedStudents.forEach(s => {
      studentMap[s._id.toString()] = {
        _id: s._id,
        name: s.name,
        studentId: s.studentId,
        email: s.email,
        attendancePercentage: s.attendancePercentage,
        status: 'Present', // Default marking status
        remarks: '',
        attendanceId: null,
      };
    });

    // 2. Fetch existing records for this date/course
    const query = req.user.role === 'super_admin' ? {} : { facultyId: req.user._id };
    if (date) query.date = date;
    if (course) query.course = course;

    const records = await Attendance.find(query).sort({ date: -1 });

    // 3. Merge existing records
    records.forEach(r => {
      const sid = r.studentId.toString();
      if (studentMap[sid]) {
        studentMap[sid].status = r.status;
        studentMap[sid].remarks = r.remarks;
        studentMap[sid].attendanceId = r._id;
      }
    });

    res.json({ success: true, students: Object.values(studentMap), records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/attendance/:id — edit attendance
export const updateAttendance = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const record = await Attendance.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Attendance record not found' });

    // Only the faculty who marked it or admin can update
    if (req.user.role !== 'super_admin' && record.facultyId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this record' });
    }

    record.status = status;
    record.remarks = remarks || '';
    await record.save();

    // Recalculate student percentage
    const total = await Attendance.countDocuments({ studentId: record.studentId });
    const present = await Attendance.countDocuments({ studentId: record.studentId, status: { $in: ['Present', 'Late'] } });
    const pct = total > 0 ? (present / total) * 100 : 0;
    await Student.findByIdAndUpdate(record.studentId, { attendancePercentage: Math.round(pct * 10) / 10 });

    res.json({ success: true, record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/attendance/student/:studentId
export const getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;
    const records = await Attendance.find({ studentId })
      .populate('facultyId', 'name')
      .sort({ date: -1 });
    res.json({ success: true, records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/attendance/export — export to Excel
export const exportAttendance = async (req, res) => {
  try {
    const { course, department, date, startDate, endDate } = req.query;
    const query = {};
    if (course) query.course = course;
    if (date) query.date = date;
    if (startDate && endDate) query.date = { $gte: startDate, $lte: endDate };
    if (req.user.role === 'faculty') query.facultyId = req.user._id;

    const records = await Attendance.find(query)
      .populate('studentId', 'name studentId email batch')
      .populate('facultyId', 'name')
      .sort({ date: 1 });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Attendance Report');

    // Styling
    sheet.columns = [
      { header: 'Date', key: 'date', width: 14 },
      { header: 'Student ID', key: 'studentId', width: 14 },
      { header: 'Student Name', key: 'studentName', width: 25 },
      { header: 'Course', key: 'course', width: 12 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Remarks', key: 'remarks', width: 30 },
      { header: 'Faculty', key: 'faculty', width: 20 },
      { header: 'Method', key: 'method', width: 16 },
    ];

    // Header style
    sheet.getRow(1).eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF3525CD' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });

    records.forEach((r, idx) => {
      const row = sheet.addRow({
        date: r.date,
        studentId: r.studentId?.studentId || '',
        studentName: r.studentId?.name || '',
        course: r.course,
        status: r.status,
        remarks: r.remarks || '',
        faculty: r.facultyId?.name || '',
        method: r.method || 'Manual',
      });

      // Color status cell
      const statusCell = row.getCell('status');
      if (r.status === 'Present') statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD4EDDA' } };
      else if (r.status === 'Absent') statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFDE8E8' } };
      else if (r.status === 'Late') statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF3CD' } };
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=UniSmart_Attendance_${course || 'All'}_${new Date().toISOString().split('T')[0]}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
