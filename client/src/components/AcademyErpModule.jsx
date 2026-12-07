import React, { useEffect, useState } from 'react';
import {
  GraduationCap, Users, Calendar, ClipboardCheck, Award,
  Wallet, Briefcase, Plus, CheckCircle2, Layers
} from 'lucide-react';

const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });

export default function AcademyErpModule({ request, notify }) {
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [careers, setCareers] = useState([]);

  const [newStudent, setNewStudent] = useState({ full_name: '', email: '', mobile: '', qualification: '', course_id: '', batch_id: '', fee_total: '', discount: '0' });
  const [newBatch, setNewBatch] = useState({ name: '', course_id: '', start_date: '', schedule_time: '10:00 AM - 12:00 PM', classroom: 'Lab 1', mode: 'Offline / Classroom', capacity: '30' });
  const [attForm, setAttForm] = useState({ batch_id: '', student_id: '', status: 'Present' });
  const [asgForm, setAsgForm] = useState({ title: '', course_id: '', batch_id: '', due_date: '', description: '' });
  const [certForm, setCertForm] = useState({ student_id: '', course_id: '' });
  const [expForm, setExpForm] = useState({ category: 'Lab Equipment', description: '', amount: '', payment_mode: 'Bank Transfer' });
  const [carForm, setCarForm] = useState({ company_name: '', role_title: '', opportunity_type: 'Job', location: '', skills_required: '' });
  const [payModal, setPayModal] = useState(null);
  const [payAmt, setPayAmt] = useState({ amount: '', payment_mode: 'UPI', reference_no: '' });

  async function loadAll() {
    try {
      const [ov, stu, bch, crs, att, asg, cert, exp, car] = await Promise.all([
        request('/academy/overview'),
        request('/academy/students'),
        request('/academy/batches'),
        request('/institute/courses'),
        request('/academy/attendance'),
        request('/academy/assignments'),
        request('/academy/certificates'),
        request('/academy/expenses'),
        request('/academy/careers'),
      ]);
      setOverview(ov);
      setStudents(Array.isArray(stu) ? stu : []);
      setBatches(Array.isArray(bch) ? bch : []);
      setCourses(Array.isArray(crs) ? crs : []);
      setAttendance(Array.isArray(att) ? att : []);
      setAssignments(Array.isArray(asg) ? asg : []);
      setCertificates(Array.isArray(cert) ? cert : []);
      setExpenses(Array.isArray(exp) ? exp : []);
      setCareers(Array.isArray(car) ? car : []);
    } catch (e) {
      notify(e.message || 'Failed to load Institute ERP data');
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateStudent(e) {
    e.preventDefault();
    try {
      await request('/academy/students', { method: 'POST', body: JSON.stringify(newStudent) });
      notify('Student registered & enrolled!');
      setNewStudent({ full_name: '', email: '', mobile: '', qualification: '', course_id: '', batch_id: '', fee_total: '', discount: '0' });
      loadAll();
    } catch (e) { notify(e.message); }
  }

  async function handleCreateBatch(e) {
    e.preventDefault();
    try {
      await request('/academy/batches', { method: 'POST', body: JSON.stringify(newBatch) });
      notify('Batch created!');
      setNewBatch({ name: '', course_id: '', start_date: '', schedule_time: '10:00 AM - 12:00 PM', classroom: 'Lab 1', mode: 'Offline / Classroom', capacity: '30' });
      loadAll();
    } catch (e) { notify(e.message); }
  }

  async function handlePayFee(e) {
    e.preventDefault();
    if (!payModal) return;
    try {
      await request(`/academy/enrollments/${payModal.enrollment_id}/pay`, { method: 'POST', body: JSON.stringify(payAmt) });
      notify('Fee payment recorded!');
      setPayModal(null);
      setPayAmt({ amount: '', payment_mode: 'UPI', reference_no: '' });
      loadAll();
    } catch (e) { notify(e.message); }
  }

  async function handleMarkAttendance(e) {
    e.preventDefault();
    try {
      await request('/academy/attendance', { method: 'POST', body: JSON.stringify(attForm) });
      notify('Attendance recorded!');
      loadAll();
    } catch (e) { notify(e.message); }
  }

  async function handleCreateAssignment(e) {
    e.preventDefault();
    try {
      await request('/academy/assignments', { method: 'POST', body: JSON.stringify(asgForm) });
      notify('Assignment published!');
      setAsgForm({ title: '', course_id: '', batch_id: '', due_date: '', description: '' });
      loadAll();
    } catch (e) { notify(e.message); }
  }

  async function handleIssueCertificate(e) {
    e.preventDefault();
    try {
      await request('/academy/certificates', { method: 'POST', body: JSON.stringify(certForm) });
      notify('Certificate issued!');
      loadAll();
    } catch (e) { notify(e.message); }
  }

  async function handleCreateExpense(e) {
    e.preventDefault();
    try {
      await request('/academy/expenses', { method: 'POST', body: JSON.stringify(expForm) });
      notify('Expense recorded!');
      setExpForm({ category: 'Lab Equipment', description: '', amount: '', payment_mode: 'Bank Transfer' });
      loadAll();
    } catch (e) { notify(e.message); }
  }

  async function handleCreateCareer(e) {
    e.preventDefault();
    try {
      await request('/academy/careers', { method: 'POST', body: JSON.stringify(carForm) });
      notify('Career opportunity posted!');
      setCarForm({ company_name: '', role_title: '', opportunity_type: 'Job', location: '', skills_required: '' });
      loadAll();
    } catch (e) { notify(e.message); }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          ['overview', 'Executive Overview', Layers],
          ['students', 'Students & Fees', Users],
          ['batches', 'Batches & Schedule', Calendar],
          ['attendance', 'Student Attendance', ClipboardCheck],
          ['lms', 'LMS & Certificates', Award],
          ['finance', 'Expenses & Careers', Briefcase],
        ].map(([k, label, Icon]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`btn btn-sm ${tab === k ? 'btn-primary' : 'btn-secondary'}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && overview && (
        <div className="kpi-grid">
          <div className="kpi-card"><div className="kpi-label">Total Students</div><div className="kpi-value">{overview.students?.total || 0}</div><div className="kpi-sub">{overview.students?.active || 0} Active</div></div>
          <div className="kpi-card"><div className="kpi-label">Running Batches</div><div className="kpi-value">{overview.batches?.active || 0}</div><div className="kpi-sub">{overview.enrollments} Enrollments</div></div>
          <div className="kpi-card"><div className="kpi-label">Fees Collected</div><div className="kpi-value" style={{ color: '#10B981' }}>{money(overview.finance?.fees_collected)}</div><div className="kpi-sub">Outstanding: {money(overview.finance?.outstanding_fees)}</div></div>
          <div className="kpi-card"><div className="kpi-label">Net Balance</div><div className="kpi-value" style={{ color: '#2563EB' }}>{money(overview.finance?.net_balance)}</div><div className="kpi-sub">Expenses: {money(overview.finance?.total_expenses)}</div></div>
          <div className="kpi-card"><div className="kpi-label">Certificates Issued</div><div className="kpi-value">{overview.certificates_issued}</div><div className="kpi-sub">Verified Credentials</div></div>
          <div className="kpi-card"><div className="kpi-label">Open Career Roles</div><div className="kpi-value">{overview.open_careers}</div><div className="kpi-sub">Jobs & Internships</div></div>
        </div>
      )}

      {tab === 'students' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <form onSubmit={handleCreateStudent} className="table-card" style={{ padding: 20 }}>
            <h4 style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> Register & Enroll Student</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <input required placeholder="Full Name *" value={newStudent.full_name} onChange={(e) => setNewStudent({ ...newStudent, full_name: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <input required type="email" placeholder="Email *" value={newStudent.email} onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <input required placeholder="Mobile *" value={newStudent.mobile} onChange={(e) => setNewStudent({ ...newStudent, mobile: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <select value={newStudent.course_id} onChange={(e) => setNewStudent({ ...newStudent, course_id: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
                <option value="">Select Course (Optional)</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
              <select value={newStudent.batch_id} onChange={(e) => setNewStudent({ ...newStudent, batch_id: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
                <option value="">Select Batch (Optional)</option>
                {batches.map((b) => <option key={b.id} value={b.id}>{b.batch_code} · {b.name}</option>)}
              </select>
              <input type="number" placeholder="Total Fee (INR)" value={newStudent.fee_total} onChange={(e) => setNewStudent({ ...newStudent, fee_total: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>Register Student</button>
          </form>

          <div className="table-card"><div className="table-responsive"><table className="data-table">
            <thead><tr><th>Student ID</th><th>Name & Contact</th><th>Enrolled Course / Batch</th><th>Fee Status</th><th>Action</th></tr></thead>
            <tbody>
              {students.length === 0 ? <tr><td colSpan={5} style={{ textAlign: 'center', padding: 24, color: '#64748B' }}>No students enrolled yet.</td></tr> : students.map((s) => {
                const enr = s.enrollments?.[0];
                return (
                  <tr key={s.id}>
                    <td className="cell-primary">{s.student_no}</td>
                    <td><div className="cell-primary">{s.full_name}</div><div className="cell-secondary">{s.email} · {s.mobile}</div></td>
                    <td>{enr ? `${enr.course_title}${enr.batch_name ? ` (${enr.batch_name})` : ''}` : 'Not Enrolled'}</td>
                    <td>{enr ? `${money(enr.fee_paid)} / ${money(enr.fee_total)}` : '-'}</td>
                    <td>{enr && <button type="button" className="btn btn-sm btn-secondary" onClick={() => setPayModal(enr)}>Record Fee</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table></div></div>
        </div>
      )}

      {tab === 'batches' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <form onSubmit={handleCreateBatch} className="table-card" style={{ padding: 20 }}>
            <h4 style={{ margin: '0 0 12px' }}>Create Academic Batch</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <input required placeholder="Batch Name *" value={newBatch.name} onChange={(e) => setNewBatch({ ...newBatch, name: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <select required value={newBatch.course_id} onChange={(e) => setNewBatch({ ...newBatch, course_id: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
                <option value="">Select Course *</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
              <input required type="date" value={newBatch.start_date} onChange={(e) => setNewBatch({ ...newBatch, start_date: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <input placeholder="Schedule Time" value={newBatch.schedule_time} onChange={(e) => setNewBatch({ ...newBatch, schedule_time: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <input placeholder="Classroom / Lab" value={newBatch.classroom} onChange={(e) => setNewBatch({ ...newBatch, classroom: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>Create Batch</button>
          </form>
          <div className="table-card"><div className="table-responsive"><table className="data-table">
            <thead><tr><th>Batch Code</th><th>Name</th><th>Course</th><th>Schedule & Room</th><th>Enrolled</th></tr></thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b.id}><td className="cell-primary">{b.batch_code}</td><td>{b.name}</td><td>{b.course_title}</td><td>{b.schedule_time} · {b.classroom}</td><td>{b.enrolled_count} / {b.capacity}</td></tr>
              ))}
            </tbody>
          </table></div></div>
        </div>
      )}

      {tab === 'attendance' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <form onSubmit={handleMarkAttendance} className="table-card" style={{ padding: 20, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <select required value={attForm.batch_id} onChange={(e) => setAttForm({ ...attForm, batch_id: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
              <option value="">Select Batch *</option>
              {batches.map((b) => <option key={b.id} value={b.id}>{b.batch_code} · {b.name}</option>)}
            </select>
            <select required value={attForm.student_id} onChange={(e) => setAttForm({ ...attForm, student_id: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
              <option value="">Select Student *</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.student_no} · {s.full_name}</option>)}
            </select>
            <select value={attForm.status} onChange={(e) => setAttForm({ ...attForm, status: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
              {['Present', 'Absent', 'Late', 'Leave'].map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Mark Attendance</button>
          </form>
          <div className="table-card"><div className="table-responsive"><table className="data-table">
            <thead><tr><th>Date</th><th>Student</th><th>Status</th></tr></thead>
            <tbody>{attendance.map((a) => <tr key={a.id}><td>{String(a.attendance_date).slice(0, 10)}</td><td>{a.student_no} · {a.full_name}</td><td><span className="badge badge-blue">{a.status}</span></td></tr>)}</tbody>
          </table></div></div>
        </div>
      )}

      {tab === 'lms' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <form onSubmit={handleCreateAssignment} className="table-card" style={{ padding: 20 }}>
            <h4 style={{ margin: '0 0 12px' }}>Create LMS Assignment</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <input required placeholder="Assignment Title *" value={asgForm.title} onChange={(e) => setAsgForm({ ...asgForm, title: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <select value={asgForm.course_id} onChange={(e) => setAsgForm({ ...asgForm, course_id: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
                <option value="">Course</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
              <input type="date" value={asgForm.due_date} onChange={(e) => setAsgForm({ ...asgForm, due_date: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>Publish Assignment</button>
          </form>

          <form onSubmit={handleIssueCertificate} className="table-card" style={{ padding: 20, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <strong style={{ fontSize: 13 }}>Issue Verified Certificate:</strong>
            <select required value={certForm.student_id} onChange={(e) => setCertForm({ ...certForm, student_id: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
              <option value="">Select Student *</option>{students.map((s) => <option key={s.id} value={s.id}>{s.student_no} · {s.full_name}</option>)}
            </select>
            <select required value={certForm.course_id} onChange={(e) => setCertForm({ ...certForm, course_id: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
              <option value="">Select Course *</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Approve & Issue Certificate</button>
          </form>

          <div className="table-card"><div className="table-responsive"><table className="data-table">
            <thead><tr><th>Certificate #</th><th>Student</th><th>Course</th><th>Issued Date</th></tr></thead>
            <tbody>{certificates.map((c) => <tr key={c.id}><td className="cell-primary">{c.certificate_no}</td><td>{c.student_name}</td><td>{c.course_title}</td><td>{String(c.issued_at).slice(0, 10)}</td></tr>)}</tbody>
          </table></div></div>
        </div>
      )}

      {tab === 'finance' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <form onSubmit={handleCreateExpense} className="table-card" style={{ padding: 20 }}>
            <h4 style={{ margin: '0 0 12px' }}>Record Institute Expense</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <input required placeholder="Category (e.g. Salaries, Cloud)" value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <input required placeholder="Description *" value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <input required type="number" placeholder="Amount (INR) *" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>Record Expense</button>
          </form>

          <form onSubmit={handleCreateCareer} className="table-card" style={{ padding: 20 }}>
            <h4 style={{ margin: '0 0 12px' }}>Add Career / Placement Opportunity</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <input required placeholder="Company Name *" value={carForm.company_name} onChange={(e) => setCarForm({ ...carForm, company_name: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <input required placeholder="Role Title *" value={carForm.role_title} onChange={(e) => setCarForm({ ...carForm, role_title: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <input placeholder="Location" value={carForm.location} onChange={(e) => setCarForm({ ...carForm, location: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <input placeholder="Required Skills" value={carForm.skills_required} onChange={(e) => setCarForm({ ...carForm, skills_required: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>Post Opportunity</button>
          </form>
        </div>
      )}

      {payModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setPayModal(null)}>
          <form onSubmit={handlePayFee} style={{ background: '#FFFFFF', borderRadius: 16, padding: 24, maxWidth: 420, width: '100%', display: 'grid', gap: 12 }} onClick={(e) => e.stopPropagation()}>
            <h4 style={{ margin: 0 }}>Record Fee Payment ({payModal.course_title})</h4>
            <input required type="number" placeholder="Amount (INR) *" value={payAmt.amount} onChange={(e) => setPayAmt({ ...payAmt, amount: e.target.value })} style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
            <select value={payAmt.payment_mode} onChange={(e) => setPayAmt({ ...payAmt, payment_mode: e.target.value })} style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
              {['UPI', 'Bank Transfer', 'Cash', 'Online'].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <input placeholder="Transaction / Reference No." value={payAmt.reference_no} onChange={(e) => setPayAmt({ ...payAmt, reference_no: e.target.value })} style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => setPayModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-sm btn-primary">Save Payment</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
