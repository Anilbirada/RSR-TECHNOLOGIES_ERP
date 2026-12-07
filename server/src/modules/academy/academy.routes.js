import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import {
  getAcademyOverview,
  listBatches,
  createBatch,
  listStudents,
  createStudent,
  convertEnquiryToStudent,
  recordFeePayment,
  markStudentAttendance,
  listBatchAttendance,
  listAssignments,
  createAssignment,
  submitAssignment,
  reviewSubmission,
  listCertificates,
  issueCertificate,
  verifyCertificate,
  listExpenses,
  createExpense,
  listCareers,
  createCareer,
  getMyStudentPortal,
} from './academy.service.js';

const router = Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch((err) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  next(err);
});

// Public Certificate Verification
router.get('/certificates/verify/:certNo', wrap(async (req, res) => {
  const cert = await verifyCertificate(req.params.certNo);
  if (!cert) return res.status(404).json({ valid: false, error: 'Certificate not found' });
  res.json({ valid: true, certificate: cert });
}));

router.use(authenticate);

// Student self-service portal (strictly own records)
router.get('/my', wrap(async (req, res) => {
  res.json(await getMyStudentPortal(req.user));
}));

// Student submission
router.post('/assignments/:id/submit', wrap(async (req, res) => {
  res.status(201).json(await submitAssignment(req.params.id, req.body));
}));

// Executive Overview
router.get('/overview', authorize('Super Admin', 'Admin', 'Sales Manager', 'HR Manager', 'Finance Manager', 'Engineering Manager'), wrap(async (_req, res) => {
  res.json(await getAcademyOverview());
}));

// Batches
router.get('/batches', wrap(async (_req, res) => {
  res.json(await listBatches());
}));
router.post('/batches', authorize('Super Admin', 'Admin', 'Engineering Manager'), wrap(async (req, res) => {
  res.status(201).json(await createBatch(req.body, req.user.id));
}));

// Students & Admissions Conversion
router.get('/students', authorize('Super Admin', 'Admin', 'Sales Manager', 'HR Manager', 'Finance Manager', 'Engineering Manager'), wrap(async (_req, res) => {
  res.json(await listStudents());
}));
router.post('/students', authorize('Super Admin', 'Admin', 'Sales Manager'), wrap(async (req, res) => {
  res.status(201).json(await createStudent(req.body, req.user.id));
}));
router.post('/admissions/convert/:enquiryId', authorize('Super Admin', 'Admin', 'Sales Manager'), wrap(async (req, res) => {
  res.status(201).json(await convertEnquiryToStudent(req.params.enquiryId, req.body, req.user.id));
}));

// Student Fee Payments
router.post('/enrollments/:id/pay', authorize('Super Admin', 'Admin', 'Finance Manager'), wrap(async (req, res) => {
  res.status(201).json(await recordFeePayment(req.params.id, req.body, req.user.id));
}));

// Student Attendance
router.get('/attendance', wrap(async (req, res) => {
  res.json(await listBatchAttendance(req.query.batchId, req.query.date));
}));
router.post('/attendance', authorize('Super Admin', 'Admin', 'Engineering Manager', 'HR Manager'), wrap(async (req, res) => {
  res.status(200).json(await markStudentAttendance(req.body, req.user.id));
}));

// LMS Assignments & Reviews
router.get('/assignments', wrap(async (_req, res) => {
  res.json(await listAssignments());
}));
router.post('/assignments', authorize('Super Admin', 'Admin', 'Engineering Manager'), wrap(async (req, res) => {
  res.status(201).json(await createAssignment(req.body, req.user.id));
}));
router.patch('/submissions/:id/review', authorize('Super Admin', 'Admin', 'Engineering Manager'), wrap(async (req, res) => {
  const updated = await reviewSubmission(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Submission not found' });
  res.json(updated);
}));

// Certificates (Authorized issuance only)
router.get('/certificates', authorize('Super Admin', 'Admin', 'Engineering Manager'), wrap(async (_req, res) => {
  res.json(await listCertificates());
}));
router.post('/certificates', authorize('Super Admin', 'Admin'), wrap(async (req, res) => {
  res.status(201).json(await issueCertificate(req.body, req.user.id));
}));

// Expenses
router.get('/expenses', authorize('Super Admin', 'Admin', 'Finance Manager'), wrap(async (_req, res) => {
  res.json(await listExpenses());
}));
router.post('/expenses', authorize('Super Admin', 'Admin', 'Finance Manager'), wrap(async (req, res) => {
  res.status(201).json(await createExpense(req.body, req.user.id));
}));

// Career Opportunities
router.get('/careers', wrap(async (_req, res) => {
  res.json(await listCareers());
}));
router.post('/careers', authorize('Super Admin', 'Admin', 'HR Manager', 'Sales Manager'), wrap(async (req, res) => {
  res.status(201).json(await createCareer(req.body, req.user.id));
}));

export default router;
