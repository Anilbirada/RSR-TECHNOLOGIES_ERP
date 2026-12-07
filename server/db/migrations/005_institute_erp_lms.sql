-- 005_institute_erp_lms.sql
-- RSR Technologies: Integrated Institute ERP, LMS, Attendance, Fees, Expenses & Career Management

CREATE TABLE IF NOT EXISTS institute_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  course_id UUID REFERENCES institute_courses(id) ON DELETE RESTRICT,
  trainer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  mode TEXT NOT NULL DEFAULT 'Offline / Classroom',
  start_date DATE NOT NULL,
  end_date DATE,
  schedule_time TEXT NOT NULL DEFAULT '10:00 AM - 12:00 PM',
  classroom TEXT DEFAULT 'Lab 1',
  capacity INT NOT NULL DEFAULT 30,
  status TEXT NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS institute_students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_no TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  enquiry_id UUID REFERENCES institute_enquiries(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT NOT NULL,
  dob DATE,
  qualification TEXT DEFAULT '',
  address TEXT DEFAULT '',
  emergency_contact TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Active',
  admission_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS institute_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES institute_students(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES institute_courses(id) ON DELETE RESTRICT,
  batch_id UUID REFERENCES institute_batches(id) ON DELETE SET NULL,
  fee_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  fee_paid NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount NUMERIC(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Enrolled',
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(student_id, course_id)
);

CREATE TABLE IF NOT EXISTS institute_fee_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_no TEXT UNIQUE NOT NULL,
  enrollment_id UUID NOT NULL REFERENCES institute_enrollments(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  payment_mode TEXT NOT NULL DEFAULT 'UPI',
  reference_no TEXT DEFAULT '',
  recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  paid_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS institute_student_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES institute_batches(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES institute_students(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL CHECK (status IN ('Present','Absent','Late','Leave')),
  marked_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(batch_id, student_id, attendance_date)
);

CREATE TABLE IF NOT EXISTS institute_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID REFERENCES institute_batches(id) ON DELETE CASCADE,
  course_id UUID REFERENCES institute_courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  due_date DATE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS institute_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES institute_assignments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES institute_students(id) ON DELETE CASCADE,
  submission_url TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  score NUMERIC(5,2),
  feedback TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Submitted',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  UNIQUE(assignment_id, student_id)
);

CREATE TABLE IF NOT EXISTS institute_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_no TEXT UNIQUE NOT NULL,
  student_id UUID NOT NULL REFERENCES institute_students(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES institute_courses(id) ON DELETE RESTRICT,
  issued_by UUID REFERENCES users(id) ON DELETE SET NULL,
  issued_at DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'Issued',
  UNIQUE(student_id, course_id)
);

CREATE TABLE IF NOT EXISTS institute_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_no TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_mode TEXT NOT NULL DEFAULT 'Bank Transfer',
  recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS institute_career_opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  opportunity_type TEXT NOT NULL DEFAULT 'Job',
  location TEXT DEFAULT '',
  skills_required TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Open',
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS institute_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inst_students_email ON institute_students(lower(email));
CREATE INDEX IF NOT EXISTS idx_inst_enrollments_student ON institute_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_inst_attendance_batch_date ON institute_student_attendance(batch_id, attendance_date);
