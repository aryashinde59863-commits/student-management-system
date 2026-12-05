import React, { useEffect, useMemo, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/students';

const INITIAL_FORM = {
  full_name: '',
  email: '',
  course: 'B.Sc. Computer Science',
  year: 'TY',
  cgpa: '',
  status: 'Active',
};

const COURSES = [
  'B.Sc. Computer Science',
  'B.Tech AI & DS',
  'BCA Full Stack',
  'B.Sc. IT',
];

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        course: courseFilter,
      });
      const res = await fetch(`${API_URL}?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch students');
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, courseFilter]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.email.trim() || form.cgpa === '') {
      showToast('Please fill all required fields!', 'error');
      return;
    }

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          cgpa: parseFloat(form.cgpa),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Operation failed');

      showToast(editingId ? 'Student updated successfully!' : 'New student added!');
      setForm(INITIAL_FORM);
      setEditingId(null);
      fetchStudents();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm({
      full_name: student.full_name,
      email: student.email,
      course: student.course,
      year: student.year,
      cgpa: student.cgpa,
      status: student.status || 'Active',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from records?`)) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      showToast('Student removed!');
      fetchStudents();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const stats = useMemo(() => {
    const total = students.length;
    const activeCount = students.filter((s) => s.status === 'Active').length;
    const avgCgpa =
      total > 0
        ? (students.reduce((acc, s) => acc + Number(s.cgpa || 0), 0) / total).toFixed(2)
        : '0.00';
    return { total, activeCount, avgCgpa };
  }, [students]);

  return (
    <>
      <div className="aurora-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <div className="app-container">
        <header className="hero-header">
          <div>
            <div className="brand-badge">⚡ Full Stack Academic Hub</div>
            <h1 className="hero-title">Student Management System</h1>
            <p className="hero-subtitle">
              Real-time CRUD, instant search, live analytics &amp; persistent database
            </p>
          </div>
        </header>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Students</div>
            <div className="stat-value">{stats.total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active Enrollments</div>
            <div className="stat-value">{stats.activeCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Average CGPA</div>
            <div className="stat-value">{stats.avgCgpa}</div>
          </div>
        </section>

        <main className="workspace-grid">
          {/* Left Form Panel */}
          <section className="glass-panel">
            <h2 className="panel-title">
              {editingId ? '✏️ Update Student Record' : '➕ Enroll New Student'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="full_name"
                  className="form-input"
                  placeholder="e.g., Arya Shinde"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="e.g., arya@college.edu"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Course / Program</label>
                <select
                  name="course"
                  className="form-select"
                  value={form.course}
                  onChange={handleChange}
                >
                  {COURSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Year</label>
                  <select
                    name="year"
                    className="form-select"
                    value={form.year}
                    onChange={handleChange}
                  >
                    <option value="FY">FY</option>
                    <option value="SY">SY</option>
                    <option value="TY">TY</option>
                    <option value="Final Year">Final Year</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">CGPA *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    name="cgpa"
                    className="form-input"
                    placeholder="9.25"
                    value={form.cgpa}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  name="status"
                  className="form-select"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Graduated">Graduated</option>
                </select>
              </div>

              <button type="submit" className="btn-primary">
                {editingId ? 'Save Changes' : 'Add Student'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setForm(INITIAL_FORM);
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </section>

          {/* Right Directory Panel */}
          <section className="glass-panel">
            <h2 className="panel-title">📋 Student Directory</h2>

            <div className="toolbar">
              <input
                type="text"
                className="form-input search-box"
                placeholder="🔍 Search by name, email, or course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                className="form-select filter-select"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
              >
                <option value="All">All Courses</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Year</th>
                    <th>CGPA</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        Loading records...
                      </td>
                    </tr>
                  ) : students.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        No students found. Add one on the left!
                      </td>
                    </tr>
                  ) : (
                    students.map((st) => (
                      <tr key={st.id}>
                        <td>
                          <div className="student-name">{st.full_name}</div>
                          <div className="student-email">{st.email}</div>
                        </td>
                        <td>{st.course}</td>
                        <td>{st.year}</td>
                        <td>
                          <span className="cgpa-pill">{Number(st.cgpa).toFixed(2)}</span>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              st.status === 'Graduated' ? 'badge-graduated' : 'badge-active'
                            }`}
                          >
                            {st.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-btns">
                            <button
                              type="button"
                              className="btn-edit"
                              onClick={() => handleEdit(st)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn-delete"
                              onClick={() => handleDelete(st.id, st.full_name)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {toast && <div className={`toast ${toast.type === 'error' ? 'error' : ''}`}>{toast.message}</div>}
    </>
  );
}