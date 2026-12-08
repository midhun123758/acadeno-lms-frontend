import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { fetchWithAuth } from '../api';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [trainersList, setTrainersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Add Course Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCourse, setNewCourse] = useState({
    name: '',
    category: 'Development',
    description: '',
    durations: [6],
    trainer_scope: 'all',
    trainer_ids: [],
    syllabus_modules: [{ title: '', duration_months: 6, weeks: '2', topics: '' }],
  });
  const [submitting, setSubmitting] = useState(false);

  // Add Syllabus Module directly from Course card
  const [syllabusCourse, setSyllabusCourse] = useState(null);
  const [syllabusForm, setSyllabusForm] = useState({
    duration_months: 6,
    title: '',
    weeks: '2',
    topics: '',
  });
  const [savingSyllabus, setSavingSyllabus] = useState(false);

  const navigate = useNavigate();

  const loadCourses = () => {
    setLoading(true);
    fetchWithAuth('/api/admin/courses/')
      .then((data) => {
        const list = Array.isArray(data) ? data : (data.results || []);
        setCourses(list);
      })
      .catch((err) => setError(err.message || 'Failed to load courses'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourses();
    fetchWithAuth('/api/trainers/')
      .then((data) => {
        const list = Array.isArray(data) ? data : (data?.results || []);
        setTrainersList(list);
      })
      .catch(() => {});
  }, []);

  const toggleCourseDuration = (months) => {
    setNewCourse((prev) => {
      const exists = prev.durations.includes(months);
      const next = exists
        ? prev.durations.filter((m) => m !== months)
        : [...prev.durations, months].sort((a, b) => a - b);
      return { ...prev, durations: next.length > 0 ? next : [months] };
    });
  };

  const toggleTrainerId = (tid) => {
    setNewCourse((prev) => {
      const exists = prev.trainer_ids.includes(tid);
      return {
        ...prev,
        trainer_ids: exists
          ? prev.trainer_ids.filter((id) => id !== tid)
          : [...prev.trainer_ids, tid],
      };
    });
  };

  const updateNewModule = (idx, field, value) => {
    setNewCourse((prev) => ({
      ...prev,
      syllabus_modules: prev.syllabus_modules.map((m, i) => (i === idx ? { ...m, [field]: value } : m)),
    }));
  };

  const addNewModuleRow = () => {
    setNewCourse((prev) => ({
      ...prev,
      syllabus_modules: [
        ...prev.syllabus_modules,
        { title: '', duration_months: prev.durations[0] || 6, weeks: '2', topics: '' },
      ],
    }));
  };

  const removeNewModuleRow = (idx) => {
    setNewCourse((prev) => ({
      ...prev,
      syllabus_modules: prev.syllabus_modules.filter((_, i) => i !== idx),
    }));
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCourse.name.trim()) {
      alert('Course name is required');
      return;
    }
    if (newCourse.trainer_scope === 'specific' && newCourse.trainer_ids.length === 0) {
      alert('Please select at least one trainer or choose All Trainers.');
      return;
    }
    setSubmitting(true);
    try {
      const validModules = newCourse.syllabus_modules
        .filter((m) => m.title.trim())
        .map((m) => ({
          title: m.title.trim(),
          duration_months: Number(m.duration_months) || newCourse.durations[0] || 6,
          weeks: m.weeks ? Number(m.weeks) : null,
          topics: m.topics
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        }));

      await fetchWithAuth('/api/admin/courses/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCourse.name.trim(),
          category: newCourse.category,
          description: newCourse.description.trim(),
          durations: newCourse.durations,
          trainer_scope: newCourse.trainer_scope,
          trainer_ids: newCourse.trainer_scope === 'specific' ? newCourse.trainer_ids : [],
          syllabus_modules: validModules,
        }),
      });
      alert('Course created successfully!');
      setShowAddModal(false);
      setNewCourse({
        name: '',
        category: 'Development',
        description: '',
        durations: [6],
        trainer_scope: 'all',
        trainer_ids: [],
        syllabus_modules: [{ title: '', duration_months: 6, weeks: '2', topics: '' }],
      });
      loadCourses();
    } catch (err) {
      alert(err.message || 'Failed to create course');
    } finally {
      setSubmitting(false);
    }
  };

  const openCourseSyllabusModal = (course) => {
    const firstDur = course.durations?.[0]?.months || 6;
    setSyllabusCourse(course);
    setSyllabusForm({
      duration_months: firstDur,
      title: '',
      weeks: '2',
      topics: '',
    });
  };

  const handleAddCourseSyllabus = async (e) => {
    e.preventDefault();
    if (!syllabusCourse || !syllabusForm.title.trim()) return;
    setSavingSyllabus(true);
    try {
      const topicsList = syllabusForm.topics
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await fetchWithAuth('/api/admin/syllabus/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course_id: syllabusCourse.id,
          duration_months: Number(syllabusForm.duration_months) || 6,
          title: syllabusForm.title.trim(),
          weeks: syllabusForm.weeks ? Number(syllabusForm.weeks) : null,
          topics: topicsList,
        }),
      });
      alert(`Syllabus module added to ${syllabusCourse.name}!`);
      setSyllabusCourse(null);
      loadCourses();
    } catch (err) {
      alert(err.message || 'Failed to add syllabus module');
    } finally {
      setSavingSyllabus(false);
    }
  };

  // Filter courses by search and category
  const filteredCourses = courses.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (c.category && c.category.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory =
      selectedCategory === 'all' ||
      (c.category && c.category.toLowerCase() === selectedCategory.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'Development', 'Technology'];

  return (
    <Layout activeTab="course-studio">
      {/* Top Banner */}
      <section className="banner" style={{ marginBottom: '24px' }}>
        <div className="txt">
          <div className="date">Acadeno Course Catalog & Studio</div>
          <h1>Courses & Learning Tracks</h1>
          <p>
            Browse all technical courses (Python, AI/ML, Full Stack, Data Analytics). Click any course to open its full syllabus and modules.
          </p>
        </div>
      </section>

      {/* Control Bar: Search, Category Filters, Add Course */}
      <div className="card" style={{ padding: '18px 20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          {/* Search Input */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1', minWidth: '260px', maxWidth: '420px' }}>
            <input
              type="text"
              className="inp"
              style={{ width: '100%', padding: '10px 14px' }}
              placeholder="Search courses (e.g. Python, AI ML, React)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Category Tabs */}
          <div className="tabs" style={{ margin: 0 }}>
            {categories.map((cat) => (
              <button
                key={cat}
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'all' ? 'All Courses' : cat}
              </button>
            ))}
          </div>

          {/* Action Button */}
          <button className="btn sm" onClick={() => setShowAddModal(true)}>
            + Add New Course
          </button>
        </div>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
          Loading course catalog...
        </div>
      ) : filteredCourses.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '20px',
          }}
        >
          {filteredCourses.map((c) => {
            const durations = c.durations || [];
            const trainers = c.trainers || [];
            return (
              <div
                key={c.id}
                className="card"
                style={{
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderRadius: '12px',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  cursor: 'pointer',
                  border: '1px solid var(--border)',
                }}
                onClick={() => navigate(`/syllabus?domain=${c.id}`)}
                title={`Click to view syllabus for ${c.name}`}
              >
                <div>
                  {/* Category Pill & Status */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span className="pill" style={{ background: '#e0e7ff', color: '#4338ca', fontWeight: 600 }}>
                      {c.category || 'Development'}
                    </span>
                    <span className="small muted">
                      {c.students_count || 0} {(c.students_count === 1) ? 'Student' : 'Students'}
                    </span>
                  </div>

                  {/* Course Title */}
                  <h3 style={{ fontSize: '18px', margin: '0 0 8px 0', color: 'var(--text, #111827)' }}>
                    {c.name}
                  </h3>

                  {/* Course Description */}
                  <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 16px 0', lineHeight: 1.5, minHeight: '40px' }}>
                    {c.description || 'Comprehensive curriculum with hands-on projects, industry mentoring, and real-world tools.'}
                  </p>

                  {/* Durations Available */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                    {durations.length > 0 ? (
                      durations.map((d) => (
                        <span
                          key={d.id}
                          className="pill"
                          style={{ background: '#f3f4f6', color: '#374151', fontSize: '11px' }}
                        >
                          ⏱ {d.months} Months Track
                        </span>
                      ))
                    ) : (
                      <span className="pill" style={{ background: '#f3f4f6', color: '#374151', fontSize: '11px' }}>
                        ⏱ 6 Months Track
                      </span>
                    )}
                  </div>

                  {/* Assigned Trainers */}
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '14px' }}>
                    <b>Trainers: </b>
                    {trainers.length > 0 ? trainers.join(', ') : 'No trainers assigned'}
                  </div>

                  {/* Syllabus Progress */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                      <span className="muted">Syllabus Progress</span>
                      <b>{c.syllabus_modules_count || 0} Modules ({c.syllabus_progress || 0}%)</b>
                    </div>
                    <div className="bar" style={{ height: '6px', background: '#e5e7eb', borderRadius: '3px', overflow: 'hidden' }}>
                      <i style={{ width: `${c.syllabus_progress || 0}%`, background: '#6366f1', display: 'block', height: '100%' }}></i>
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button
                    type="button"
                    className="btn ghost sm"
                    style={{ flex: '0 0 auto', whiteSpace: 'nowrap' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      openCourseSyllabusModal(c);
                    }}
                  >
                    + Add Syllabus
                  </button>
                  <button
                    className="btn sm"
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/syllabus?domain=${c.id}`);
                    }}
                  >
                    View Syllabus →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty" style={{ padding: '40px' }}>
          No courses found matching "{searchTerm}". Try a different search keyword or category.
        </div>
      )}

      {/* ADD COURSE MODAL */}
      {showAddModal && (
        <div className="overlay" onClick={() => setShowAddModal(false)}>
          <div className="sheet" style={{ maxWidth: 600, maxHeight: 'calc(100vh - 40px)', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <h2>Create New Course</h2>
            <p className="small muted" style={{ marginBottom: '16px' }}>
              Configure course details, durations, eligible trainers, and initial syllabus modules.
            </p>
            <form onSubmit={handleCreateCourse}>
              <div className="fld">
                <label>Course Name *</label>
                <input
                  className="inp"
                  required
                  placeholder="Enter course name"
                  value={newCourse.name}
                  onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                />
              </div>

              <div className="fld">
                <label>Category</label>
                <select
                  className="inp"
                  value={newCourse.category}
                  onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                >
                  <option value="Development">Development</option>
                  <option value="Technology">Technology</option>
                  <option value="Business">Business</option>
                  <option value="Design">Design</option>
                </select>
              </div>

              <div className="fld">
                <label>Description</label>
                <textarea
                  className="inp"
                  rows={2}
                  placeholder="Brief description of the course content and objectives..."
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                />
              </div>

              <div className="fld">
                <label>Course Duration(s) *</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[3, 4, 6, 12].map((m) => {
                    const active = newCourse.durations.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        className={`btn sm ${active ? '' : 'ghost'}`}
                        onClick={() => toggleCourseDuration(m)}
                      >
                        {m} Months
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="fld">
                <label>Who Can Take This Course (Trainers) *</label>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="trainer_scope"
                      checked={newCourse.trainer_scope === 'all'}
                      onChange={() => setNewCourse({ ...newCourse, trainer_scope: 'all' })}
                    />
                    All Trainers
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="trainer_scope"
                      checked={newCourse.trainer_scope === 'specific'}
                      onChange={() => setNewCourse({ ...newCourse, trainer_scope: 'specific' })}
                    />
                    Specific Trainer(s)
                  </label>
                </div>

                {newCourse.trainer_scope === 'specific' && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8, padding: '10px 12px', borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
                    {trainersList.length > 0 ? trainersList.map((tr) => (
                      <label key={tr.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={newCourse.trainer_ids.includes(tr.id)}
                          onChange={() => toggleTrainerId(tr.id)}
                        />
                        <span>{tr.full_name || tr.name}</span>
                      </label>
                    )) : (
                      <span className="small muted">No trainers found.</span>
                    )}
                  </div>
                )}
              </div>

              <div className="fld">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ margin: 0 }}>Duration Syllabus Modules</label>
                  <button type="button" className="btn ghost sm" onClick={addNewModuleRow}>
                    + Add Module
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {newCourse.syllabus_modules.map((mod, idx) => (
                    <div key={idx} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                          className="inp"
                          placeholder={`Module ${idx + 1} title`}
                          value={mod.title}
                          onChange={(e) => updateNewModule(idx, 'title', e.target.value)}
                          style={{ flex: 1 }}
                        />
                        <select
                          className="inp"
                          value={mod.duration_months}
                          onChange={(e) => updateNewModule(idx, 'duration_months', Number(e.target.value))}
                          style={{ width: 115 }}
                        >
                          {newCourse.durations.map((m) => (
                            <option key={m} value={m}>{m} Months</option>
                          ))}
                        </select>
                        <input
                          className="inp"
                          type="number"
                          min="1"
                          placeholder="Weeks"
                          value={mod.weeks}
                          onChange={(e) => updateNewModule(idx, 'weeks', e.target.value)}
                          style={{ width: 75 }}
                        />
                        {newCourse.syllabus_modules.length > 1 && (
                          <button type="button" className="btn ghost sm" style={{ color: 'var(--bad)' }} onClick={() => removeNewModuleRow(idx)}>
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        className="inp"
                        placeholder="Topics (comma-separated, e.g. Variables, Loops, Functions)"
                        value={mod.topics}
                        onChange={(e) => updateNewModule(idx, 'topics', e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="actions" style={{ marginTop: '20px' }}>
                <button type="button" className="btn ghost" onClick={() => setShowAddModal(false)} disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="btn" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD SYLLABUS MODULE MODAL FROM COURSE CARD */}
      {syllabusCourse && (
        <div className="overlay" onClick={() => setSyllabusCourse(null)}>
          <div className="sheet" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <h2>Add Syllabus to {syllabusCourse.name}</h2>
            <p className="small muted" style={{ marginBottom: '14px' }}>
              Add a syllabus module and topics directly to this course.
            </p>
            <form onSubmit={handleAddCourseSyllabus}>
              <div className="fld">
                <label>Duration *</label>
                <select
                  className="inp"
                  value={syllabusForm.duration_months}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, duration_months: Number(e.target.value) })}
                >
                  {(syllabusCourse.durations?.length ? syllabusCourse.durations : [{ months: 3 }, { months: 6 }]).map((d) => (
                    <option key={d.months} value={d.months}>{d.months} Months</option>
                  ))}
                </select>
              </div>
              <div className="fld">
                <label>Module Title *</label>
                <input
                  className="inp"
                  required
                  placeholder="Enter module title"
                  value={syllabusForm.title}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, title: e.target.value })}
                />
              </div>
              <div className="fld">
                <label>Estimated Weeks</label>
                <input
                  className="inp"
                  type="number"
                  min="1"
                  value={syllabusForm.weeks}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, weeks: e.target.value })}
                />
              </div>
              <div className="fld">
                <label>Topics (comma-separated)</label>
                <textarea
                  className="inp"
                  rows={3}
                  placeholder="Topic 1, Topic 2, Topic 3"
                  value={syllabusForm.topics}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, topics: e.target.value })}
                />
              </div>
              <div className="actions" style={{ marginTop: '16px' }}>
                <button type="button" className="btn ghost" onClick={() => setSyllabusCourse(null)} disabled={savingSyllabus}>
                  Cancel
                </button>
                <button type="submit" className="btn" disabled={savingSyllabus}>
                  {savingSyllabus ? 'Saving...' : 'Save Syllabus Module'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
