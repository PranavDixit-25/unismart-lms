import express from 'express';
import multer from 'multer';
import {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  bulkUpload,
  downloadTemplate,
} from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Multer memory storage for Excel upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
    ];
    if (allowed.includes(file.mimetype) || file.originalname.match(/\.(xlsx|xls|csv)$/)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel and CSV files are allowed'));
    }
  },
});

router.get('/template', downloadTemplate);

router.use(protect);
router.get('/', requireRole('super_admin', 'faculty'), getStudents);
router.get('/:id', requireRole('super_admin', 'faculty'), getStudent);
router.post('/', requireRole('super_admin'), createStudent);
router.put('/:id', requireRole('super_admin'), updateStudent);
router.delete('/:id', requireRole('super_admin'), deleteStudent);
router.post('/bulk-upload', requireRole('super_admin'), upload.single('file'), bulkUpload);

export default router;
