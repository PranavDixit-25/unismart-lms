import express from 'express';
import { getFaculty, getFacultyById, createFaculty, updateFaculty, deleteFaculty } from '../controllers/facultyController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', requireRole('super_admin'), getFaculty);
router.get('/:id', requireRole('super_admin'), getFacultyById);
router.post('/', requireRole('super_admin'), createFaculty);
router.put('/:id', requireRole('super_admin'), updateFaculty);
router.delete('/:id', requireRole('super_admin'), deleteFaculty);

export default router;
