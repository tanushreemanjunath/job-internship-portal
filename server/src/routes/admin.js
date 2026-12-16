import { Router } from 'express';
import User from '../models/User.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.get('/stats', protect, allowRoles('admin'), async (_req, res, next) => {
  try {
    const [students, recruiters, jobs, applications] = await Promise.all([
      User.countDocuments({ role: 'student' }), User.countDocuments({ role: 'recruiter' }),
      Job.countDocuments(), Application.countDocuments()
    ]);
    res.json({ students, recruiters, jobs, applications });
  } catch (e) { next(e); }
});
export default router;
