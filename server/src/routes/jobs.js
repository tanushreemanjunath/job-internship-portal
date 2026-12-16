import { Router } from 'express';
import Job from '../models/Job.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.type && ['Job', 'Internship'].includes(req.query.type)) filter.type = req.query.type;
    if (req.query.q) filter.$or = [
      { title: { $regex: req.query.q, $options: 'i' } },
      { company: { $regex: req.query.q, $options: 'i' } },
      { skills: { $regex: req.query.q, $options: 'i' } }
    ];
    res.json(await Job.find(filter).populate('createdBy', 'name company').sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

router.post('/', protect, allowRoles('recruiter', 'admin'), async (req, res, next) => {
  try {
    const { title, company, location, type, description, skills } = req.body;
    if (!title || !company || !description) return res.status(400).json({ message: 'Title, company and description are required' });
    const job = await Job.create({ title, company, location, type, description, skills: Array.isArray(skills) ? skills : [], createdBy: req.user.id });
    res.status(201).json(job);
  } catch (e) { next(e); }
});

router.delete('/:id', protect, allowRoles('recruiter', 'admin'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== 'admin' && String(job.createdBy) !== req.user.id)
      return res.status(403).json({ message: 'You can delete only your own posting' });
    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  } catch (e) { next(e); }
});
export default router;
