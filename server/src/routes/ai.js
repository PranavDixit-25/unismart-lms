import express from 'express';
import { getInsights, getStudentRisk, getDashboardStats } from '../controllers/aiController.js';
import { chatWithAI } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/insights', getInsights);
router.post('/chat', chatWithAI);
router.get('/insights/student/:studentId', getStudentRisk);
router.get('/dashboard-stats', getDashboardStats);

export default router;
