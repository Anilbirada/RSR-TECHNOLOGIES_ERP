import { query } from '../../db.js';
import { withTransaction } from '../../db/transaction.js';

async function logAudit(client, actorId, action, entityType, entityId, details = {}) {
  await client.query(
    `INSERT INTO institute_audit_logs (actor_id, action, entity_type, entity_id, details)
     VALUES ($1, $2, $3, $4, $5::jsonb)`,
    [actorId || null, action, entityType, String(entityId), JSON.stringify(details)]
  );
}

export async function getAcademyOverview() {
  const [students, batches, enrollments, fees, expenses, enquiries, certificates, careers] = await Promise.all([
    query(`SELECT count(*)::int AS total, count(*) FILTER (WHERE status = 'Active')::int AS active FROM institute_students`),
    query(`SELECT count(*)::int AS total, count(*) FILTER (WHERE status = 'Active')::int AS active FROM institute_batches`),
    query(`SELECT count(*)::int AS total FROM institute_enrollments`),
    query(`SELECT COALESCE(sum(fee_total - discount),0)::numeric AS expected, COALESCE(sum(fee_paid),0)::numeric AS collected FROM institute_enrollments`),
    query(`SELECT COALESCE(sum(amount),0)::numeric AS total FROM institute_expenses`),
    query(`SELECT count(*)::int AS total, count(*) FILTER (WHERE status = 'Admission Confirmed')::int AS converted FROM institute_enquiries`),
    query(`SELECT count(*)::int AS total FROM institute_certificates WHERE status = 'Issued'`),
    query(`SELECT count(*)::int AS total FROM institute_career_opportunities WHERE status = 'Open'`),
  ]);

  const expected = Number(fees.rows[0]?.expected || 0);
  const collected = Number(fees.rows[0]?.collected || 0);
  const totalExpenses = Number(expenses.rows[0]?.total || 0);

  return {
    students: students.rows[0],
    batches: batches.rows[0],
    enrollments: enrollments.rows[0]?.total || 0,
    finance: {
      expected_fees: expected,
      fees_collected: collected,
      outstanding_fees: Math.max(0, expected - collected),
      total_expenses: totalExpenses,
      net_balance: collected - totalExpenses,
    },
    enquiries: enquiries.rows[0],
    certificates_issued: certificates.rows[0]?.total || 0,
    open_careers: careers.rows[0]?.total || 0,
  };
}

export async function listBatches() {
  const res = await query(`
    SELECT b.*, c.title AS course_title, u.name AS trainer_name,
           (SELECT count(*)::int FROM institute_enrollments e WHERE e.batch_id = b.id) AS enrolled_count
    FROM institute_batches b
    LEFT JOIN institute_courses c ON c.id = b.course_id
    LEFT JOIN users u ON u.id = b.trainer_id
    ORDER BY b.created_at DESC
  `);
  return res.rows;
}

export async function createBatch(body, actorId) {
  const { name, course_id, trainer_id, mode, start_date, end_date, schedule_time, classroom, capacity } = body;
  if (!name || !course_id || !start_date) {
    const err = new Error('Batch name, course_id, and start_date are required');
    err.status = 400;
    throw err;
  }

  return withTransaction(async (client) => {
    // Prevent conflicting trainer or classroom at same schedule_time
    if (trainer_id && schedule_time) {
      const conflict = await client.query(
        `SELECT batch_code FROM institute_batches
         WHERE status = 'Active' AND trainer_id = $1 AND schedule_time = $2 LIMIT 1`,
        [trainer_id, schedule_time]
      );
      if (conflict.rows.length) {
        const err = new Error(`Trainer schedule conflict with active batch ${conflict.rows[0].batch_code}`);
        err.status = 409;
        throw err;
      }
    }
    if (classroom && schedule_time && mode !== 'Live Online') {
      const roomConflict = await client.query(
        `SELECT batch_code FROM institute_batches
         WHERE status = 'Active' AND classroom = $1 AND schedule_time = $2 LIMIT 1`,
        [classroom, schedule_time]
      );
      if (roomConflict.rows.length) {
        const err = new Error(`Classroom ${classroom} already booked for ${schedule_time} (${roomConflict.rows[0].batch_code})`);
        err.status = 409;
        throw err;
      }
    }

    const batchCode = `BCH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const ins = await client.query(
      `INSERT INTO institute_batches (batch_code, name, course_id, trainer_id, mode, start_date, end_date, schedule_time, classroom, capacity)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [batchCode, name, course_id, trainer_id || null, mode || 'Offline / Classroom', start_date, end_date || null, schedule_time || '10:00 AM - 12:00 PM', classroom || 'Lab 1', Number(capacity || 30)]
    );
    await logAudit(client, actorId, 'CREATE_BATCH', 'batch', ins.rows[0].id, { batch_code: batchCode });
    return ins.rows[0];
  });
}

export async function listStudents() {
  const res = await query(`
    SELECT s.*,
           COALESCE(json_agg(json_build_object(
             'enrollment_id', e.id, 'course_id', e.course_id, 'course_title', c.title,
             'batch_id', e.batch_id, 'batch_name', b.name,
             'fee_total', e.fee_total, 'fee_paid', e.fee_paid, 'discount', e.discount, 'status', e.status
           )) FILTER (WHERE e.id IS NOT NULL), '[]') AS enrollments
    FROM institute_students s
    LEFT JOIN institute_enrollments e ON e.student_id = s.id
    LEFT JOIN institute_courses c ON c.id = e.course_id
    LEFT JOIN institute_batches b ON b.id = e.batch_id
    GROUP BY s.id
    ORDER BY s.created_at DESC
  `);
  return res.rows;
}

export async function createStudent(body, actorId) {
  const { full_name, email, mobile, qualification, address, emergency_contact, course_id, batch_id, fee_total, discount } = body;
  if (!full_name || !email || !mobile) {
    const err = new Error('Full name, email, and mobile are required');
    err.status = 400;
    throw err;
  }

  return withTransaction(async (client) => {
    const studentNo = `STU-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const stuRes = await client.query(
      `INSERT INTO institute_students (student_no, full_name, email, mobile, qualification, address, emergency_contact)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [studentNo, full_name.trim(), email.trim(), mobile.trim(), qualification || '', address || '', emergency_contact || '']
    );
    const student = stuRes.rows[0];
    let enrollment = null;
    if (course_id) {
      const enrRes = await client.query(
        `INSERT INTO institute_enrollments (student_id, course_id, batch_id, fee_total, discount)
         VALUES ($1,$2,$3,$4,$5) RETURNING *`,
        [student.id, course_id, batch_id || null, Number(fee_total || 0), Number(discount || 0)]
      );
      enrollment = enrRes.rows[0];
    }
    await logAudit(client, actorId, 'CREATE_STUDENT', 'student', student.id, { student_no: studentNo });
    return { student, enrollment };
  });
}

export async function convertEnquiryToStudent(enquiryId, body, actorId) {
  return withTransaction(async (client) => {
    const enqRes = await client.query('SELECT * FROM institute_enquiries WHERE id = $1', [enquiryId]);
    const enq = enqRes.rows[0];
    if (!enq) {
      const err = new Error('Enquiry not found');
      err.status = 404;
      throw err;
    }

    const courseRes = await client.query(
      'SELECT id FROM institute_courses WHERE id = $1 OR title = $2 LIMIT 1',
      [body.course_id || null, enq.course_interest]
    );
    const courseId = courseRes.rows[0]?.id || body.course_id;
    if (!courseId) {
      const err = new Error('Target course not found for enrollment');
      err.status = 400;
      throw err;
    }

    const studentNo = `STU-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const stuRes = await client.query(
      `INSERT INTO institute_students (student_no, enquiry_id, full_name, email, mobile, qualification)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [studentNo, enq.id, enq.student_name, enq.email, enq.mobile, enq.qualification || '']
    );
    const student = stuRes.rows[0];

    const enrRes = await client.query(
      `INSERT INTO institute_enrollments (student_id, course_id, batch_id, fee_total, discount)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [student.id, courseId, body.batch_id || null, Number(body.fee_total || 0), Number(body.discount || 0)]
    );

    await client.query(
      `UPDATE institute_enquiries SET status = 'Admission Confirmed', updated_at = now() WHERE id = $1`,
      [enq.id]
    );

    await logAudit(client, actorId, 'ADMISSION_CONVERT', 'student', student.id, { enquiry_no: enq.enquiry_no, student_no: studentNo });
    return { student, enrollment: enrRes.rows[0] };
  });
}

export async function recordFeePayment(enrollmentId, body, actorId) {
  const amt = Number(body.amount);
  if (!amt || amt <= 0) {
    const err = new Error('Valid positive payment amount is required');
    err.status = 400;
    throw err;
  }

  return withTransaction(async (client) => {
    const enrRes = await client.query('SELECT * FROM institute_enrollments WHERE id = $1 FOR UPDATE', [enrollmentId]);
    const enr = enrRes.rows[0];
    if (!enr) {
      const err = new Error('Enrollment not found');
      err.status = 404;
      throw err;
    }

    const receiptNo = `RCP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const payRes = await client.query(
      `INSERT INTO institute_fee_payments (receipt_no, enrollment_id, amount, payment_mode, reference_no, recorded_by)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [receiptNo, enrollmentId, amt, body.payment_mode || 'UPI', body.reference_no || '', actorId || null]
    );

    const upd = await client.query(
      `UPDATE institute_enrollments SET fee_paid = fee_paid + $2 WHERE id = $1 RETURNING *`,
      [enrollmentId, amt]
    );

    await logAudit(client, actorId, 'FEE_PAYMENT', 'enrollment', enrollmentId, { receipt_no: receiptNo, amount: amt });
    return { payment: payRes.rows[0], enrollment: upd.rows[0] };
  });
}

export async function markStudentAttendance(body, actorId) {
  const { batch_id, student_id, attendance_date, status } = body;
  if (!batch_id || !student_id || !status) {
    const err = new Error('batch_id, student_id, and status are required');
    err.status = 400;
    throw err;
  }
  return withTransaction(async (client) => {
    const dateVal = attendance_date || new Date().toISOString().slice(0, 10);
    const res = await client.query(
      `INSERT INTO institute_student_attendance (batch_id, student_id, attendance_date, status, marked_by)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (batch_id, student_id, attendance_date)
       DO UPDATE SET status = EXCLUDED.status, marked_by = EXCLUDED.marked_by
       RETURNING *`,
      [batch_id, student_id, dateVal, status, actorId || null]
    );
    await logAudit(client, actorId, 'MARK_ATTENDANCE', 'attendance', res.rows[0].id, { batch_id, student_id, status });
    return res.rows[0];
  });
}

export async function listBatchAttendance(batchId, date) {
  const res = await query(
    `SELECT a.*, s.student_no, s.full_name
     FROM institute_student_attendance a
     JOIN institute_students s ON s.id = a.student_id
     WHERE ($1::uuid IS NULL OR a.batch_id = $1)
       AND ($2::date IS NULL OR a.attendance_date = $2)
     ORDER BY a.attendance_date DESC, s.full_name ASC`,
    [batchId || null, date || null]
  );
  return res.rows;
}

export async function listAssignments() {
  const res = await query(`
    SELECT a.*, c.title AS course_title, b.name AS batch_name,
           (SELECT count(*)::int FROM institute_submissions s WHERE s.assignment_id = a.id) AS submission_count
    FROM institute_assignments a
    LEFT JOIN institute_courses c ON c.id = a.course_id
    LEFT JOIN institute_batches b ON b.id = a.batch_id
    ORDER BY a.created_at DESC
  `);
  return res.rows;
}

export async function createAssignment(body, actorId) {
  if (!body.title) {
    const err = new Error('Assignment title is required');
    err.status = 400;
    throw err;
  }
  const res = await query(
    `INSERT INTO institute_assignments (batch_id, course_id, title, description, due_date, created_by)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [body.batch_id || null, body.course_id || null, body.title, body.description || '', body.due_date || null, actorId || null]
  );
  return res.rows[0];
}

export async function submitAssignment(assignmentId, body) {
  if (!body.student_id) {
    const err = new Error('student_id is required');
    err.status = 400;
    throw err;
  }
  const res = await query(
    `INSERT INTO institute_submissions (assignment_id, student_id, submission_url, notes, status)
     VALUES ($1,$2,$3,$4,'Submitted')
     ON CONFLICT (assignment_id, student_id)
     DO UPDATE SET submission_url = EXCLUDED.submission_url, notes = EXCLUDED.notes, submitted_at = now()
     RETURNING *`,
    [assignmentId, body.student_id, body.submission_url || '', body.notes || '']
  );
  return res.rows[0];
}

export async function reviewSubmission(submissionId, body) {
  const res = await query(
    `UPDATE institute_submissions
     SET score = COALESCE($2, score),
         feedback = COALESCE($3, feedback),
         status = COALESCE($4, 'Reviewed'),
         reviewed_at = now()
     WHERE id = $1 RETURNING *`,
    [submissionId, body.score ?? null, body.feedback ?? null, body.status || 'Reviewed']
  );
  return res.rows[0] || null;
}

export async function listCertificates() {
  const res = await query(`
    SELECT cert.*, s.student_no, s.full_name AS student_name, c.title AS course_title
    FROM institute_certificates cert
    JOIN institute_students s ON s.id = cert.student_id
    JOIN institute_courses c ON c.id = cert.course_id
    ORDER BY cert.issued_at DESC
  `);
  return res.rows;
}

export async function issueCertificate(body, actorId) {
  if (!body.student_id || !body.course_id) {
    const err = new Error('student_id and course_id are required to issue a certificate');
    err.status = 400;
    throw err;
  }
  return withTransaction(async (client) => {
    const enr = await client.query(
      'SELECT id FROM institute_enrollments WHERE student_id = $1 AND course_id = $2 LIMIT 1',
      [body.student_id, body.course_id]
    );
    if (!enr.rows.length) {
      const err = new Error('Cannot issue certificate: student is not enrolled in this course');
      err.status = 400;
      throw err;
    }
    const certNo = `RSR-CERT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const res = await client.query(
      `INSERT INTO institute_certificates (certificate_no, student_id, course_id, issued_by, status)
       VALUES ($1,$2,$3,$4,'Issued')
       ON CONFLICT (student_id, course_id) DO UPDATE SET status = 'Issued'
       RETURNING *`,
      [certNo, body.student_id, body.course_id, actorId || null]
    );
    await logAudit(client, actorId, 'ISSUE_CERTIFICATE', 'certificate', res.rows[0].id, { certificate_no: certNo });
    return res.rows[0];
  });
}

export async function verifyCertificate(certNo) {
  const res = await query(
    `SELECT cert.certificate_no, cert.issued_at, cert.status, s.student_no, s.full_name AS student_name, c.title AS course_title
     FROM institute_certificates cert
     JOIN institute_students s ON s.id = cert.student_id
     JOIN institute_courses c ON c.id = cert.course_id
     WHERE cert.certificate_no = $1`,
    [certNo]
  );
  return res.rows[0] || null;
}

export async function listExpenses() {
  const res = await query('SELECT * FROM institute_expenses ORDER BY expense_date DESC, created_at DESC');
  return res.rows;
}

export async function createExpense(body, actorId) {
  const amt = Number(body.amount);
  if (!body.category || !body.description || !amt || amt <= 0) {
    const err = new Error('Category, description, and positive amount are required');
    err.status = 400;
    throw err;
  }
  const expNo = `EXP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const res = await query(
    `INSERT INTO institute_expenses (expense_no, category, description, amount, expense_date, payment_mode, recorded_by)
     VALUES ($1,$2,$3,$4,COALESCE($5::date, CURRENT_DATE),$6,$7) RETURNING *`,
    [expNo, body.category, body.description, amt, body.expense_date || null, body.payment_mode || 'Bank Transfer', actorId || null]
  );
  return res.rows[0];
}

export async function listCareers() {
  const res = await query('SELECT * FROM institute_career_opportunities ORDER BY created_at DESC');
  return res.rows;
}

export async function createCareer(body, actorId) {
  if (!body.company_name || !body.role_title) {
    const err = new Error('company_name and role_title are required');
    err.status = 400;
    throw err;
  }
  const res = await query(
    `INSERT INTO institute_career_opportunities (company_name, role_title, opportunity_type, location, skills_required, created_by)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [body.company_name, body.role_title, body.opportunity_type || 'Job', body.location || '', body.skills_required || '', actorId || null]
  );
  return res.rows[0];
}

export async function getMyStudentPortal(user) {
  const stuRes = await query(
    'SELECT * FROM institute_students WHERE user_id = $1 OR lower(email) = lower($2) LIMIT 1',
    [user.id, user.email]
  );
  const student = stuRes.rows[0];
  if (!student) return { student: null, enrollments: [], attendance: [], assignments: [], certificates: [] };

  const [enrollments, attendance, assignments, certificates] = await Promise.all([
    query(`
      SELECT e.*, c.title AS course_title, b.name AS batch_name, b.schedule_time
      FROM institute_enrollments e
      JOIN institute_courses c ON c.id = e.course_id
      LEFT JOIN institute_batches b ON b.id = e.batch_id
      WHERE e.student_id = $1
    `, [student.id]),
    query(`
      SELECT a.*, b.name AS batch_name
      FROM institute_student_attendance a
      JOIN institute_batches b ON b.id = a.batch_id
      WHERE a.student_id = $1 ORDER BY a.attendance_date DESC
    `, [student.id]),
    query(`
      SELECT asg.*, s.status AS submission_status, s.score, s.feedback
      FROM institute_assignments asg
      LEFT JOIN institute_submissions s ON s.assignment_id = asg.id AND s.student_id = $1
      WHERE asg.course_id IN (SELECT course_id FROM institute_enrollments WHERE student_id = $1)
      ORDER BY asg.created_at DESC
    `, [student.id]),
    query(`
      SELECT cert.*, c.title AS course_title
      FROM institute_certificates cert
      JOIN institute_courses c ON c.id = cert.course_id
      WHERE cert.student_id = $1
    `, [student.id]),
  ]);

  return {
    student,
    enrollments: enrollments.rows,
    attendance: attendance.rows,
    assignments: assignments.rows,
    certificates: certificates.rows,
  };
}
