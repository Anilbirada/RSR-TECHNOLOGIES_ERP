import React, { useEffect, useState } from 'react';
import {
  BookOpen, Code2, Cpu, Cloud, ShieldCheck, BarChart3,
  ArrowRight, CheckCircle2, Mail, Phone, MapPin, Clock,
  Menu, X, Sparkles, GraduationCap, Layers, Send, LogIn, Award
} from 'lucide-react';

const PROJECT_DOMAINS = [
  { title: 'AI-Powered Applications & Chatbots', desc: 'Domain-grounded assistants, RAG pipelines, and intelligent workflow automation.', tech: 'Python, LLMs, Vector Search, REST APIs' },
  { title: 'Full-Stack Web & E-Commerce Platforms', desc: 'Responsive React/Next.js frontends backed by Node.js, Express, and PostgreSQL/MongoDB.', tech: 'React, Next.js, Node.js, PostgreSQL' },
  { title: 'Data Analytics & BI Dashboards', desc: 'Interactive KPI reporting, SQL analytics, and predictive machine learning models.', tech: 'Python, Pandas, Power BI, SQL' },
  { title: 'Cloud-Deployed & Automated Systems', desc: 'Containerized microservices, CI/CD pipelines, and automated E2E Playwright test suites.', tech: 'Docker, AWS/Azure, GitHub Actions, Playwright' },
];

const CATEGORY_ICONS = {
  'Artificial Intelligence and Generative AI': Cpu,
  'Programming and Software Development': Code2,
  'Full-Stack Web Development': Layers,
  'Data Science and Analytics': BarChart3,
  'Cloud and DevOps': Cloud,
  'Software Testing and Automation': ShieldCheck,
};

export default function InstitutePublicSite({ apiBase, onOpenPortal }) {
  const [data, setData] = useState({ courses: [], events: [], trainers: [], settings: {} });
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);

  const [enquiry, setEnquiry] = useState({
    student_name: '',
    email: '',
    mobile: '',
    course_interest: '',
    qualification: '',
    learning_mode: 'Offline / Classroom',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [enqFeedback, setEnqFeedback] = useState(null);

  useEffect(() => {
    fetch(`${apiBase}/institute/public`)
      .then((r) => r.json())
      .then((d) => {
        if (d && Array.isArray(d.courses)) {
          setData(d);
          if (d.courses[0]) {
            setEnquiry((prev) => ({ ...prev, course_interest: prev.course_interest || d.courses[0].title }));
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [apiBase]);

  const categories = ['All', ...Array.from(new Set(data.courses.map((c) => c.category)))];
  const filteredCourses = activeCat === 'All'
    ? data.courses
    : data.courses.filter((c) => c.category === activeCat);

  const contact = data.settings?.contact || {};

  function handleEnquireCourse(courseTitle) {
    setSelectedCourse(null);
    setEnquiry((prev) => ({ ...prev, course_interest: courseTitle }));
    document.getElementById('admissions-contact')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function submitEnquiry(e) {
    e.preventDefault();
    setEnqFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch(`${apiBase}/institute/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enquiry),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit enquiry');
      setEnqFeedback({
        type: 'success',
        text: `${json.message} Reference: ${json.enquiry?.enquiry_no || ''}. Note: Submission records your enquiry; admission is confirmed after institute communication and formalities.`,
      });
      setEnquiry({
        student_name: '',
        email: '',
        mobile: '',
        course_interest: data.courses[0]?.title || '',
        qualification: '',
        learning_mode: 'Offline / Classroom',
        message: '',
      });
    } catch (err) {
      setEnqFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#FFFFFF', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Top Navbar */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(255, 255, 255, 0.94)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #E2E8F0',
      }}>
        <div style={{ maxWidth: 1220, margin: '0 auto', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}>
            <img src="/images/rsr-logo.jpg" alt="RSR Technologies" style={{ height: 38, width: 'auto', objectFit: 'contain' }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: '0.02em', color: '#0F172A' }}>RSR TECHNOLOGIES</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#2563EB', letterSpacing: '0.06em' }}>INFORMATION SCIENCES & IT TRAINING</div>
            </div>
          </a>

          <nav className="inst-desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 14, fontWeight: 600 }}>
            <a href="#about" style={{ color: '#334155', textDecoration: 'none' }}>About</a>
            <a href="#courses" style={{ color: '#334155', textDecoration: 'none' }}>Courses</a>
            <a href="#projects" style={{ color: '#334155', textDecoration: 'none' }}>Projects</a>
            <a href="#career" style={{ color: '#334155', textDecoration: 'none' }}>Career Support</a>
            <a href="#admissions-contact" style={{ color: '#334155', textDecoration: 'none' }}>Admissions & Contact</a>
            <button
              type="button"
              onClick={onOpenPortal}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: 'linear-gradient(135deg, #2563EB, #4F46E5)', color: '#FFFFFF',
                border: 'none', borderRadius: 10, padding: '9px 16px', fontWeight: 700, fontSize: 13, cursor: 'pointer',
              }}
            >
              <LogIn size={15} /> Portal Login
            </button>
          </nav>

          <button
            type="button"
            className="inst-mobile-toggle"
            onClick={() => setMobileNav(!mobileNav)}
            aria-label="Toggle Menu"
            style={{ background: '#F1F5F9', border: 'none', borderRadius: 8, padding: 8, cursor: 'pointer', display: 'none' }}
          >
            {mobileNav ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileNav && (
          <div style={{ padding: '12px 20px 18px', borderTop: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: 12, background: '#FFFFFF' }}>
            <a href="#about" onClick={() => setMobileNav(false)} style={{ color: '#0F172A', fontWeight: 600, textDecoration: 'none' }}>About</a>
            <a href="#courses" onClick={() => setMobileNav(false)} style={{ color: '#0F172A', fontWeight: 600, textDecoration: 'none' }}>Courses</a>
            <a href="#projects" onClick={() => setMobileNav(false)} style={{ color: '#0F172A', fontWeight: 600, textDecoration: 'none' }}>Projects</a>
            <a href="#career" onClick={() => setMobileNav(false)} style={{ color: '#0F172A', fontWeight: 600, textDecoration: 'none' }}>Career Support</a>
            <a href="#admissions-contact" onClick={() => setMobileNav(false)} style={{ color: '#0F172A', fontWeight: 600, textDecoration: 'none' }}>Admissions & Contact</a>
            <button
              type="button"
              onClick={() => { setMobileNav(false); onOpenPortal(); }}
              style={{
                background: 'linear-gradient(135deg, #2563EB, #4F46E5)', color: '#FFFFFF',
                border: 'none', borderRadius: 10, padding: '10px 16px', fontWeight: 700, cursor: 'pointer',
              }}
            >
              Student / Admin Portal Login
            </button>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" style={{
        background: 'linear-gradient(135deg, #070B19 0%, #0F172A 55%, #1E1B4B 100%)',
        color: '#FFFFFF', padding: '68px 20px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ maxWidth: 1220, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 40, alignItems: 'center' }}>
          <div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.3)',
              padding: '6px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700, color: '#7DD3FC', marginBottom: 18,
            }}>
              <Sparkles size={14} /> LEARN. BUILD. INNOVATE. SUCCEED.
            </div>
            <h1 style={{ fontSize: 'clamp(30px, 4.4vw, 50px)', fontWeight: 800, lineHeight: 1.12, margin: '0 0 18px', letterSpacing: '-0.02em' }}>
              BUILD YOUR FUTURE WITH <span style={{ color: '#38BDF8' }}>TECHNOLOGY</span>
            </h1>
            <p style={{ fontSize: 16, lineHeight: 1.65, color: '#CBD5E1', margin: '0 0 14px', maxWidth: 580 }}>
              Discover the world of Information Sciences, Artificial Intelligence, Software Development, and Emerging Technologies with RSR Technologies. Develop practical skills, work on real-world projects, and prepare for opportunities in the evolving technology industry.
            </p>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#93C5FD', marginBottom: 26 }}>
              Your Learning Journey Starts Here.
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a href="#courses" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'linear-gradient(135deg, #2563EB, #06B6D4)', color: '#FFFFFF',
                padding: '12px 22px', borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: 'none',
              }}>
                Explore Courses <ArrowRight size={16} />
              </a>
              <a href="#admissions-contact" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: '#FFFFFF', color: '#0F172A',
                padding: '12px 22px', borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: 'none',
              }}>
                Apply for Admission
              </a>
              <a href="#admissions-contact" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.22)',
                padding: '12px 20px', borderRadius: 10, fontWeight: 600, fontSize: 14, textDecoration: 'none',
              }}>
                Contact Us
              </a>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ gridColumn: '1 / -1', borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(56,189,248,0.25)', background: '#0B1120' }}>
              <img src="/images/tech/ai-neural-network.svg" alt="Artificial Intelligence and Neural Networks" style={{ width: '100%', height: 210, objectFit: 'cover', display: 'block' }} />
            </div>
            <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(168,85,247,0.25)', background: '#0B1120' }}>
              <img src="/images/tech/generative-ai-llm.svg" alt="Generative AI and LLMs" style={{ width: '100%', height: 130, objectFit: 'cover', display: 'block' }} />
            </div>
            <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(52,211,153,0.25)', background: '#0B1120' }}>
              <img src="/images/tech/fullstack-code.svg" alt="Full-Stack Software Engineering" style={{ width: '100%', height: 130, objectFit: 'cover', display: 'block' }} />
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" style={{ maxWidth: 1220, margin: '0 auto', padding: '68px 20px' }}>
        <div style={{ textAlign: 'center', maxWidth: 800, margin: '0 auto 42px' }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#2563EB', letterSpacing: '0.08em', marginBottom: 8 }}>ABOUT RSR TECHNOLOGIES</div>
          <h2 style={{ fontSize: 32, fontWeight: 800, margin: '0 0 14px' }}>Information Sciences & IT Training Institute</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.7, color: '#475569' }}>
            RSR Technologies is an Information Sciences and IT Training Institute focused on developing technology skills through structured learning, practical exposure, and industry-relevant technical education. Our objective is to help students and aspiring professionals understand modern technologies, strengthen their technical capabilities, build practical projects, and prepare for opportunities in the IT industry.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {[
            { title: 'Our Vision', desc: 'To become a trusted destination for technology education, innovation, and practical skill development.' },
            { title: 'Our Mission', desc: 'To make modern technology education accessible through structured learning, practical implementation, and continuous technical development.' },
            { title: 'Teaching Approach', desc: 'Concept clarity combined with live coding, structured labs, project implementation, and technical problem-solving.' },
            { title: 'Why Choose RSR Technologies?', desc: 'Industry-aligned curriculum across AI, Full-Stack, Data Science, Cloud, and QA with hands-on mentoring.' },
          ].map((item) => (
            <div key={item.title} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: 24 }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 750, color: '#0F172A' }}>{item.title}</h3>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: '#475569' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" style={{ background: '#F8FAFC', padding: '68px 20px', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>
        <div style={{ maxWidth: 1220, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#4F46E5', letterSpacing: '0.08em', marginBottom: 8 }}>TRAINING PROGRAMS</div>
            <h2 style={{ fontSize: 32, fontWeight: 800, margin: '0 0 10px' }}>Courses & Specializations</h2>
            <p style={{ color: '#475569', fontSize: 15, margin: 0 }}>Structured, practical programs managed by RSR Technologies. Click any course to view full modules and enquire.</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 32 }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                style={{
                  padding: '8px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  border: activeCat === cat ? '1px solid #2563EB' : '1px solid #CBD5E1',
                  background: activeCat === cat ? '#2563EB' : '#FFFFFF',
                  color: activeCat === cat ? '#FFFFFF' : '#334155',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40, color: '#64748B' }}>Loading courses...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 22 }}>
              {filteredCourses.map((c) => {
                const Icon = CATEGORY_ICONS[c.category] || BookOpen;
                return (
                  <div key={c.id} style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #E2E8F0', padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 18px rgba(15,23,42,0.04)' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Icon size={20} />
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase' }}>{c.category}</span>
                      </div>
                      <h3 style={{ margin: '0 0 10px', fontSize: 19, fontWeight: 750 }}>{c.title}</h3>
                      <p style={{ margin: '0 0 14px', fontSize: 14, color: '#475569', lineHeight: 1.6 }}>{c.overview}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                        {(c.skills || []).slice(0, 5).map((sk) => (
                          <span key={sk} style={{ fontSize: 11, fontWeight: 600, background: '#F1F5F9', color: '#334155', padding: '4px 9px', borderRadius: 6 }}>{sk}</span>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, paddingTop: 12, borderTop: '1px solid #F1F5F9' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedCourse(c)}
                        style={{ flex: 1, padding: '9px 12px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontWeight: 700, fontSize: 13, cursor: 'pointer', color: '#0F172A' }}
                      >
                        View Course Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEnquireCourse(c.title)}
                        style={{ flex: 1, padding: '9px 12px', borderRadius: 9, border: 'none', background: '#2563EB', color: '#FFFFFF', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
                      >
                        Enquire Now
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Practical Learning & Projects */}
      <section id="projects" style={{ maxWidth: 1220, margin: '0 auto', padding: '68px 20px' }}>
        <div style={{ textAlign: 'center', maxWidth: 760, margin: '0 auto 38px' }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#0891B2', letterSpacing: '0.08em', marginBottom: 8 }}>PRACTICAL LEARNING</div>
          <h2 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 12px' }}>LEARN BY BUILDING – PRACTICE WITH REAL-WORLD PROJECTS</h2>
          <p style={{ color: '#475569', fontSize: 15, margin: 0 }}>Students apply every concept through structured labs and real-world software engineering projects.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {PROJECT_DOMAINS.map((p) => (
            <div key={p.title} style={{ background: '#0F172A', color: '#FFFFFF', borderRadius: 16, padding: 24 }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 750, color: '#38BDF8' }}>{p.title}</h3>
              <p style={{ margin: '0 0 14px', fontSize: 13.5, lineHeight: 1.6, color: '#CBD5E1' }}>{p.desc}</p>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#93C5FD' }}>Stack: {p.tech}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Career Support & Facilities */}
      <section id="career" style={{ background: '#F8FAFC', padding: '64px 20px', borderTop: '1px solid #E2E8F0' }}>
        <div style={{ maxWidth: 1220, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28 }}>
          <div style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #E2E8F0', padding: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <GraduationCap size={22} color="#2563EB" />
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Career Development Support</h3>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, color: '#475569', fontSize: 14, lineHeight: 1.9 }}>
              <li>Technical resume & GitHub portfolio preparation</li>
              <li>Coding practice & technical interview preparation</li>
              <li>Mock interviews & project presentation guidance</li>
              <li>Internship & job application readiness support</li>
            </ul>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #E2E8F0', padding: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <Award size={22} color="#4F46E5" />
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Mentorship, Events & Environment</h3>
            </div>
            <p style={{ margin: '0 0 12px', color: '#475569', fontSize: 14, lineHeight: 1.65 }}>
              Our mentorship focuses on practical explanations, live coding practice, project implementation, and technical workshops.
            </p>
            {data.events.length > 0 ? (
              <div style={{ fontSize: 13.5, color: '#0F172A' }}>
                <strong>Upcoming:</strong> {data.events[0].title} ({data.events[0].event_date})
              </div>
            ) : (
              <div style={{ fontSize: 13, color: '#64748B', background: '#F8FAFC', padding: 12, borderRadius: 10 }}>
                Verified trainer profiles, workshops, and student testimonials are published by the institute administrator via the Admin CMS.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Admissions & Contact Us */}
      <section id="admissions-contact" style={{ maxWidth: 1220, margin: '0 auto', padding: '68px 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 36 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#2563EB', letterSpacing: '0.08em', marginBottom: 8 }}>ADMISSIONS & CONTACT</div>
            <h2 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 14px' }}>Start Your Learning Journey</h2>
            <p style={{ color: '#475569', fontSize: 14.5, lineHeight: 1.65, marginBottom: 22 }}>
              1. Explore courses → 2. Submit enquiry → 3. Receive institute communication → 4. Complete admission formalities → 5. Start learning.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, background: '#F8FAFC', padding: 22, borderRadius: 16, border: '1px solid #E2E8F0', fontSize: 14 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <MapPin size={18} color="#2563EB" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{contact.address || 'Campus address configurable in Admin CMS'}</span>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Phone size={18} color="#2563EB" />
                <span>{contact.phone || 'Contact phone configurable in Admin CMS'}</span>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Mail size={18} color="#2563EB" />
                <span>{contact.email || 'admissions@rsrtechnologies.com'}</span>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Clock size={18} color="#2563EB" />
                <span>{contact.working_hours || 'Mon - Sat: 9:00 AM - 6:00 PM'}</span>
              </div>
            </div>
          </div>

          <form onSubmit={submitEnquiry} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 18, padding: 26, boxShadow: '0 10px 30px rgba(15,23,42,0.06)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 800 }}>Admission & Course Enquiry</h3>
            {enqFeedback && (
              <div style={{
                padding: '10px 14px', borderRadius: 10, marginBottom: 14, fontSize: 13, fontWeight: 600,
                background: enqFeedback.type === 'success' ? '#ECFDF5' : '#FEF2F2',
                color: enqFeedback.type === 'success' ? '#065F46' : '#991B1B',
                border: `1px solid ${enqFeedback.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
              }}>
                {enqFeedback.text}
              </div>
            )}
            <div style={{ display: 'grid', gap: 12 }}>
              <input required placeholder="Student Full Name *" value={enquiry.student_name} onChange={(e) => setEnquiry({ ...enquiry, student_name: e.target.value })} style={{ padding: '10px 12px', borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 14 }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input required type="email" placeholder="Email Address *" value={enquiry.email} onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })} style={{ padding: '10px 12px', borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 14 }} />
                <input required placeholder="Mobile Number *" value={enquiry.mobile} onChange={(e) => setEnquiry({ ...enquiry, mobile: e.target.value })} style={{ padding: '10px 12px', borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 14 }} />
              </div>
              <select value={enquiry.course_interest} onChange={(e) => setEnquiry({ ...enquiry, course_interest: e.target.value })} style={{ padding: '10px 12px', borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 14 }}>
                {data.courses.map((c) => <option key={c.id} value={c.title}>{c.title}</option>)}
              </select>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input placeholder="Educational Qualification" value={enquiry.qualification} onChange={(e) => setEnquiry({ ...enquiry, qualification: e.target.value })} style={{ padding: '10px 12px', borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 14 }} />
                <select value={enquiry.learning_mode} onChange={(e) => setEnquiry({ ...enquiry, learning_mode: e.target.value })} style={{ padding: '10px 12px', borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 14 }}>
                  <option value="Offline / Classroom">Offline / Classroom</option>
                  <option value="Live Online">Live Online</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <textarea rows={3} placeholder="Message or questions..." value={enquiry.message} onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })} style={{ padding: '10px 12px', borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 14 }} />
              <button
                type="submit"
                disabled={submitting}
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  background: 'linear-gradient(135deg, #2563EB, #4F46E5)', color: '#FFFFFF',
                  border: 'none', borderRadius: 10, padding: '12px 18px', fontWeight: 700, fontSize: 14, cursor: 'pointer',
                }}
              >
                <Send size={16} /> {submitting ? 'Submitting...' : 'Submit Admission Enquiry'}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#0F172A', color: '#CBD5E1', padding: '36px 20px' }}>
        <div style={{ maxWidth: 1220, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src="/images/rsr-logo.jpg" alt="RSR Technologies" style={{ height: 32, width: 'auto', background: '#FFFFFF', padding: 3, borderRadius: 6 }} />
            <div>
              <div style={{ fontWeight: 800, color: '#FFFFFF', fontSize: 14 }}>RSR TECHNOLOGIES</div>
              <div style={{ fontSize: 12, color: '#94A3B8' }}>Learn Today. Build Tomorrow. Lead with Technology.</div>
            </div>
          </div>
          <div style={{ fontSize: 13, color: '#94A3B8' }}>
            © {new Date().getFullYear()} RSR Technologies — Information Sciences & IT Training Institute.
          </div>
        </div>
      </footer>

      {/* Course Detail Modal */}
      {selectedCourse && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setSelectedCourse(null)}
        >
          <div
            style={{ background: '#FFFFFF', borderRadius: 18, maxWidth: 660, width: '100%', maxHeight: '88vh', overflowY: 'auto', padding: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#2563EB', textTransform: 'uppercase' }}>{selectedCourse.category}</div>
                <h3 style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 800 }}>{selectedCourse.title}</h3>
              </div>
              <button type="button" onClick={() => setSelectedCourse(null)} style={{ border: 'none', background: '#F1F5F9', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontWeight: 700 }}>✕</button>
            </div>
            <p style={{ color: '#475569', fontSize: 14.5, lineHeight: 1.65 }}>{selectedCourse.overview}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, background: '#F8FAFC', padding: 14, borderRadius: 12, fontSize: 13, marginBottom: 16 }}>
              <div><strong>Duration:</strong> {selectedCourse.duration}</div>
              <div><strong>Delivery:</strong> {selectedCourse.delivery_mode}</div>
              <div><strong>Fees:</strong> {selectedCourse.fees}</div>
              <div><strong>Prerequisites:</strong> {selectedCourse.prerequisites}</div>
            </div>
            <h4 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 750 }}>Modules</h4>
            <ul style={{ margin: '0 0 14px', paddingLeft: 18, fontSize: 14, color: '#334155', lineHeight: 1.7 }}>
              {(selectedCourse.modules || []).map((m) => <li key={m}>{m}</li>)}
            </ul>
            <p style={{ fontSize: 13.5, color: '#475569' }}><strong>Practical & Project:</strong> {selectedCourse.practical_exercises} {selectedCourse.project_info}</p>
            <p style={{ fontSize: 13, color: '#64748B' }}><strong>Admission:</strong> {selectedCourse.admission_info}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <button type="button" onClick={() => handleEnquireCourse(selectedCourse.title)} style={{ background: '#2563EB', color: '#FFFFFF', border: 'none', borderRadius: 10, padding: '10px 18px', fontWeight: 700, cursor: 'pointer' }}>
                Apply / Enquire for This Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
