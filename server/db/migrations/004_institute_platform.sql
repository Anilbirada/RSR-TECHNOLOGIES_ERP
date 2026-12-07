-- 004_institute_platform.sql
-- RSR Technologies: Information Sciences & IT Training Institute CMS & Admissions

CREATE TABLE IF NOT EXISTS institute_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS institute_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  overview TEXT NOT NULL,
  objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  modules JSONB NOT NULL DEFAULT '[]'::jsonb,
  practical_exercises TEXT DEFAULT '',
  project_info TEXT DEFAULT '',
  prerequisites TEXT DEFAULT 'Basic computer literacy',
  duration TEXT DEFAULT 'Admin-configurable (Contact Admissions)',
  delivery_mode TEXT DEFAULT 'Classroom & Instructor-Led Online',
  eligibility TEXT DEFAULT 'Students, Graduates & Working Professionals',
  fees TEXT DEFAULT 'Contact Admissions for Fee Structure',
  admission_info TEXT DEFAULT 'Submit an enquiry form; our admissions team will contact you with batch schedules and formalities.',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS institute_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_no TEXT UNIQUE NOT NULL,
  student_name TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT NOT NULL,
  course_interest TEXT NOT NULL,
  qualification TEXT DEFAULT '',
  learning_mode TEXT DEFAULT 'Offline / Classroom',
  message TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Enquiry Received',
  follow_up_notes TEXT DEFAULT '',
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS institute_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Workshop',
  description TEXT NOT NULL DEFAULT '',
  event_date TEXT DEFAULT 'To be announced',
  location TEXT DEFAULT 'RSR Technologies Campus / Online',
  registration_info TEXT DEFAULT 'Contact Admissions',
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS institute_trainers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  specializations TEXT NOT NULL DEFAULT '',
  experience TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  courses_handled TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_institute_courses_cat ON institute_courses(category, is_active);
CREATE INDEX IF NOT EXISTS idx_institute_enquiries_email ON institute_enquiries(lower(email), course_interest);
