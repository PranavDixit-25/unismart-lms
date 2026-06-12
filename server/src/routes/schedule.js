import express from 'express';
import {
  createSchedule,
  getSchedules,
  deleteSchedule
} from '../controllers/scheduleController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', requireRole('super_admin'), createSchedule);
router.get('/', requireRole('super_admin', 'faculty'), getSchedules);
router.delete('/:id', requireRole('super_admin'), deleteSchedule);

export default router;
