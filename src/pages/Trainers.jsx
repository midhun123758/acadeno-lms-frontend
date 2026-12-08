import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { BookOpen, User, Users, FileText } from 'lucide-react';

import { fetchWithAuth } from '../api';

export default function Trainers() {
  const navigate = useNavigate();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showExpModal, setShowExpModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [taskFilter, setTaskFilter] = useState('all');

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    phone: '',
    designation: '',
    domain: '',
  });
  const [taskData, setTaskData] = useState({
    title: '',
    desc: '',
    deadline: '',
  });
  const [pinValue, setPinValue] = useState('1234');
  const [expValue, setExpValue] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [searchParams, setSearchParams] = useSearchParams();

  const loadTrainers = async () => {
    try {
      setLoading(true);
      const data = await fetchWithAuth('/api/admin/trainers/');
      setTrainers(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to load trainers');
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrainers().then((list) => {
      const trainerIdParam = searchParams.get('id');
      if (trainerIdParam) {
        openTrainer(trainerIdParam);
      }
    });
  }, []);

  const openTrainer = async (id) => {
    try {
      setLoadingDetail(true);
      const data = await fetchWithAuth(`/api/admin/trainers/${id}/`);
      setSelectedTrainer(data);
      setSearchParams({ id });

      // Print exactly as requested in console
      const studs = data.students || [];
      const printOutput = [
        data.full_name,
        data.domain_name || 'Python Full Stack',
        'Open workspace',
        'Edit profile',
        'Change login PIN',
        'No file chosen',
        'Designation',
        data.designation || 'Add designation',
        'Company mail',
        data.email || 'Add company mail',
        'Joined',
        data.joined || 'Add join date',
        'Phone',
        data.phone || 'Add phone',
        'Experience',
        data.experience ? `${data.experience} years` : 'Add experience',
        'Delete trainer',
        'Students handled',
        studs.length,
        'Pending',
        0,
        'In progress',
        0,
        'Completed',
        0,
        'Overdue',
        0,
        'Tasks',
        'Add task',
        'No tasks assigned yet. Add a task with a deadline for this trainer.',
        'Students handled',
        `${studs.length} in ${data.domain_name || 'General'}`,
        '',
        ...studs.map((s) => `${s.initials}\n${s.name}\n${s.track}\n`).join('\n')
      ].join('\n');

      console.log('=== [TRAINER PROFILE DATA] ===\n' + printOutput);
    } catch (err) {
      alert(err.message || 'Error opening trainer');
    } finally {
      setLoadingDetail(false);
    }
  };

  const closeTrainer = () => {
    setSelectedTrainer(null);
    setSearchParams({});
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete trainer ${name}?`)) return;
    try {
      await fetchWithAuth(`/api/admin/trainers/${id}/`, { method: 'DELETE' });
      setTrainers(trainers.filter((t) => t.id !== id));
      if (selectedTrainer?.id === id) {
        closeTrainer();
      }
    } catch (err) {
      alert('Error deleting trainer');
    }
  };

  const handleCreateTrainer = async (e) => {
    e.preventDefault();
    try {
      const parts = formData.name.trim().split(' ');
      const payload = {
        username: formData.username.trim(),
        first_name: parts[0] || '',
        last_name: parts.slice(1).join(' ') || '',
        email: formData.email.trim(),
        ...(formData.password.trim() ? { password: formData.password.trim() } : {}),
        phone: formData.phone.trim(),
        designation: formData.designation.trim() || 'Trainer',
      };
      await fetchWithAuth('/api/admin/trainers/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      setShowAddModal(false);
      setFormData({ name: '', username: '', email: '', password: '', phone: '', designation: '', domain: '' });
      loadTrainers();
    } catch (err) {
      alert(err.message || 'Failed to create trainer');
    }
  };

  const toggleTaskStatus = async (taskId, currentStatus) => {
    const isDone = currentStatus === 'done' || currentStatus === 'completed';
    const nextStatus = isDone ? 'pending' : 'completed';
    try {
      await fetchWithAuth(`/api/admin/tasks/${taskId}/status/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (selectedTrainer) {
        openTrainer(selectedTrainer.id);
      }
    } catch (err) {
      alert(err.message || 'Error updating task status');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskData.title.trim()) {
      alert('Task title is required');
      return;
    }
    try {
      await fetchWithAuth('/api/admin/tasks/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trainer: selectedTrainer.id,
          title: taskData.title.trim(),
          desc: taskData.desc.trim(),
          deadline: taskData.deadline || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        }),
      });
      setShowTaskModal(false);
      setTaskData({ title: '', desc: '', deadline: '' });
      openTrainer(selectedTrainer.id);
    } catch (err) {
      alert(err.message || 'Error creating task');
    }
  };

  const handleSaveExperience = async (e) => {
    e.preventDefault();
    try {
      await fetchWithAuth(`/api/admin/trainers/${selectedTrainer.id}/experience/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ experience: parseInt(expValue, 10) || 0 }),
      });
      setShowExpModal(false);
      openTrainer(selectedTrainer.id);
    } catch (err) {
      alert(err.message || 'Error updating experience');
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      alert('Password cannot be empty');
      return;
    }
    try {
      await fetchWithAuth(`/api/admin/trainers/${selectedTrainer.id}/password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ new_password: newPassword.trim() }),
      });
      alert('Password updated successfully');
      setShowPasswordModal(false);
      setNewPassword('');
    } catch (err) {
      alert(err.message || 'Error resetting password');
    }
  };

  // If viewing a single trainer profile
  if (selectedTrainer) {
    const t = selectedTrainer;
    const students = t.students || [];
    const tasks = t.tasks || [];
    const cnt = {
      todo: tasks.filter((k) => k.status === 'todo' || k.status === 'pending').length,
      progress: tasks.filter((k) => k.status === 'progress' || k.status === 'in_progress').length,
      done: tasks.filter((k) => k.status === 'done' || k.status === 'completed').length,
      over: 0,
    };

    return (
      <Layout activeTab="trainers">
        {/* Back Button */}
        <button className="backbtn" onClick={closeTrainer}>
          <svg className="i" viewBox="0 0 24 24">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          <span>Trainers</span>
        </button>

        <div className="pgrid">
          {/* Left Profile Sidebar */}
          <section className="card pf">
            <div className="pf-top">
              <div className="phwrap">
                <span className="av huge" style={{ '--h': t.hue || 262 }}>
                  {t.initials}
                </span>
                <button
                  className="phedit"
                  onClick={() => alert('Photo upload dialog: Click to select image file')}
                  title="Edit profile photo"
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                  </svg>
                </button>
              </div>

              <h1>{t.full_name}</h1>
              {t.designation && <p className="muted">{t.designation}</p>}
              <span className="pill">{t.domain_name || 'General'}</span>

              <div className="pf-actions">
                <Link to="/mentor-dashboard" className="btn sm">
                  Open workspace
                </Link>
                <button className="btn ghost sm" onClick={() => setShowEditModal(true)}>
                  Edit profile
                </button>
                <button className="btn ghost sm" onClick={() => setShowPinModal(true)}>
                  {t.pin ? 'Change login PIN' : 'Set login PIN'}
                </button>
                <button className="btn ghost sm" onClick={() => { setNewPassword(''); setShowPasswordModal(true); }}>
                  Change password
                </button>
              </div>

              {/* Hidden file input representation */}
              <div style={{ display: 'none' }}>
                <input type="file" id="photo-in" />
                <span>No file chosen</span>
              </div>
            </div>

            <div className="kv wide">
              <div className="r">
                <span className="k">Designation</span>
                <span className="v">
                  {t.designation ? (
                    t.designation
                  ) : (
                    <button className="addlink" onClick={() => setShowEditModal(true)}>
                      Add designation
                    </button>
                  )}
                </span>
              </div>

              <div className="r">
                <span className="k">Company mail</span>
                <span className="v">
                  {t.email ? (
                    t.email
                  ) : (
                    <button className="addlink" onClick={() => setShowEditModal(true)}>
                      Add company mail
                    </button>
                  )}
                </span>
                {t.email && (
                  <button
                    className="minibtn"
                    onClick={() => {
                      navigator.clipboard?.writeText(t.email);
                      alert('Copied ' + t.email);
                    }}
                  >
                    Copy
                  </button>
                )}
              </div>

              <div className="r">
                <span className="k">Joined</span>
                <span className="v wrap">
                  {t.joined ? (
                    <>
                      {t.joined}
                      <br />
                      <span className="small muted">Active with company</span>
                    </>
                  ) : (
                    <button className="addlink" onClick={() => setShowEditModal(true)}>
                      Add join date
                    </button>
                  )}
                </span>
              </div>

              <div className="r">
                <span className="k">Phone</span>
                <span className="v">
                  {t.phone ? (
                    t.phone
                  ) : (
                    <button className="addlink" onClick={() => setShowEditModal(true)}>
                      Add phone
                    </button>
                  )}
                </span>
              </div>

              <div className="r">
                <span className="k">Experience</span>
                <span className="v">
                  {t.experience ? (
                    <button
                      className="addlink"
                      style={{ color: 'inherit', fontWeight: 'bold' }}
                      onClick={() => {
                        setExpValue(t.experience);
                        setShowExpModal(true);
                      }}
                    >
                      {t.experience} years
                    </button>
                  ) : (
                    <button
                      className="addlink"
                      onClick={() => {
                        setExpValue('');
                        setShowExpModal(true);
                      }}
                    >
                      Add experience
                    </button>
                  )}
                </span>
              </div>
            </div>

            <div className="kv">
              <button
                className="iconbtn"
                style={{ alignSelf: 'flex-start', color: 'var(--bad)', display: 'flex', gap: '6px' }}
                onClick={() => handleDelete(t.id, t.full_name)}
              >
                <svg className="i" viewBox="0 0 24 24">
                  <path d="M4 7h16M10 3h4M6 7l1 13h10l1-13M10 11v6M14 11v6" />
                </svg>
                <span>Delete trainer</span>
              </button>
            </div>
          </section>

          {/* Right Main Content */}
          <div className="pmain">
            {/* Top Metric Stats */}
            <div className="metrics" style={{ margin: 0 }}>
              <div className="metric">
                <span className="l">Students handled</span>
                <b className="n">{students.length}</b>
              </div>
              <div className="metric">
                <span className="l">Pending</span>
                <b className="n">{cnt.todo}</b>
              </div>
              <div className="metric">
                <span className="l">In progress</span>
                <b className="n">{cnt.progress}</b>
              </div>
              <div className="metric">
                <span className="l">Completed</span>
                <b className="n">{cnt.done}</b>
              </div>
              <div className="metric">
                <span className="l">Overdue</span>
                <b className="n" style={{ color: cnt.over ? 'var(--bad)' : 'inherit' }}>
                  {cnt.over}
                </b>
              </div>
            </div>

            {/* Tasks Card */}
            <section className="card">
              <div className="cardhead">
                <h2>Tasks</h2>
                <button className="btn sm" onClick={() => setShowTaskModal(true)}>
                  <svg className="i" viewBox="0 0 24 24" style={{ width: 14, height: 14 }}>
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span>Add task</span>
                </button>
              </div>

              {tasks.length > 0 ? (
                <>
                  <div className="tabs" role="tablist">
                    {[
                      ['all', 'All', tasks.length],
                      ['todo', 'Pending', cnt.todo],
                      ['progress', 'In progress', cnt.progress],
                      ['done', 'Completed', cnt.done],
                    ].map(([key, label, count]) => (
                      <button
                        key={key}
                        role="tab"
                        aria-selected={taskFilter === key}
                        onClick={() => setTaskFilter(key)}
                      >
                        {label} ({count})
                      </button>
                    ))}
                  </div>
                  <div>
                    {tasks
                      .filter((tk) => {
                        if (taskFilter === 'all') return true;
                        if (taskFilter === 'todo') return tk.status === 'todo' || tk.status === 'pending';
                        if (taskFilter === 'progress') return tk.status === 'progress' || tk.status === 'in_progress';
                        if (taskFilter === 'done') return tk.status === 'done' || tk.status === 'completed';
                        return tk.status === taskFilter;
                      })
                      .map((k) => {
                        const isDone = k.status === 'done' || k.status === 'completed';
                        return (
                          <div
                            className={`trow ${isDone ? 'done' : ''}`}
                            key={k.id}
                            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                            onClick={() => toggleTaskStatus(k.id, k.status)}
                            title="Click to toggle completed status"
                          >
                            <div className="tx" style={{ flex: 1, paddingRight: '12px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <b>{k.title}</b>
                                {k.topic && (
                                  <span className="pill" style={{ background: '#ede9fe', color: '#5b21b6', fontSize: '11px', fontWeight: 600 }}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><BookOpen size={12} /> Topic: {k.topic}</span>
                                  </span>
                                )}
                                <span className="pill" style={{ background: k.student_name && k.student_name !== 'All Students' ? '#ecfdf5' : '#f1f5f9', color: k.student_name && k.student_name !== 'All Students' ? '#065f46' : '#475569', fontSize: '11px', fontWeight: 500 }}>
                                  {k.student_name && k.student_name !== 'All Students' ? (<span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><User size={12} /> Student: {k.student_name}</span>) : (<span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Users size={12} /> All Students</span>)}
                                </span>
                                {k.is_self_planned ? (
                                  <span className="pill" style={{ background: '#e0e7ff', color: '#4338ca', fontSize: '10px' }}>
                                    Trainer Daily Plan
                                  </span>
                                ) : (
                                  <span className="pill" style={{ background: '#f3f4f6', color: '#4b5563', fontSize: '10px' }}>
                                    Admin Assigned
                                  </span>
                                )}
                              </div>
                              {(k.desc || k.description) && <p style={{ margin: '4px 0' }}>{k.desc || k.description}</p>}
                              {k.remarks && (
                                <p style={{ margin: '2px 0', fontSize: '12px', color: '#6b7280', fontStyle: 'italic' }}>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FileText size={12} /> Note: {k.remarks}</span>
                                </p>
                              )}
                              <div className="meta2" style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
                                <span className="small muted">Expected Completion: <b>{k.deadline}</b></span>
                                {k.completed_on && <span className="small muted">Completed: {k.completed_on}</span>}
                                <span className={`pill ${isDone ? 'ok' : k.status === 'in_progress' || k.status === 'progress' ? '' : 'warn'}`}>
                                  {isDone ? 'Completed' : k.status === 'in_progress' || k.status === 'progress' ? 'In progress' : 'Pending'}
                                </span>
                              </div>
                            </div>
                            <button
                              className={`btn ${isDone ? 'ghost' : 'sm'}`}
                              style={{ minWidth: '95px', padding: '4px 8px' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleTaskStatus(k.id, k.status);
                              }}
                            >
                              {isDone ? 'Done' : 'Settle Done'}
                            </button>
                          </div>
                        );
                      })}
                  </div>
                </>
              ) : (
                <div className="empty" style={{ padding: '22px 8px' }}>
                  No tasks assigned yet. Add a task with a deadline for this trainer.
                </div>
              )}
            </section>

            {/* Students Handled Card */}
            <section className="card">
              <div className="cardhead">
                <h2>Students handled</h2>
                <span className="pill">
                  {students.length} in {t.domain_name || 'General'}
                </span>
              </div>

              {students.length > 0 ? (
                <div className="sgrid">
                  {students.map((s) => (
                    <button
                      type="button"
                      className="sbtn"
                      key={s.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/students/${s.id}`)}
                    >
                      <span className="av sm" style={{ '--h': 285 }}>
                        {s.initials}
                      </span>
                      <span className="tx">
                        <b>{s.name}</b>
                        <span>{s.track || s.domain_name}</span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="empty" style={{ padding: '22px 8px' }}>
                  No students are enrolled in this course yet.
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Change PIN Modal */}
        {showPinModal && (
          <div className="overlay" onClick={() => setShowPinModal(false)}>
            <div className="sheet" onClick={(e) => e.stopPropagation()}>
              <h2>Change Login PIN</h2>
              <p className="muted" style={{ marginBottom: 14 }}>
                Set a 4-digit numeric PIN for quick trainer workspace access.
              </p>
              <div className="fld">
                <label>Login PIN</label>
                <input
                  className="inp"
                  type="password"
                  maxLength={6}
                  value={pinValue}
                  onChange={(e) => setPinValue(e.target.value)}
                />
              </div>
              <div className="actions">
                <button className="btn ghost" onClick={() => setShowPinModal(false)}>
                  Cancel
                </button>
                <button
                  className="btn"
                  onClick={async () => {
                    await fetchWithAuth(`/api/admin/trainers/${t.id}/`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ pin: pinValue }),
                    });
                    setShowPinModal(false);
                    openTrainer(t.id);
                  }}
                >
                  Save PIN
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Profile Modal */}
        {showEditModal && (
          <div className="overlay" onClick={() => setShowEditModal(false)}>
            <div className="sheet" onClick={(e) => e.stopPropagation()}>
              <h2>Edit Trainer Profile</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetchWithAuth(`/api/admin/trainers/${t.id}/`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      designation: t.designation,
                      phone: t.phone,
                      email: t.email,
                    }),
                  });
                  setShowEditModal(false);
                  openTrainer(t.id);
                }}
              >
                <div className="fld">
                  <label>Designation</label>
                  <input
                    className="inp"
                    defaultValue={t.designation}
                    onChange={(e) => (t.designation = e.target.value)}
                  />
                </div>
                <div className="fld">
                  <label>Company Email</label>
                  <input
                    className="inp"
                    defaultValue={t.email}
                    onChange={(e) => (t.email = e.target.value)}
                  />
                </div>
                <div className="fld">
                  <label>Phone</label>
                  <input
                    className="inp"
                    defaultValue={t.phone}
                    onChange={(e) => (t.phone = e.target.value)}
                  />
                </div>
                <div className="actions">
                  <button type="button" className="btn ghost" onClick={() => setShowEditModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Add Task Modal */}
        {showTaskModal && (
          <div className="overlay" onClick={() => setShowTaskModal(false)}>
            <div className="sheet" onClick={(e) => e.stopPropagation()}>
              <h2>Add Task for {t.full_name}</h2>
              <p className="muted" style={{ marginBottom: 14 }}>
                Assign a new duty, project review, or deadline to this trainer.
              </p>
              <form onSubmit={handleCreateTask}>
                <div className="fld">
                  <label>Task Title *</label>
                  <input
                    className="inp"
                    required
                    placeholder="e.g. Conduct Mock Interviews"
                    value={taskData.title}
                    onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
                  />
                </div>
                <div className="fld">
                  <label>Description</label>
                  <textarea
                    className="inp"
                    rows={3}
                    placeholder="Provide details or guidelines..."
                    value={taskData.desc}
                    onChange={(e) => setTaskData({ ...taskData, desc: e.target.value })}
                  />
                </div>
                <div className="fld">
                  <label>Deadline</label>
                  <input
                    className="inp"
                    type="date"
                    value={taskData.deadline}
                    onChange={(e) => setTaskData({ ...taskData, deadline: e.target.value })}
                  />
                </div>
                <div className="actions">
                  <button type="button" className="btn ghost" onClick={() => setShowTaskModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn">
                    Create Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Update Experience Modal */}
        {showExpModal && (
          <div className="overlay" onClick={() => setShowExpModal(false)}>
            <div className="sheet" onClick={(e) => e.stopPropagation()}>
              <h2>Update Experience</h2>
              <p className="muted" style={{ marginBottom: 14 }}>
                Set years of professional teaching or industry experience.
              </p>
              <form onSubmit={handleSaveExperience}>
                <div className="fld">
                  <label>Years of Experience</label>
                  <input
                    className="inp"
                    type="number"
                    min="0"
                    max="50"
                    required
                    value={expValue}
                    onChange={(e) => setExpValue(e.target.value)}
                  />
                </div>
                <div className="actions">
                  <button type="button" className="btn ghost" onClick={() => setShowExpModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn">
                    Save Experience
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Change Trainer Password Modal */}
        {showPasswordModal && (
          <div className="overlay" onClick={() => setShowPasswordModal(false)}>
            <div className="sheet" onClick={(e) => e.stopPropagation()}>
              <h2>Reset Password for {t.full_name}</h2>
              <p className="muted" style={{ marginBottom: 14 }}>
                Enter a new password for username <b>{t.username}</b>.
              </p>
              <form onSubmit={handleSavePassword}>
                <div className="fld">
                  <label>New Password</label>
                  <input
                    className="inp"
                    type="password"
                    required
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="actions">
                  <button type="button" className="btn ghost" onClick={() => setShowPasswordModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn">
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </Layout>
    );
  }

  // Trainers List Screen
  const filtered = trainers.filter((t) => {
    const q = search.toLowerCase();
    return (
      !q ||
      t.full_name?.toLowerCase().includes(q) ||
      t.username?.toLowerCase().includes(q) ||
      t.domain_name?.toLowerCase().includes(q) ||
      t.email?.toLowerCase().includes(q)
    );
  });

  return (
    <Layout activeTab="trainers">
      {/* Page Header */}
      <div className="head" style={{ marginTop: '10px' }}>
        <div>
          <h1>Trainers</h1>
          <p>
            {trainers.length} {trainers.length === 1 ? 'trainer' : 'trainers'} teaching across courses.
            Select a trainer to open their profile.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn" onClick={() => setShowAddModal(true)}>
            <svg className="i" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Add Trainer</span>
          </button>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div style={{ marginBottom: '18px', maxWidth: '360px' }}>
        <input
          className="inp"
          type="search"
          placeholder="Filter trainers by name or domain..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading trainers..." />
      ) : error ? (
        <div className="empty" style={{ color: 'var(--bad)' }}>
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card empty">No trainers match your search.</div>
      ) : (
        <div className="cards">
          {filtered.map((t) => (
            <article
              className="card pcard clk"
              key={t.id}
              onClick={() => openTrainer(t.id)}
            >
              <div className="top2">
                <span className="av lg" style={{ '--h': t.hue }}>
                  {t.initials}
                </span>
                <div className="nm">
                  <h3>
                    <button
                      className="namebtn"
                      onClick={(e) => {
                        e.stopPropagation();
                        openTrainer(t.id);
                      }}
                      aria-label={`Open profile: ${t.full_name}`}
                    >
                      {t.full_name}
                    </button>
                  </h3>
                  {t.designation && <div className="small muted">{t.designation}</div>}
                  <span className="pill">{t.domain_name || 'General'}</span>
                </div>
              </div>

              <dl>
                <dt>Students</dt>
                <dd>{t.students_count || 0}</dd>

                <dt>Open tasks</dt>
                <dd>{t.open_tasks_count || 0}</dd>

                <dt>Company mail</dt>
                <dd>{t.email || 'Not added'}</dd>

                <dt>Joined</dt>
                <dd>{t.joined || 'Not added'}</dd>
              </dl>

              <div className="foot" onClick={(e) => e.stopPropagation()}>
                <Link to={`/syllabus?domain=${t.domain}`} className="btn ghost sm">
                  Syllabus
                </Link>
                <button
                  className="iconbtn"
                  onClick={() => handleDelete(t.id, t.full_name)}
                  title="Delete trainer"
                >
                  <svg className="i" viewBox="0 0 24 24">
                    <path d="M4 7h16M10 3h4M6 7l1 13h10l1-13M10 11v6M14 11v6" />
                  </svg>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add Trainer Modal */}
      {showAddModal && (
        <div className="overlay" onClick={() => setShowAddModal(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <h2>Add New Trainer</h2>
            <form onSubmit={handleCreateTrainer}>
              <div className="fld">
                <label>Full Name</label>
                <input
                  className="inp"
                  placeholder="e.g. Rahul Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="fld">
                <label>Username</label>
                <input
                  className="inp"
                  placeholder="e.g. rahul"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                />
              </div>

              <div className="fld">
                <label>Email Address</label>
                <input
                  className="inp"
                  type="email"
                  placeholder="e.g. rahul@acadeno.example"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="fld">
                <label>Password (Optional)</label>
                <input
                  className="inp"
                  type="password"
                  placeholder="Leave blank for default (trainer123)"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>

              <div className="fld">
                <label>Designation</label>
                <input
                  className="inp"
                  placeholder="e.g. Senior Trainer"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                />
              </div>

              <div className="actions">
                <button type="button" className="btn ghost" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn">
                  Save Trainer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
