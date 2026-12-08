import { query } from '../../db.js';

const DEFAULT_COURSES = [
  {
    slug: 'ai-generative-ai-engineering',
    title: 'Artificial Intelligence & Generative AI',
    category: 'Artificial Intelligence and Generative AI',
    overview: 'Comprehensive practical training in AI Fundamentals, Generative AI, Large Language Models (LLMs), Prompt Engineering, RAG, and Agentic AI workflows.',
    objectives: ['Understand AI & Machine Learning core principles', 'Build LLM-powered applications with Prompt Engineering & RAG', 'Design autonomous AI Agents and practical automation workflows'],
    skills: ['Artificial Intelligence', 'Generative AI', 'LLMs', 'Prompt Engineering', 'RAG', 'AI Agents', 'Machine Learning'],
    modules: ['AI & ML Fundamentals', 'Large Language Models & Prompt Engineering', 'Retrieval-Augmented Generation (RAG)', 'AI Application & Agent Development'],
    practical_exercises: 'Hands-on prompt labs, vector search pipelines, and document Q&A assistants.',
    project_info: 'Capstone: Build and deploy a domain-grounded Generative AI assistant.',
    prerequisites: 'Basic programming familiarity (Python recommended)',
    sort_order: 1,
  },
  {
    slug: 'python-programming-dsa',
    title: 'Programming & Software Development (Python, Java, JS, C)',
    category: 'Programming and Software Development',
    overview: 'Build strong programming foundations across Python, Java, JavaScript, and C with Object-Oriented Programming and Data Structures & Algorithms.',
    objectives: ['Master core syntax and problem-solving', 'Implement Data Structures & Algorithms cleanly', 'Apply Object-Oriented Programming principles'],
    skills: ['Python', 'Java', 'JavaScript', 'C Programming', 'DSA', 'OOP'],
    modules: ['Programming Fundamentals (C & Python)', 'Object-Oriented Programming (Java & Python)', 'Data Structures & Algorithms', 'Problem Solving & Coding Practice'],
    practical_exercises: 'Daily coding exercises, algorithmic challenges, and modular OOP labs.',
    project_info: 'Capstone: Command-line & modular software utility with clean architecture.',
    prerequisites: 'No prior coding experience required',
    sort_order: 2,
  },
  {
    slug: 'full-stack-web-development',
    title: 'Full-Stack Web Development (React, Node.js, Next.js, SQL)',
    category: 'Full-Stack Web Development',
    overview: 'End-to-end modern web application engineering with HTML, CSS, JavaScript, React.js, Next.js, Node.js, Express.js, REST APIs, MongoDB, and PostgreSQL.',
    objectives: ['Design responsive frontend interfaces with React.js & Next.js', 'Build secure REST APIs using Node.js & Express.js', 'Model relational and NoSQL databases with PostgreSQL & MongoDB'],
    skills: ['HTML & CSS', 'JavaScript', 'React.js', 'Next.js', 'Node.js', 'Express.js', 'PostgreSQL', 'MongoDB'],
    modules: ['HTML, CSS & Modern JavaScript', 'Frontend Engineering with React.js & Next.js', 'Backend APIs with Node.js & Express.js', 'Databases (PostgreSQL & MongoDB) & Full-Stack Project'],
    practical_exercises: 'Build responsive UI components, authenticated APIs, and database schemas.',
    project_info: 'Capstone: Deploy a full-stack web application with authentication and database persistence.',
    prerequisites: 'Basic computer and internet literacy',
    sort_order: 3,
  },
  {
    slug: 'data-science-analytics',
    title: 'Data Science & Business Analytics',
    category: 'Data Science and Analytics',
    overview: 'Practical training in Python for Data Analysis, NumPy, Pandas, Data Visualization, Power BI, SQL for Analytics, and Machine Learning Applications.',
    objectives: ['Clean, transform, and analyze datasets using Python, NumPy & Pandas', 'Query analytical datasets using SQL', 'Create interactive dashboards in Power BI and apply ML models'],
    skills: ['Data Science', 'Python', 'NumPy', 'Pandas', 'Power BI', 'SQL', 'Machine Learning'],
    modules: ['Data Science & Statistics Fundamentals', 'Python for Data Analysis (NumPy & Pandas)', 'SQL for Analytics & Data Visualization', 'Power BI Dashboards & ML Applications'],
    practical_exercises: 'Exploratory data analysis notebooks, SQL reporting queries, and BI dashboards.',
    project_info: 'Capstone: End-to-end analytical dashboard and predictive model.',
    prerequisites: 'Basic mathematics and spreadsheet familiarity',
    sort_order: 4,
  },
  {
    slug: 'cloud-computing-devops',
    title: 'Cloud Computing & DevOps',
    category: 'Cloud and DevOps',
    overview: 'Foundational to practical skills in Cloud Computing, AWS, Microsoft Azure, Docker, Git & GitHub, CI/CD pipelines, and Application Deployment.',
    objectives: ['Understand cloud architecture on AWS and Microsoft Azure', 'Containerize applications using Docker', 'Automate builds and deployments with Git, GitHub & CI/CD'],
    skills: ['Cloud Computing', 'AWS', 'Microsoft Azure', 'Docker', 'Git & GitHub', 'CI/CD', 'Deployment'],
    modules: ['Cloud Computing, AWS & Azure Fundamentals', 'Version Control with Git & GitHub', 'Containerization with Docker', 'CI/CD Pipelines & Cloud Application Deployment'],
    practical_exercises: 'Containerize full-stack apps and configure automated CI/CD workflows.',
    project_info: 'Capstone: Containerized cloud deployment with automated pipeline.',
    prerequisites: 'Basic programming or system administration familiarity',
    sort_order: 5,
  },
  {
    slug: 'software-testing-automation',
    title: 'Software Testing & Test Automation',
    category: 'Software Testing and Automation',
    overview: 'Comprehensive QA engineering covering Manual Testing, Software Testing Fundamentals, API Testing, Selenium Automation, and Playwright.',
    objectives: ['Write structured test plans, test cases, and bug reports', 'Automate REST API verification', 'Build reliable browser automation suites with Selenium & Playwright'],
    skills: ['Manual Testing', 'API Testing', 'Selenium', 'Playwright', 'Test Automation'],
    modules: ['Software Testing Fundamentals & Manual QA', 'API Testing & Validation', 'Browser Automation with Selenium', 'Modern E2E Automation with Playwright'],
    practical_exercises: 'End-to-end test suite authoring, defect tracking, and API assertions.',
    project_info: 'Capstone: Automated E2E regression suite for a live web application.',
    prerequisites: 'Basic computer literacy',
    sort_order: 6,
  },
];

let seededDefaults = false;

export async function ensureInstituteDefaults() {
  if (seededDefaults) return;
  const countRes = await query('SELECT count(*)::int AS cnt FROM institute_courses');
  if ((countRes.rows[0]?.cnt || 0) === 0) {
    for (const c of DEFAULT_COURSES) {
      await query(
        `INSERT INTO institute_courses
         (slug, title, category, overview, objectives, skills, modules, practical_exercises, project_info, prerequisites, sort_order)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7::jsonb,$8,$9,$10,$11)
         ON CONFLICT (slug) DO NOTHING`,
        [
          c.slug, c.title, c.category, c.overview,
          JSON.stringify(c.objectives), JSON.stringify(c.skills), JSON.stringify(c.modules),
          c.practical_exercises, c.project_info, c.prerequisites, c.sort_order,
        ]
      );
    }
  }
  const settingsRes = await query("SELECT key FROM institute_settings WHERE key = 'contact'");
  if (!settingsRes.rows.length) {
    await query(
      `INSERT INTO institute_settings (key, value) VALUES ('contact', $1::jsonb) ON CONFLICT (key) DO NOTHING`,
      [JSON.stringify({
        address: 'Admin-configurable: Update verified campus address in Admin CMS',
        phone: 'Admin-configurable: Update official phone number',
        email: 'admissions@rsrtechnologies.com',
        website: 'https://www.rsrtechnologies.co.in',
        working_hours: 'Mon - Sat: 9:00 AM - 6:00 PM (Confirm in Admin CMS)',
        whatsapp: '',
        maps_url: '',
      })]
    );
  }
  seededDefaults = true;
}

export async function getPublicInstituteData() {
  await ensureInstituteDefaults();
  const [courses, events, trainers, settingsRows] = await Promise.all([
    query('SELECT * FROM institute_courses WHERE is_active = true ORDER BY sort_order ASC, created_at ASC'),
    query('SELECT * FROM institute_events WHERE is_published = true ORDER BY created_at DESC'),
    query('SELECT * FROM institute_trainers WHERE is_published = true ORDER BY created_at ASC'),
    query('SELECT key, value FROM institute_settings'),
  ]);
  const settings = {};
  for (const row of settingsRows.rows) settings[row.key] = row.value;
  return {
    courses: courses.rows,
    events: events.rows,
    trainers: trainers.rows,
    settings,
  };
}

export async function createEnquiry(payload) {
  const { student_name, email, mobile, course_interest, qualification, learning_mode, message } = payload;
  if (!student_name?.trim() || !email?.trim() || !mobile?.trim() || !course_interest?.trim()) {
    const err = new Error('Student name, email, mobile number, and course interest are required.');
    err.status = 400;
    throw err;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    const err = new Error('Please enter a valid email address.');
    err.status = 400;
    throw err;
  }
  const digits = mobile.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    const err = new Error('Please enter a valid 10-to-15 digit mobile number.');
    err.status = 400;
    throw err;
  }

  const dup = await query(
    `SELECT id, enquiry_no FROM institute_enquiries
     WHERE lower(email) = lower($1) AND course_interest = $2
       AND created_at > now() - interval '24 hours'
     LIMIT 1`,
    [email.trim(), course_interest.trim()]
  );
  if (dup.rows.length) {
    const err = new Error(`An enquiry (${dup.rows[0].enquiry_no}) for this course was already received in the last 24 hours.`);
    err.status = 409;
    throw err;
  }

  const enquiryNo = `ENQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const res = await query(
    `INSERT INTO institute_enquiries
     (enquiry_no, student_name, email, mobile, course_interest, qualification, learning_mode, message, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'Enquiry Received')
     RETURNING *`,
    [
      enquiryNo,
      student_name.trim(),
      email.trim(),
      mobile.trim(),
      course_interest.trim(),
      qualification?.trim() || '',
      learning_mode?.trim() || 'Offline / Classroom',
      message?.trim() || '',
    ]
  );
  return res.rows[0];
}

export async function listEnquiries() {
  const res = await query('SELECT * FROM institute_enquiries ORDER BY created_at DESC');
  return res.rows;
}

export async function updateEnquiry(id, { status, follow_up_notes }) {
  const res = await query(
    `UPDATE institute_enquiries
     SET status = COALESCE($2, status),
         follow_up_notes = COALESCE($3, follow_up_notes),
         updated_at = now()
     WHERE id = $1
     RETURNING *`,
    [id, status || null, follow_up_notes ?? null]
  );
  return res.rows[0] || null;
}

export async function listAllCourses() {
  await ensureInstituteDefaults();
  const res = await query('SELECT * FROM institute_courses ORDER BY sort_order ASC, created_at ASC');
  return res.rows;
}

export async function upsertCourse(id, body) {
  const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  if (id) {
    const res = await query(
      `UPDATE institute_courses
       SET title = COALESCE($2, title),
           category = COALESCE($3, category),
           overview = COALESCE($4, overview),
           duration = COALESCE($5, duration),
           fees = COALESCE($6, fees),
           delivery_mode = COALESCE($7, delivery_mode),
           is_active = COALESCE($8, is_active),
           updated_at = now()
       WHERE id = $1
       RETURNING *`,
      [id, body.title, body.category, body.overview, body.duration, body.fees, body.delivery_mode, body.is_active]
    );
    return res.rows[0];
  }
  const res = await query(
    `INSERT INTO institute_courses (slug, title, category, overview, duration, fees, delivery_mode, prerequisites)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING *`,
    [
      slug,
      body.title,
      body.category || 'Artificial Intelligence and Generative AI',
      body.overview || '',
      body.duration || 'Admin-configurable (Contact Admissions)',
      body.fees || 'Contact Admissions for Fee Structure',
      body.delivery_mode || 'Classroom & Instructor-Led Online',
      body.prerequisites || 'Basic computer literacy',
    ]
  );
  return res.rows[0];
}

export async function upsertSetting(key, value) {
  const res = await query(
    `INSERT INTO institute_settings (key, value, updated_at)
     VALUES ($1, $2::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
     RETURNING *`,
    [key, JSON.stringify(value)]
  );
  return res.rows[0];
}
