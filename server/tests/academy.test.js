const B = 'http://localhost:5000/api';

async function r(p, o = {}) {
  const res = await fetch(B + p, {
    ...o,
    headers: { 'Content-Type': 'application/json', ...(o.headers || {}) },
  });
  return { status: res.status, d: await res.json() };
}

function assert(cond, msg) {
  if (!cond) {
    console.error(`  ✗ [FAIL] ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`  ✓ [PASS] ${msg}`);
  }
}

(async () => {
  console.log('=====================================================');
  console.log('RSR TECHNOLOGIES ACADEMY ERP + LMS E2E TEST SUITE');
  console.log('=====================================================\n');

  const l = await r('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@trivector.com', password: 'Admin@123' }),
  });
  assert(l.status === 200 && !!l.d.token, '1. Super Admin Login');
  const h = { Authorization: 'Bearer ' + l.d.token };

  const ov = await r('/academy/overview', { headers: h });
  assert(ov.status === 200 && ov.d.students !== undefined, '2. Academy Executive Overview');

  const crs = await r('/institute/courses', { headers: h });
  const cid = crs.d?.[0]?.id;
  assert(crs.status === 200 && !!cid, '3. Institute Courses Catalog');

  const room = 'Lab-QA-' + Date.now();
  const bch = await r('/academy/batches', {
    method: 'POST',
    headers: h,
    body: JSON.stringify({
      name: 'QA AI Batch',
      course_id: cid,
      start_date: '2026-12-15',
      schedule_time: '06:00 PM - 08:00 PM',
      classroom: room,
    }),
  });
  assert(bch.status === 201 && !!bch.d.id, '4. Create Academic Batch');

  const conflict = await r('/academy/batches', {
    method: 'POST',
    headers: h,
    body: JSON.stringify({
      name: 'Conflicting Batch',
      course_id: cid,
      start_date: '2026-12-15',
      schedule_time: '06:00 PM - 08:00 PM',
      classroom: room,
    }),
  });
  assert(conflict.status === 409, '5. Classroom Schedule Conflict Prevented (409)');

  const stu = await r('/academy/students', {
    method: 'POST',
    headers: h,
    body: JSON.stringify({
      full_name: 'QA Test Student',
      email: 'qastu' + Date.now() + '@rsrtechnologies.com',
      mobile: '9876543210',
      course_id: cid,
      batch_id: bch.d.id,
      fee_total: 25000,
    }),
  });
  assert(stu.status === 201 && !!stu.d.enrollment?.id, '6. Register Student & Enroll in Batch');

  const pay = await r(`/academy/enrollments/${stu.d.enrollment.id}/pay`, {
    method: 'POST',
    headers: h,
    body: JSON.stringify({ amount: 10000, payment_mode: 'UPI', reference_no: 'UPI-QA-1' }),
  });
  assert(pay.status === 201 && Number(pay.d.enrollment?.fee_paid) === 10000, '7. Record Fee Payment & Update Balance');

  const att = await r('/academy/attendance', {
    method: 'POST',
    headers: h,
    body: JSON.stringify({ batch_id: bch.d.id, student_id: stu.d.student.id, status: 'Present' }),
  });
  assert(att.status === 200 && att.d.status === 'Present', '8. Mark Student Attendance');

  const asg = await r('/academy/assignments', {
    method: 'POST',
    headers: h,
    body: JSON.stringify({ title: 'QA Neural Net Lab', course_id: cid, batch_id: bch.d.id }),
  });
  assert(asg.status === 201 && !!asg.d.id, '9. Publish LMS Assignment');

  const sub = await r(`/academy/assignments/${asg.d.id}/submit`, {
    method: 'POST',
    headers: h,
    body: JSON.stringify({ student_id: stu.d.student.id, submission_url: 'https://github.com/rsr/lab1', notes: 'Done' }),
  });
  assert(sub.status === 201 && sub.d.status === 'Submitted', '10. Student Assignment Submission');

  const cert = await r('/academy/certificates', {
    method: 'POST',
    headers: h,
    body: JSON.stringify({ student_id: stu.d.student.id, course_id: cid }),
  });
  assert(cert.status === 201 && !!cert.d.certificate_no, '11. Issue Verified Certificate');

  const ver = await r(`/academy/certificates/verify/${cert.d.certificate_no}`);
  assert(ver.status === 200 && ver.d.valid === true, '12. Public Certificate Verification');

  const exp = await r('/academy/expenses', {
    method: 'POST',
    headers: h,
    body: JSON.stringify({ category: 'Lab Equipment', description: 'QA Cloud Credits', amount: 2500 }),
  });
  assert(exp.status === 201 && !!exp.d.expense_no, '13. Record Institute Expense');

  const car = await r('/academy/careers', {
    method: 'POST',
    headers: h,
    body: JSON.stringify({ company_name: 'RSR Partner Tech', role_title: 'Junior AI Engineer', location: 'Remote' }),
  });
  assert(car.status === 201 && !!car.d.id, '14. Post Career Opportunity');
})();
