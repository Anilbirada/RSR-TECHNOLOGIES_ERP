import React, { useEffect, useState } from 'react';
import { BookOpen, Users, Settings, Plus, CheckCircle2 } from 'lucide-react';

export default function InstituteCmsModule({ request, notify }) {
  const [tab, setTab] = useState('enquiries');
  const [enquiries, setEnquiries] = useState([]);
  const [courses, setCourses] = useState([]);
  const [contact, setContact] = useState({ address: '', phone: '', email: '', website: '', working_hours: '' });
  const [newCourse, setNewCourse] = useState({ title: '', category: 'Artificial Intelligence and Generative AI', overview: '', duration: '', fees: '' });

  async function loadAll() {
    try {
      const [enq, crs, pub] = await Promise.all([
        request('/institute/enquiries'),
        request('/institute/courses'),
        request('/institute/public'),
      ]);
      setEnquiries(Array.isArray(enq) ? enq : []);
      setCourses(Array.isArray(crs) ? crs : []);
      if (pub?.settings?.contact) setContact(pub.settings.contact);
    } catch (e) {
      notify(e.message || 'Failed to load Institute CMS');
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function updateEnquiryStatus(id, status) {
    try {
      await request(`/institute/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(`Enquiry status updated to ${status}`);
      loadAll();
    } catch (e) {
      notify(e.message);
    }
  }

  async function addCourse(e) {
    e.preventDefault();
    if (!newCourse.title.trim()) return;
    try {
      await request('/institute/courses', {
        method: 'POST',
        body: JSON.stringify(newCourse),
      });
      notify('Course added to Institute Catalog!');
      setNewCourse({ title: '', category: 'Artificial Intelligence and Generative AI', overview: '', duration: '', fees: '' });
      loadAll();
    } catch (e) {
      notify(e.message);
    }
  }

  async function saveContact(e) {
    e.preventDefault();
    try {
      await request('/institute/settings/contact', {
        method: 'PUT',
        body: JSON.stringify(contact),
      });
      notify('Institute contact settings saved!');
    } catch (e) {
      notify(e.message);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          ['enquiries', 'Admission Enquiries', Users],
          ['courses', 'Course Catalog', BookOpen],
          ['contact', 'Institute Contact & Info', Settings],
        ].map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`btn btn-sm ${tab === key ? 'btn-primary' : 'btn-secondary'}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'enquiries' && (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Enquiry #</th>
                  <th>Student</th>
                  <th>Course Interest</th>
                  <th>Mode</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: '#64748B' }}>No admission enquiries yet.</td></tr>
                ) : enquiries.map((eq) => (
                  <tr key={eq.id}>
                    <td className="cell-primary">{eq.enquiry_no}</td>
                    <td>
                      <div className="cell-primary">{eq.student_name}</div>
                      <div className="cell-secondary">{eq.email} · {eq.mobile}</div>
                    </td>
                    <td>{eq.course_interest}</td>
                    <td>{eq.learning_mode}</td>
                    <td><span className="badge badge-blue">{eq.status}</span></td>
                    <td>
                      <select
                        value={eq.status}
                        onChange={(e) => updateEnquiryStatus(eq.id, e.target.value)}
                        style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12 }}
                      >
                        {['Enquiry Received', 'Contacted', 'Counselling Scheduled', 'Admission Confirmed', 'Closed'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <form onSubmit={addCourse} className="table-card" style={{ padding: 20 }}>
            <h4 style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> Add New Training Program</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
              <input required placeholder="Course Title" value={newCourse.title} onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <select value={newCourse.category} onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
                <option>Artificial Intelligence and Generative AI</option>
                <option>Programming and Software Development</option>
                <option>Full-Stack Web Development</option>
                <option>Data Science and Analytics</option>
                <option>Cloud and DevOps</option>
                <option>Software Testing and Automation</option>
              </select>
              <input placeholder="Duration (e.g. 12 Weeks)" value={newCourse.duration} onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
              <input placeholder="Fees (or Contact Admissions)" value={newCourse.fees} onChange={(e) => setNewCourse({ ...newCourse, fees: e.target.value })} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
            </div>
            <textarea rows={2} placeholder="Course Overview" value={newCourse.overview} onChange={(e) => setNewCourse({ ...newCourse, overview: e.target.value })} style={{ width: '100%', marginTop: 10, padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>Save Course</button>
          </form>

          <div className="table-card">
            <div className="table-responsive">
              <table className="data-table">
                <thead><tr><th>Title</th><th>Category</th><th>Duration</th><th>Fees</th></tr></thead>
                <tbody>
                  {courses.map((c) => (
                    <tr key={c.id}>
                      <td className="cell-primary">{c.title}</td>
                      <td>{c.category}</td>
                      <td>{c.duration}</td>
                      <td>{c.fees}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'contact' && (
        <form onSubmit={saveContact} className="table-card" style={{ padding: 22, display: 'grid', gap: 12, maxWidth: 640 }}>
          <h4 style={{ margin: 0 }}>Official Institute Contact Information</h4>
          <input placeholder="Verified Campus Address" value={contact.address || ''} onChange={(e) => setContact({ ...contact, address: e.target.value })} style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
          <input placeholder="Official Phone Number" value={contact.phone || ''} onChange={(e) => setContact({ ...contact, phone: e.target.value })} style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
          <input placeholder="Admissions Email" value={contact.email || ''} onChange={(e) => setContact({ ...contact, email: e.target.value })} style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
          <input placeholder="Working Hours" value={contact.working_hours || ''} onChange={(e) => setContact({ ...contact, working_hours: e.target.value })} style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #CBD5E1' }} />
          <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={15} /> Save Institute Contact Info
          </button>
        </form>
      )}
    </div>
  );
}
