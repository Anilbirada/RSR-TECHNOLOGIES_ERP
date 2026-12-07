import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import {
  getPublicInstituteData,
  createEnquiry,
  listEnquiries,
  updateEnquiry,
  listAllCourses,
  upsertCourse,
  upsertSetting,
} from './institute.service.js';

const router = Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch((err) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  next(err);
});

// Public Institute Website Endpoints
router.get('/public', wrap(async (_req, res) => {
  const data = await getPublicInstituteData();
  res.json(data);
}));

router.post('/enquiries', wrap(async (req, res) => {
  const enq = await createEnquiry(req.body);
  res.status(201).json({
    message: 'Enquiry submitted successfully! Our admissions team will contact you shortly.',
    enquiry: enq,
  });
}));

// Admin-only Institute CMS Endpoints
router.use(authenticate, authorize('Super Admin', 'Admin', 'Sales Manager'));

router.get('/enquiries', wrap(async (_req, res) => {
  res.json(await listEnquiries());
}));

router.patch('/enquiries/:id', wrap(async (req, res) => {
  const updated = await updateEnquiry(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Enquiry not found' });
  res.json(updated);
}));

router.get('/courses', wrap(async (_req, res) => {
  res.json(await listAllCourses());
}));

router.post('/courses', wrap(async (req, res) => {
  if (!req.body.title) return res.status(400).json({ error: 'Course title is required' });
  res.status(201).json(await upsertCourse(null, req.body));
}));

router.patch('/courses/:id', wrap(async (req, res) => {
  const updated = await upsertCourse(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Course not found' });
  res.json(updated);
}));

router.put('/settings/:key', wrap(async (req, res) => {
  const saved = await upsertSetting(req.params.key, req.body);
  res.json(saved);
}));

export default router;
