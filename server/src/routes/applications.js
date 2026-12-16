import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { randomUUID } from 'crypto';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.resolve('uploads')),
  filename: (_req, file, cb) => cb(null, `${randomUUID()}.pdf`)
});
const upload = multer({
  storage, limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const valid = file.mimetype === 'application/pdf' && path.extname(file.originalname).toLowerCase() === '.pdf';
    cb(valid ? null : new Error('Only PDF resumes are accepted'), valid);
  }
});

router.post('/:jobId', protect, allowRoles('student'), upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please attach a PDF resume' });
    if (!await Job.findById(req.params.jobId)) return res.status(404).json({ message: 'Job not found' });
    const application = await Application.create({
      job: req.params.jobId, student: req.user.id, resumePath: `/uploads/${req.file.filename}`
    });
    res.status(201).json({ message: 'Application submitted', application });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'You have already applied for this opportunity' });
    next(e);
  }
});

router.get('/mine', protect, allowRoles('student'), async (req, res, next) => {
  try {
    res.json(await Application.find({ student: req.user.id }).populate('job').sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

router.get('/job/:jobId', protect, allowRoles('recruiter', 'admin'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== 'admin' && String(job.createdBy) !== req.user.id)
      return res.status(403).json({ message: 'Not your job posting' });
    res.json(await Application.find({ job: job.id }).populate('student', 'name email').populate('job', 'title company'));
  } catch (e) { next(e); }
});

router.patch('/:id/status', protect, allowRoles('recruiter', 'admin'), async (req, res, next) => {
  try {
    const allowed = ['Under Review', 'Shortlisted', 'Rejected', 'Selected'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
    const application = await Application.findById(req.params.id).populate('job');
    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (req.user.role !== 'admin' && String(application.job.createdBy) !== req.user.id)
      return res.status(403).json({ message: 'Not your application to manage' });
    application.status = req.body.status;
    await application.save();
    res.json(application);
  } catch (e) { next(e); }
});
export default router;
