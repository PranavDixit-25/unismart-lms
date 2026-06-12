import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import ExcelJS from 'exceljs';

// GET /api/students
export const getStudents = async (req, res) => {
  try {
    const { page = 1, limit = 10, batch, year, search } = req.query;
    const query = {};
    if (req.user && req.user.role === 'faculty') {
      query.assignedFaculty = req.user._id;
    }
    if (batch) query.batch = batch;
    if (year) query.year = year;
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { studentId: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];

    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .select('-attendanceLogs')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({ success: true, students, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/students/:id
export const getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/students
export const createStudent = async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();

    if (req.body.assignedFaculty) {
      const User = (await import('../models/User.js')).default;
      await User.findByIdAndUpdate(req.body.assignedFaculty, { $addToSet: { students: student._id } });
    }

    res.status(201).json({ success: true, student });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// PUT /api/students/:id
export const updateStudent = async (req, res) => {
  try {
    const studentId = req.params.id;
    const oldStudent = await Student.findById(studentId);
    if (!oldStudent) return res.status(404).json({ success: false, message: 'Student not found' });

    let newFacultyId = null;
    if (req.body.assignedFaculty) {
      newFacultyId = Array.isArray(req.body.assignedFaculty) ? req.body.assignedFaculty[0] : req.body.assignedFaculty;
    }
    const oldFacultyId = oldStudent.assignedFaculty && oldStudent.assignedFaculty[0] ? oldStudent.assignedFaculty[0].toString() : null;

    const student = await Student.findByIdAndUpdate(studentId, req.body, { new: true, runValidators: true });

    if (newFacultyId !== oldFacultyId) {
      const User = (await import('../models/User.js')).default;
      if (oldFacultyId) await User.findByIdAndUpdate(oldFacultyId, { $pull: { students: studentId } });
      if (newFacultyId) await User.findByIdAndUpdate(newFacultyId, { $addToSet: { students: studentId } });
    }

    res.json({ success: true, student });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// DELETE /api/students/:id
export const deleteStudent = async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/students/bulk-upload
export const bulkUpload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const assignedFaculty = req.body.assignedFaculty; // Target faculty member

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(req.file.buffer);
    const worksheet = workbook.worksheets[0];

    const students = [];
    const errors = [];
    const headers = [];

    worksheet.eachRow((row, rowIndex) => {
      if (rowIndex === 1) {
        row.eachCell((cell) => headers.push(cell.value?.toString().trim()));
        return;
      }

      const rowData = {};
      row.eachCell((cell, colIndex) => {
        const header = headers[colIndex - 1];
        if (header) rowData[header] = cell.value;
      });

      // Validate required fields
      if (!rowData.studentId || !rowData.name || !rowData.email) {
        errors.push(`Row ${rowIndex}: Missing required fields (studentId, name, email)`);
        return;
      }

      students.push({
        studentId: rowData.studentId?.toString().trim().toUpperCase(),
        name: rowData.name?.toString().trim(),
        email: rowData.email?.toString().trim().toLowerCase(),
        batch: rowData.batch?.toString() || '',
        year: rowData.year?.toString() || 'Year 1',
        department: rowData.department?.toString() || '',
        phone: rowData.phone?.toString() || '',
        ...(assignedFaculty ? { assignedFaculty: [assignedFaculty] } : {})
      });
    });

    if (errors.length > 0 && students.length === 0) {
      return res.status(400).json({ success: false, message: 'All rows have errors', errors });
    }

    // Bulk insert with upsert
    const ops = students.map(s => ({
      updateOne: {
        filter: { studentId: s.studentId },
        update: { $set: s },
        upsert: true,
      },
    }));

    const result = await Student.bulkWrite(ops);

    if (assignedFaculty) {
      const assignedStudents = await Student.find({ assignedFaculty }).select('_id');
      const studentIds = assignedStudents.map(s => s._id);
      const User = (await import('../models/User.js')).default;
      await User.findByIdAndUpdate(
        assignedFaculty,
        { $addToSet: { students: { $each: studentIds } } }
      );
    }

    res.json({
      success: true,
      enrolled: result.upsertedCount + result.modifiedCount,
      upserted: result.upsertedCount,
      updated: result.modifiedCount,
      errors,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/students/template
export const downloadTemplate = async (req, res) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Students');

  sheet.columns = [
    { header: 'studentId', key: 'studentId', width: 15 },
    { header: 'name', key: 'name', width: 25 },
    { header: 'email', key: 'email', width: 30 },
    { header: 'batch', key: 'batch', width: 15 },
    { header: 'year', key: 'year', width: 10 },
    { header: 'department', key: 'department', width: 25 },
    { header: 'phone', key: 'phone', width: 15 },
  ];

  // Style header row
  sheet.getRow(1).eachCell(cell => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF3525CD' } };
  });

  // Sample row
  sheet.addRow({ studentId: 'STU-001', name: 'John Doe', email: 'john.doe@university.edu', batch: 'Batch 2024', year: 'Year 1', department: 'Computer Science', phone: '+1234567890' });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=UniSmart_Student_Template.xlsx');
  await workbook.xlsx.write(res);
  res.end();
};
