import express from 'express';
import {
  markAttendance,
  getAllAttendance,
  getFacultyAttendance,
  updateAttendance,
  getStudentAttendance,
  exportAttendance,
} from '../controllers/attendanceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', requireRole('faculty', 'super_admin'), markAttendance);
router.get('/', requireRole('super_admin'), getAllAttendance);
router.get('/faculty', requireRole('faculty', 'super_admin'), getFacultyAttendance);
router.get('/export', requireRole('faculty', 'super_admin'), exportAttendance);
router.get('/student/:studentId', requireRole('faculty', 'super_admin'), getStudentAttendance);
router.put('/:id', requireRole('faculty', 'super_admin'), updateAttendance);

export default router;
