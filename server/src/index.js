import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';
import dayjs from 'dayjs';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*'}));

// Data loading helpers
const dataDir = path.join(__dirname, 'data');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf-8'));
const writeJson = (file, data) => fs.writeFileSync(path.join(dataDir, file), JSON.stringify(data, null, 2));

// In-memory data (mutated on write; persisted to JSON files)
let students = readJson('students.json');
let mentors = readJson('mentors.json');
let internships = readJson('internships.json');
let applications = readJson('applications.json');
let feedback = readJson('feedback.json');

// Simple role-based access using headers
const roles = {
  STUDENT: 'student',
  MENTOR: 'mentor',
  ADMIN: 'admin',
  RECRUITER: 'recruiter',
};

const requireRole = (allowed) => (req, res, next) => {
  const role = (req.headers['x-role'] || '').toLowerCase();
  if (!allowed.includes(role)) return res.status(403).json({ error: 'Forbidden' });
  req.role = role;
  req.userId = req.headers['x-user-id'] || null;
  next();
};

// Health
app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// Auth (dummy)
app.post('/api/auth/login', (req, res) => {
  const { role, userId } = req.body || {};
  return res.json({ ok: true, role, userId });
});

// Students CRUD
app.get('/api/students', requireRole([roles.ADMIN, roles.MENTOR, roles.RECRUITER, roles.STUDENT]), (req, res) => {
  if (req.role === roles.STUDENT && req.userId) {
    return res.json(students.filter((s) => s.id === req.userId));
  }
  res.json(students);
});

app.get('/api/students/:id', requireRole([roles.ADMIN, roles.MENTOR, roles.RECRUITER, roles.STUDENT]), (req, res) => {
  const s = students.find((x) => x.id === req.params.id);
  if (!s) return res.status(404).json({ error: 'Not found' });
  if (req.role === roles.STUDENT && req.userId !== s.id) return res.status(403).json({ error: 'Forbidden' });
  res.json(s);
});

app.post('/api/students', requireRole([roles.ADMIN]), (req, res) => {
  const id = uuidv4();
  const newS = { id, ...req.body };
  students.push(newS);
  writeJson('students.json', students);
  res.status(201).json(newS);
});

app.put('/api/students/:id', requireRole([roles.ADMIN, roles.STUDENT]), (req, res) => {
  const idx = students.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  if (req.role === roles.STUDENT && req.userId !== students[idx].id) return res.status(403).json({ error: 'Forbidden' });
  students[idx] = { ...students[idx], ...req.body };
  writeJson('students.json', students);
  res.json(students[idx]);
});

// Mentors (read-only list)
app.get('/api/mentors', requireRole([roles.ADMIN, roles.MENTOR, roles.RECRUITER, roles.STUDENT]), (req, res) => {
  res.json(mentors);
});

// Internships CRUD
app.get('/api/internships', (req, res) => res.json(internships));

app.post('/api/internships', requireRole([roles.ADMIN]), (req, res) => {
  const id = uuidv4();
  const newI = { id, ...req.body };
  internships.push(newI);
  writeJson('internships.json', internships);
  res.status(201).json(newI);
});

app.put('/api/internships/:id', requireRole([roles.ADMIN]), (req, res) => {
  const idx = internships.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  internships[idx] = { ...internships[idx], ...req.body };
  writeJson('internships.json', internships);
  res.json(internships[idx]);
});

app.delete('/api/internships/:id', requireRole([roles.ADMIN]), (req, res) => {
  const idx = internships.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const removed = internships.splice(idx, 1)[0];
  writeJson('internships.json', internships);
  res.json(removed);
});

// Applications
// status: applied, approved, interview_scheduled, offered, rejected
app.get('/api/applications', requireRole([roles.ADMIN, roles.MENTOR, roles.STUDENT, roles.RECRUITER]), (req, res) => {
  if (req.role === roles.STUDENT && req.userId) {
    return res.json(applications.filter((a) => a.studentId === req.userId));
  }
  res.json(applications);
});

app.post('/api/applications', requireRole([roles.STUDENT]), (req, res) => {
  const { studentId, internshipId } = req.body;
  if (req.userId !== studentId) return res.status(403).json({ error: 'Forbidden' });
  const id = uuidv4();
  const newA = { id, studentId, internshipId, status: 'applied', createdAt: new Date().toISOString() };
  applications.push(newA);
  writeJson('applications.json', applications);
  res.status(201).json(newA);
});

app.put('/api/applications/:id', requireRole([roles.ADMIN, roles.MENTOR, roles.STUDENT]), (req, res) => {
  const idx = applications.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const appn = applications[idx];
  if (req.role === roles.STUDENT && req.userId !== appn.studentId) return res.status(403).json({ error: 'Forbidden' });
  applications[idx] = { ...appn, ...req.body };
  writeJson('applications.json', applications);
  res.json(applications[idx]);
});

// Mentor approvals
app.post('/api/applications/:id/approve', requireRole([roles.MENTOR, roles.ADMIN]), (req, res) => {
  const idx = applications.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  applications[idx].status = 'approved';
  if (req.body.feedback) {
    const fb = { studentId: applications[idx].studentId, internshipId: applications[idx].internshipId, feedbackText: req.body.feedback, completionStatus: 'in-progress' };
    const existingIdx = feedback.findIndex((f) => f.studentId === fb.studentId && f.internshipId === fb.internshipId);
    if (existingIdx >= 0) feedback[existingIdx] = { ...feedback[existingIdx], ...fb };
    else feedback.push(fb);
    writeJson('feedback.json', feedback);
  }
  writeJson('applications.json', applications);
  res.json(applications[idx]);
});

app.post('/api/applications/:id/reject', requireRole([roles.MENTOR, roles.ADMIN]), (req, res) => {
  const idx = applications.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  applications[idx].status = 'rejected';
  writeJson('applications.json', applications);
  res.json(applications[idx]);
});

// Schedule interview
app.post('/api/applications/:id/schedule', requireRole([roles.ADMIN, roles.MENTOR]), (req, res) => {
  const idx = applications.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const { date } = req.body;
  applications[idx].status = 'interview_scheduled';
  applications[idx].interviewDate = date || dayjs().add(3, 'day').toISOString();
  writeJson('applications.json', applications);
  res.json(applications[idx]);
});

// Offer made
app.post('/api/applications/:id/offer', requireRole([roles.ADMIN, roles.RECRUITER]), (req, res) => {
  const idx = applications.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  applications[idx].status = 'offered';
  applications[idx].offerDetails = req.body.offerDetails || 'Offer extended';
  writeJson('applications.json', applications);
  res.json(applications[idx]);
});

// Feedback and completion
app.get('/api/feedback/:studentId/:internshipId', requireRole([roles.ADMIN, roles.MENTOR, roles.STUDENT]), (req, res) => {
  const item = feedback.find((f) => f.studentId === req.params.studentId && f.internshipId === req.params.internshipId);
  if (!item) return res.status(404).json({ error: 'Not found' });
  if (req.role === roles.STUDENT && req.userId !== req.params.studentId) return res.status(403).json({ error: 'Forbidden' });
  res.json(item);
});

app.post('/api/feedback/:studentId/:internshipId', requireRole([roles.MENTOR, roles.ADMIN]), (req, res) => {
  const { feedbackText, completionStatus } = req.body || {};
  const idx = feedback.findIndex((f) => f.studentId === req.params.studentId && f.internshipId === req.params.internshipId);
  if (idx === -1) feedback.push({ studentId: req.params.studentId, internshipId: req.params.internshipId, feedbackText: feedbackText || '', completionStatus: completionStatus || 'in-progress' });
  else feedback[idx] = { ...feedback[idx], feedbackText: feedbackText || feedback[idx].feedbackText, completionStatus: completionStatus || feedback[idx].completionStatus };
  writeJson('feedback.json', feedback);
  res.json(idx === -1 ? feedback[feedback.length - 1] : feedback[idx]);
});

// Certificate PDF
app.get('/api/certificates/:studentId/:internshipId', requireRole([roles.ADMIN, roles.MENTOR, roles.STUDENT]), (req, res) => {
  const s = students.find((x) => x.id === req.params.studentId);
  const i = internships.find((x) => x.id === req.params.internshipId);
  if (!s || !i) return res.status(404).json({ error: 'Not found' });
  if (req.role === roles.STUDENT && req.userId !== s.id) return res.status(403).json({ error: 'Forbidden' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename=certificate-${s.id}-${i.id}.pdf`);
  const doc = new PDFDocument();
  doc.pipe(res);
  doc.fontSize(24).text('Internship Completion Certificate', { align: 'center' });
  doc.moveDown();
  doc.fontSize(14).text(`This is to certify that ${s.name} from ${s.department} has successfully completed the internship at ${i.companyName} as ${i.position}.`);
  doc.moveDown();
  doc.text(`Duration: ${i.duration} | Stipend: ${i.stipend}`);
  doc.moveDown();
  doc.text(`Date: ${dayjs().format('YYYY-MM-DD')}`);
  doc.end();
});

// Matching engine: simple skill + department match
app.get('/api/match/:studentId', requireRole([roles.ADMIN, roles.MENTOR, roles.STUDENT]), (req, res) => {
  const s = students.find((x) => x.id === req.params.studentId);
  if (!s) return res.status(404).json({ error: 'Student not found' });
  if (req.role === roles.STUDENT && req.userId !== s.id) return res.status(403).json({ error: 'Forbidden' });
  const skillSet = new Set((s.skills || []).map((x) => x.toLowerCase()));
  const rec = internships
    .map((it) => {
      const reqSkills = (it.requiredSkills || []).map((x) => x.toLowerCase());
      const overlap = reqSkills.filter((sk) => skillSet.has(sk));
      const deptEligible = (it.departmentEligibility || []).includes(s.department);
      const score = (deptEligible ? 2 : 0) + overlap.length;
      return { ...it, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  res.json(rec);
});

// Recruiter: eligible students for an internship
app.get('/api/recruiters/eligible', requireRole([roles.RECRUITER, roles.ADMIN]), (req, res) => {
  const { internshipId } = req.query;
  const it = internships.find((x) => x.id === internshipId);
  if (!it) return res.status(404).json({ error: 'Internship not found' });
  const reqSkills = new Set((it.requiredSkills || []).map((x) => x.toLowerCase()));
  const list = students.filter((s) => (it.departmentEligibility || []).includes(s.department) && (s.skills || []).some((sk) => reqSkills.has(sk.toLowerCase())));
  res.json(list);
});

// Analytics
app.get('/api/analytics', requireRole([roles.ADMIN]), (req, res) => {
  const placedStudentIds = new Set(applications.filter((a) => a.status === 'offered').map((a) => a.studentId));
  const unplacedCount = students.filter((s) => !placedStudentIds.has(s.id)).length;
  const totalApplications = applications.length;
  const upcomingInterviews = applications.filter((a) => a.status === 'interview_scheduled' && dayjs(a.interviewDate).isAfter(dayjs())).length;
  res.json({ unplacedCount, totalApplications, upcomingInterviews });
});

// Utility: join applications with student and internship data
app.get('/api/applications/enriched', requireRole([roles.ADMIN, roles.MENTOR, roles.RECRUITER, roles.STUDENT]), (req, res) => {
  const enrich = (a) => ({
    ...a,
    student: students.find((s) => s.id === a.studentId) || null,
    internship: internships.find((i) => i.id === a.internshipId) || null,
  });
  const list = req.role === roles.STUDENT && req.userId ? applications.filter((a) => a.studentId === req.userId) : applications;
  res.json(list.map(enrich));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
