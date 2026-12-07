import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { CheckCircle2, Clock, Hourglass, XCircle, MinusCircle, UserCheck, User, Users, BookOpen, Calendar, FileText, Trash2 } from 'lucide-react';

import { fetchWithAuth, getCachedData } from '../api';

function Art() {
  return (
    <svg className="art" viewBox="0 0 330 170" aria-hidden="true">
      <defs>
        <linearGradient id="gBag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFC863" />
          <stop offset="1" stopColor="#F28F2B" />
        </linearGradient>
        <linearGradient id="gTeal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3ED9C8" />
          <stop offset="1" stopColor="#1FA99B" />
        </linearGradient>
        <linearGradient id="gPink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF93BA" />
          <stop offset="1" stopColor="#F0558A" />
        </linearGradient>
        <linearGradient id="gYel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFDE74" />
          <stop offset="1" stopColor="#FFB62E" />
        </linearGradient>
      </defs>
      <ellipse cx="165" cy="166" rx="146" ry="5" fill="#2A1466" opacity=".18" />
      <circle cx="58" cy="40" r="5" fill="#FF7BAC" />
      <circle cx="26" cy="104" r="4" fill="#FFC857" />
      <circle cx="312" cy="30" r="4" fill="#34D3C5" />
      <circle cx="132" cy="22" r="3" fill="#fff" opacity=".7" />
      <circle cx="236" cy="14" r="4" fill="#FF7BAC" />
      <path d="M110 46l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#fff" opacity=".92" />
      <path d="M286 52l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff" opacity=".85" />
      
      {/* Backpack */}
      <path d="M276 72c0-17 28-17 28 0" fill="none" stroke="#E9892B" strokeWidth="6" strokeLinecap="round" />
      <rect x="256" y="70" width="64" height="96" rx="22" fill="url(#gBag)" />
      <rect x="266" y="118" width="44" height="40" rx="12" fill="#FFD488" />
      <path d="M272 132h32" stroke="#E9892B" strokeWidth="3" strokeLinecap="round" />
      <path d="M256 96c10 6 14 12 14 24" fill="none" stroke="#E9892B" strokeWidth="4" strokeLinecap="round" opacity=".6" />
      <circle cx="288" cy="98" r="4" fill="#FFF3D6" />

      {/* Books */}
      <rect x="148" y="134" width="104" height="32" rx="8" fill="url(#gTeal)" />
      <rect x="148" y="134" width="12" height="32" rx="6" fill="#178C80" />
      <rect x="236" y="140" width="12" height="20" rx="4" fill="#FFF3D6" />

      <rect x="158" y="104" width="88" height="30" rx="8" fill="url(#gPink)" />
      <rect x="158" y="104" width="12" height="30" rx="6" fill="#C93A6E" />
      <rect x="232" y="110" width="11" height="18" rx="4" fill="#FFF3D6" />

      <rect x="166" y="78" width="72" height="26" rx="8" fill="url(#gYel)" />
      <rect x="166" y="78" width="11" height="26" rx="5.5" fill="#D9921A" />
      <rect x="226" y="83" width="10" height="16" rx="4" fill="#FFF3D6" />

      {/* Mortarboard */}
      <path d="M172 52V70C172 78 186 83 202 83S232 78 232 70V52z" fill="#2A2052" />
      <path d="M142 48l60 22 60-22v6l-60 22-60-22z" fill="#231A47" />
      <path d="M202 26l60 22-60 22-60-22z" fill="#3E3280" />
      <path d="M202 26l60 22-60 6-60-6z" fill="#4C3F9A" opacity=".7" />
      <circle cx="202" cy="48" r="4" fill="#FFC857" />
      <path d="M202 48l48 8V86" fill="none" stroke="#FFC857" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="245" y="84" width="10" height="15" rx="3" fill="#FFC857" />

      {/* Diploma */}
      <g transform="rotate(-10 96 152)">
        <rect x="40" y="138" width="110" height="26" rx="13" fill="#FFF3D6" />
        <rect x="40" y="138" width="26" height="26" rx="13" fill="#EBD39A" />
        <rect x="92" y="138" width="12" height="26" fill="#E5484D" />
        <circle cx="98" cy="151" r="6" fill="#E5484D" />
      </g>
    </svg>
  );
}

export default function AdminDashboard() {
  const cachedDash = getCachedData('/api/admin/dashboard/');
  const [data, setData] = useState(cachedDash);
  const [loading, setLoading] = useState(!cachedDash);
  const [error, setError] = useState('');
  const [taskFilter, setTaskFilter] = useState('all');
  const [trainerFilter, setTrainerFilter] = useState('all');
  const [studentAttFilter, setStudentAttFilter] = useState('all');
  const [studentAttSearch, setStudentAttSearch] = useState('');
  const [showAdminTaskModal, setShowAdminTaskModal] = useState(false);
  const [adminTaskData, setAdminTaskData] = useState({
    trainer: '',
    title: '',
    topic: '',
    student: '',
    deadline: new Date().toISOString().split('T')[0],
    description: '',
    status: 'pending',
    remarks: '',
  });
  const [savingAdminTask, setSavingAdminTask] = useState(false);
  const navigate = useNavigate();

  const loadData = () => {
    fetchWithAuth('/api/admin/dashboard/')
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleAdminTask = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === 'completed' ? 'in_progress' : 'completed';
    try {
      await fetchWithAuth(`/api/admin/tasks/${taskId}/status/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      loadData();
    } catch (err) {
      alert(err.message || 'Error updating task status');
    }
  };

  const handleDeleteAdminTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await fetchWithAuth(`/api/admin/tasks/${taskId}/`, {
        method: 'DELETE',
      });
      loadData();
    } catch (err) {
      alert(err.message || 'Error deleting task');
    }
  };

  const handleCreateAdminTask = async (e) => {
    e.preventDefault();
    if (!adminTaskData.trainer) {
      alert('Please select a trainer');
      return;
    }
    if (!adminTaskData.title.trim()) {
      alert('Task title is required');
      return;
    }
    setSavingAdminTask(true);
    try {
      await fetchWithAuth('/api/admin/tasks/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trainer: parseInt(adminTaskData.trainer),
          title: adminTaskData.title.trim(),
          topic: adminTaskData.topic.trim(),
          student: adminTaskData.student ? parseInt(adminTaskData.student) : null,
          deadline: adminTaskData.deadline,
          description: adminTaskData.description,
          status: adminTaskData.status,
          remarks: adminTaskData.remarks,
        }),
      });
      alert('Task assigned to trainer successfully!');
      setShowAdminTaskModal(false);
      setAdminTaskData({
        trainer: '',
        title: '',
        topic: '',
        student: '',
        deadline: new Date().toISOString().split('T')[0],
        description: '',
        status: 'pending',
        remarks: '',
      });
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to assign task');
    } finally {
      setSavingAdminTask(false);
    }
  };

  const todayFormatted = data?.banner_date || new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const chartData = data?.attendance_chart || [];
  const coursesTiles = data?.courses_tiles || [];
  const trainersList = data?.trainers_list || [];
  const alertsList = data?.alerts || [];
  const trainerDailyTasks = data?.trainer_daily_tasks || [];
  const studentsDailyAttendance = data?.students_daily_attendance || [];
  const leaveRequests = data?.leave_requests || [];
  const pendingLeavesCount = leaveRequests.filter((l) => l.status === 'pending').length;

  const handleReviewLeave = async (leaveId, action) => {
    const note = action === 'reject'
      ? (window.prompt('Optional rejection note for trainer:', '') ?? '')
      : '';
    try {
      const res = await fetchWithAuth(`/api/admin/leaves/${leaveId}/review/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, review_note: note }),
      });
      alert(res.message || `Leave ${action}d successfully!`);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to update leave request');
    }
  };

  if (loading && !data) {
    return (
      <Layout activeTab="dashboard">
        <LoadingSpinner label="Loading Admin Dashboard..." />
      </Layout>
    );
  }

  return (
    <Layout activeTab="dashboard">
      {/* Top Banner */}
      <section className="banner">
        <div className="txt">
          <div className="date">{todayFormatted}</div>
          <h1>Welcome back, Admin!</h1>
          <p>Always stay updated in your institute portal</p>
        </div>
        <Art />
      </section>

      {/* Dashboard Main Grid */}
      <div className="dash">
        {/* Left Column */}
        <div className="dcol">
          {/* Overview */}
          <div className="sec">
            <h2>Overview</h2>
          </div>
          <div className="stats">
            <Link className="stat feat" to="/students">
              <span className="ic">
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4L2 9l10 5 10-5-10-5z" />
                  <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
                  <path d="M22 9v6" />
                </svg>
              </span>
              <b>{data?.students_count ?? '...'}</b>
              <span className="l">Total students</span>
            </Link>

            <Link className="stat" to="/trainers">
              <span className="ic">
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="9" cy="8" r="3.5" />
                  <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
                  <circle cx="17.5" cy="9" r="2.5" />
                  <path d="M17 14.2c2.6.2 4.5 2 4.5 5.3" />
                </svg>
              </span>
              <b>{data?.trainers_count ?? '...'}</b>
              <span className="l">Active trainers</span>
            </Link>

            <Link className="stat" to="/course-studio">
              <span className="ic">
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3l9 5-9 5-9-5 9-5z" />
                  <path d="M3 12.5l9 5 9-5" />
                  <path d="M3 17l9 5 9-5" />
                </svg>
              </span>
              <b>{data?.domains_count ?? '...'}</b>
              <span className="l">Courses offered</span>
            </Link>

            <Link className="stat" to="/attendance">
              <span className="ic">
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
                  <path d="M8 2.5v4M16 2.5v4M3 10h18" />
                  <path d="M8.5 15.2l2.3 2.3 4.7-4.7" />
                </svg>
              </span>
              <b>{data?.present_today ?? '—'}</b>
              <span className="l">Total attendance today</span>
            </Link>
          </div>

          {/* Course Studio */}
          <div className="sec">
            <h2>Course Studio</h2>
            <Link to="/course-studio" className="seeall">See all</Link>
          </div>
          <div className="tiles">
            {coursesTiles.length > 0 ? (
              coursesTiles.map((course) => (
                <div className="tile" key={course.id}>
                  <div>
                    <h3>{course.name}</h3>
                    <p className="small muted">
                      {course.students_count} {course.students_count === 1 ? 'student' : 'students'} · {course.trainer_name}
                    </p>
                  </div>
                  <div className="bar" role="img" aria-label={`Syllabus ${course.progress}% complete`}>
                    <i style={{ width: `${course.progress}%` }}></i>
                  </div>
                  <div className="row">
                    <span className="small muted">Syllabus {course.progress}% done</span>
                    <Link to={`/syllabus?domain=${course.id}`} className="btn sm">
                      View
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty">No courses yet.</div>
            )}
          </div>

          {/* Attendance Chart */}
          <div className="sec">
            <h2>
              {chartData.length
                ? `Attendance, last ${chartData.length} ${chartData.length === 1 ? 'session' : 'sessions'}`
                : 'Attendance'}
            </h2>
            <Link to="/attendance" className="seeall">Full report</Link>
          </div>
          <div className="card">
            {chartData.length > 0 ? (
              <div className="chartwrap">
                <div className="yl">
                  <span style={{ bottom: '100%' }}>100</span>
                  <span style={{ bottom: '50%' }}>50</span>
                  <span style={{ bottom: '0%' }}>0</span>
                </div>
                <div className="plot">
                  <div className="gl" style={{ top: 0 }}></div>
                  <div className="gl" style={{ top: '50%' }}></div>
                  <div className="gl" style={{ bottom: 0, top: 'auto' }}></div>
                  <div className="bars">
                    {chartData.map((s, idx) => (
                      <div
                        key={idx}
                        className={`b ${idx === chartData.length - 1 ? 'cur' : ''}`}
                        style={{ height: `${s.pct}%` }}
                        title={`${s.day} ${s.month}: ${s.pct}% present`}
                      ></div>
                    ))}
                  </div>
                </div>
                <div className="xl">
                  {chartData.map((s, idx) => (
                    <span key={idx}>
                      <b>{s.day}</b>
                      {s.month}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty">No attendance saved yet.</div>
            )}
          </div>

          {/* Students Day-to-Day Attendance (Live Roster) */}
          <div className="sec" id="student-attendance-roster" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2>Students Day Attendance (Live Roster)</h2>
              <p className="small muted">Live attendance status across all students for today, as recorded by trainers.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Link to="/attendance" className="seeall" style={{ fontWeight: 600 }}>Mark & Manage Attendance →</Link>
            </div>
          </div>

          <div className="card" style={{ padding: '16px' }}>
            {(() => {
              const presentCount = studentsDailyAttendance.filter(s => s.today_status === 'present').length;
              const lateCount = studentsDailyAttendance.filter(s => s.today_status === 'late').length;
              const halfDayCount = studentsDailyAttendance.filter(s => s.today_status === 'half_day').length;
              const absentCount = studentsDailyAttendance.filter(s => s.today_status === 'absent').length;
              const unmarkedCount = studentsDailyAttendance.filter(s => !s.today_status || s.today_status === 'unmarked').length;

              const filteredList = studentsDailyAttendance.filter(s => {
                const q = studentAttSearch.toLowerCase().trim();
                if (q) {
                  const matchName = s.name?.toLowerCase().includes(q);
                  const matchReg = s.reg_no?.toLowerCase().includes(q);
                  const matchCourse = s.course_name?.toLowerCase().includes(q);
                  if (!matchName && !matchReg && !matchCourse) return false;
                }
                if (studentAttFilter === 'all') return true;
                if (studentAttFilter === 'unmarked') return !s.today_status || s.today_status === 'unmarked';
                return s.today_status === studentAttFilter;
              });

              return (
                <div>
                  {/* Clean Filter Toolbar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {[
                        { key: 'all', label: `All (${studentsDailyAttendance.length})` },
                        { key: 'present', label: `Present (${presentCount})` },
                        { key: 'late', label: `Late (${lateCount})` },
                        { key: 'half_day', label: `Half Day (${halfDayCount})` },
                        { key: 'absent', label: `Absent (${absentCount})` },
                        { key: 'unmarked', label: `Unmarked (${unmarkedCount})` },
                      ].map(tab => (
                        <button
                          key={tab.key}
                          type="button"
                          className={`btn sm ${studentAttFilter === tab.key ? '' : 'ghost'}`}
                          style={{ padding: '5px 12px', fontSize: '12px', fontWeight: 600 }}
                          onClick={() => setStudentAttFilter(tab.key)}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div style={{ minWidth: '220px' }}>
                      <input
                        type="text"
                        className="inp"
                        style={{ padding: '6px 12px', fontSize: '13px', width: '100%' }}
                        placeholder="Search student or course..."
                        value={studentAttSearch}
                        onChange={(e) => setStudentAttSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Table of Students */}
                  {filteredList.length > 0 ? (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--muted)' }}>
                            <th style={{ padding: '8px 12px' }}>Student</th>
                            <th style={{ padding: '8px 12px' }}>Course</th>
                            <th style={{ padding: '8px 12px' }}>Today's Status</th>
                            <th style={{ padding: '8px 12px' }}>Marked By</th>
                            <th style={{ padding: '8px 12px', textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredList.map(st => {
                            const isPresent = st.today_status === 'present';
                            const isLate = st.today_status === 'late';
                            const isHalf = st.today_status === 'half_day';
                            const isAbsent = st.today_status === 'absent';

                            let pillColor = '#f1f5f9';
                            let pillBorder = '#cbd5e1';
                            let pillText = '#475569';
                            let statusIcon = <MinusCircle size={12} />;
                            let label = 'Not Marked';

                            if (isPresent) {
                              pillColor = '#f0fdf4';
                              pillBorder = '#bbf7d0';
                              pillText = '#15803d';
                              statusIcon = <CheckCircle2 size={12} />;
                              label = 'Present';
                            } else if (isLate) {
                              pillColor = '#fefce8';
                              pillBorder = '#fef08a';
                              pillText = '#a16207';
                              statusIcon = <Clock size={12} />;
                              label = 'Late';
                            } else if (isHalf) {
                              pillColor = '#fff7ed';
                              pillBorder = '#fed7aa';
                              pillText = '#c2410c';
                              statusIcon = <Hourglass size={12} />;
                              label = 'Half Day';
                            } else if (isAbsent) {
                              pillColor = '#fef2f2';
                              pillBorder = '#fecaca';
                              pillText = '#b91c1c';
                              statusIcon = <XCircle size={12} />;
                              label = 'Absent';
                            }

                            return (
                              <tr key={st.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '10px 12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span className="av sm" style={{ '--h': 210 }}>
                                      {st.name?.slice(0, 2).toUpperCase() || 'ST'}
                                    </span>
                                    <div>
                                      <b>{st.name}</b>
                                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{st.reg_no}</div>
                                    </div>
                                  </div>
                                </td>
                                <td style={{ padding: '10px 12px', color: 'var(--ink)' }}>
                                  {st.course_name}
                                </td>
                                <td style={{ padding: '10px 12px' }}>
                                  <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    padding: '4px 10px',
                                    borderRadius: '12px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    background: pillColor,
                                    border: `1px solid ${pillBorder}`,
                                    color: pillText,
                                  }}>
                                    {statusIcon} {label}
                                  </span>
                                </td>
                                <td style={{ padding: '10px 12px', color: 'var(--muted)', fontSize: '12px' }}>
                                  {st.marked_by ? (<span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><UserCheck size={12} /> {st.marked_by}</span>) : '—'}
                                </td>
                                <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                                  <Link
                                    to="/attendance"
                                    className="btn ghost sm"
                                    style={{ padding: '3px 8px', fontSize: '11px' }}
                                  >
                                    Update in Attendance ↗
                                  </Link>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="empty" style={{ padding: '20px' }}>
                      No students match this attendance filter.
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Trainer Daily Expected Tasks & Settlements */}
          <div className="sec" id="daily-tasks" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2>Day-to-Day Expected Tasks (Every Trainer)</h2>
              <p className="small muted">Direct visibility into daily syllabus topics, student assignments, and progress for every trainer.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Link to="/daily-tasks" className="seeall" style={{ fontWeight: 600 }}>Open Full Task Manager →</Link>
              <button className="btn sm" onClick={() => setShowAdminTaskModal(true)} style={{ whiteSpace: 'nowrap' }}>
                + Assign Task to Trainer
              </button>
            </div>
          </div>
          <div className="card" style={{ padding: '16px' }}>
            {(() => {
              const todayStr = new Date().toISOString().split('T')[0];
              const uniqueTrainers = Array.from(new Set(trainerDailyTasks.map(t => t.trainer_name).filter(Boolean)));

              const filteredTasks = trainerDailyTasks.filter((t) => {
                if (trainerFilter !== 'all' && t.trainer_name !== trainerFilter) return false;
                if (taskFilter === 'today') return t.deadline === todayStr;
                if (taskFilter === 'pending') return t.status !== 'completed';
                if (taskFilter === 'completed') return t.status === 'completed';
                return true;
              });

              return (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: '14px' }}>
                    <div className="tabs" style={{ marginBottom: 0 }}>
                      {[
                        ['all', 'All Tasks', trainerDailyTasks.length],
                        ['today', "Today's Target", trainerDailyTasks.filter((t) => t.deadline === todayStr).length],
                        ['pending', 'Pending / In Progress', trainerDailyTasks.filter((t) => t.status !== 'completed').length],
                        ['completed', 'Completed', trainerDailyTasks.filter((t) => t.status === 'completed').length],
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

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--muted)' }}>Trainer:</span>
                      <select
                        className="inp"
                        style={{ width: 'auto', padding: '6px 12px', fontSize: '13px', height: '36px' }}
                        value={trainerFilter}
                        onChange={(e) => setTrainerFilter(e.target.value)}
                      >
                        <option value="all">Every Trainer ({trainerDailyTasks.length})</option>
                        {uniqueTrainers.map(name => (
                          <option key={name} value={name}>
                            {name} ({trainerDailyTasks.filter(t => t.trainer_name === name).length})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {filteredTasks.length > 0 ? (
                    <div>
                      {filteredTasks.map((t) => {
                        const isToday = t.deadline === todayStr;
                        const isDone = t.status === 'completed';
                        return (
                          <div
                            className={`trow ${isDone ? 'done' : ''}`}
                            key={t.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '12px 14px',
                              borderLeft: isDone ? '4px solid #10b981' : isToday ? '4px solid #6366f1' : '4px solid transparent',
                              marginBottom: '8px',
                            }}
                          >
                            <div className="tx" style={{ flex: 1, paddingRight: '14px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <b style={{ fontSize: '14px' }}>{t.title}</b>
                                <span className="pill" style={{ background: '#f3f4f6', color: '#1f2937', fontWeight: 600 }}>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><UserCheck size={12} /> {t.trainer_name}</span>
                                </span>
                                {t.topic && (
                                  <span className="pill" style={{ background: '#ede9fe', color: '#5b21b6', fontWeight: 600 }}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><BookOpen size={12} /> Topic: {t.topic}</span>
                                  </span>
                                )}
                                <span className="pill" style={{ background: t.student_name && t.student_name !== 'All Students' ? '#ecfdf5' : '#f1f5f9', color: t.student_name && t.student_name !== 'All Students' ? '#065f46' : '#475569', fontWeight: 500 }}>
                                  {t.student_name && t.student_name !== 'All Students' ? (<span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><User size={12} /> Student: {t.student_name}</span>) : (<span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Users size={12} /> All Students</span>)}
                                </span>
                                {t.is_self_planned ? (
                                  <span className="pill" style={{ background: '#e0e7ff', color: '#4338ca', fontSize: '11px' }}>
                                    Trainer Daily Plan
                                  </span>
                                ) : (
                                  <span className="pill" style={{ background: '#fef3c7', color: '#92400e', fontSize: '11px' }}>
                                    Admin Assigned
                                  </span>
                                )}
                                {isToday && !isDone && (
                                  <span className="pill warn" style={{ fontSize: '11px' }}>
                                    Expected Today
                                  </span>
                                )}
                              </div>

                              {t.description && (
                                <p style={{ margin: '4px 0', color: 'var(--muted)', fontSize: '13px' }}>
                                  {t.description}
                                </p>
                              )}

                              {t.remarks && (
                                <p style={{ margin: '3px 0', fontSize: '12px', color: '#6b7280', fontStyle: 'italic' }}>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FileText size={12} /> Trainer Note: {t.remarks}</span>
                                </p>
                              )}

                              <div className="meta2" style={{ display: 'flex', gap: '14px', marginTop: '6px', flexWrap: 'wrap' }}>
                                <span className="small muted">
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Calendar size={12} /> Expected Completion:</span> <b>{t.deadline}</b>
                                </span>
                                <span className="small muted">
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><User size={12} /> Added by:</span> {t.assigned_by}
                                </span>
                                {t.completed_on && (
                                  <span className="small muted">
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><CheckCircle2 size={12} /> Settled on:</span> <b>{t.completed_on}</b>
                                  </span>
                                )}
                                <span className={`pill ${isDone ? 'ok' : t.status === 'in_progress' ? '' : 'warn'}`}>
                                  {isDone ? 'Settled / Completed' : t.status === 'in_progress' ? 'In Progress' : 'Pending'}
                                </span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <button
                                className={`btn ${isDone ? 'ghost' : 'sm'}`}
                                style={{ minWidth: '110px' }}
                                onClick={() => handleToggleAdminTask(t.id, t.status)}
                              >
                                {isDone ? 'Reopen' : 'Settle Task'}
                              </button>
                              <button
                                className="btn ghost sm"
                                style={{ padding: '6px 10px', color: '#ef4444' }}
                                title="Delete task"
                                onClick={() => handleDeleteAdminTask(t.id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="empty" style={{ padding: '20px' }}>
                      No trainer tasks found for this filter.
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>

        {/* Right Side Column */}
        <aside className="dside">
          {/* Trainers */}
          <div className="sec">
            <h2>Trainers</h2>
            <Link to="/trainers" className="seeall">See all</Link>
          </div>
          <div className="card">
            <div className="list">
              {trainersList.length > 0 ? (
                trainersList.map((t) => (
                  <div
                    className="li clk"
                    key={t.id}
                    onClick={() => navigate(`/trainers?id=${t.id}`)}
                  >
                    <span className="av sm" style={{ '--h': t.hue }}>
                      {t.initials}
                    </span>
                    <div className="tx">
                      <b>{t.name}</b>
                      <span>{t.domain}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="muted">No trainers yet.</div>
              )}
            </div>
          </div>

          {/* Trainer Leave Requests */}
          <div className="sec">
            <h2>
              Trainer Leave Requests{' '}
              {pendingLeavesCount > 0 && (
                <span className="pill warn" style={{ fontSize: 11, marginLeft: 6 }}>
                  {pendingLeavesCount} Pending
                </span>
              )}
            </h2>
            <Link to="/leave-requests" className="seeall">See all</Link>
          </div>
          <div className="card">
            {leaveRequests.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {leaveRequests.slice(0, 8).map((lr) => (
                  <div
                    key={lr.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      background:
                        lr.status === 'approved'
                          ? '#f0fdf4'
                          : lr.status === 'rejected'
                          ? '#fef2f2'
                          : 'var(--surface-2)',
                      border:
                        lr.status === 'approved'
                          ? '1px solid #86efac'
                          : lr.status === 'rejected'
                          ? '1px solid #fecaca'
                          : '1px solid var(--line)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <div>
                        <b style={{ fontSize: 13, color: 'var(--ink)' }}>{lr.trainer_name}</b>
                        <div className="small muted">
                          {lr.leave_type_display || lr.leave_type} · {lr.from_date} to {lr.to_date}
                        </div>
                      </div>
                      <select
                        value={lr.status}
                        onChange={(e) => handleReviewLeave(lr.id, e.target.value)}
                        style={{
                          padding: '3px 8px',
                          borderRadius: 10,
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: '1px solid var(--line)',
                          background:
                            lr.status === 'approved'
                              ? '#dcfce7'
                              : lr.status === 'rejected'
                              ? '#fee2e2'
                              : '#fffbeb',
                          color:
                            lr.status === 'approved'
                              ? '#15803d'
                              : lr.status === 'rejected'
                              ? '#b91c1c'
                              : '#b45309',
                        }}
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>

                    {lr.reason && (
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--ink)',
                          background: '#fff',
                          padding: '6px 10px',
                          borderRadius: 8,
                          border: '1px solid var(--line)',
                          lineHeight: 1.4,
                        }}
                      >
                        {lr.reason}
                      </div>
                    )}

                    {lr.status === 'pending' && (
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 2 }}>
                        <button
                          type="button"
                          className="btn sm"
                          style={{ background: '#10b981', color: '#fff', border: 'none', fontWeight: 600, padding: '4px 12px' }}
                          onClick={() => handleReviewLeave(lr.id, 'approve')}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="btn sm ghost"
                          style={{ color: '#ef4444', padding: '4px 10px' }}
                          onClick={() => handleReviewLeave(lr.id, 'reject')}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="muted">No trainer leave requests yet.</div>
            )}
          </div>

          {/* Needs Attention */}
          <div className="sec">
            <h2>Needs attention</h2>
          </div>
          <div className="card">
            {alertsList.length > 0 ? (
              alertsList.map((al, idx) => (
                <div className="alert" key={idx}>
                  <span className={`dot ${al.type === 'ok' ? 'ok' : al.type === 'warn' ? 'warn' : ''}`}></span>
                  <div>
                    {al.text}{' '}
                    <Link to={al.link_url ? al.link_url.replace('#', '/') : '#'}>
                      {al.link_text}
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="muted">Nothing needs attention right now.</div>
            )}
          </div>
        </aside>
      </div>

      {/* ADMIN ASSIGN EXPECTED TASK MODAL */}
      {showAdminTaskModal && (
        <div className="overlay" onClick={() => setShowAdminTaskModal(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <h2>Assign Expected Day-to-Day Task</h2>
            <p className="small muted" style={{ marginBottom: '14px' }}>
              Assign a day-to-day expected task directly to any trainer with syllabus topic and target date.
            </p>
            <form onSubmit={handleCreateAdminTask}>
              <div className="fld">
                <label>Select Trainer *</label>
                <select
                  className="inp"
                  required
                  value={adminTaskData.trainer}
                  onChange={(e) => setAdminTaskData({ ...adminTaskData, trainer: e.target.value })}
                >
                  <option value="">-- Choose Trainer --</option>
                  {trainersList.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name} ({tr.domain})
                    </option>
                  ))}
                </select>
              </div>

              <div className="fld">
                <label>Task Title *</label>
                <input
                  className="inp"
                  required
                  placeholder="e.g. Conduct Mock Interview / Complete Component Architecture"
                  value={adminTaskData.title}
                  onChange={(e) => setAdminTaskData({ ...adminTaskData, title: e.target.value })}
                />
              </div>

              <div className="fld">
                <label>Topic (Syllabus Topic / Subject) *</label>
                <input
                  className="inp"
                  required
                  placeholder="e.g. Redux Toolkit, Next.js Routing, Database Indexing"
                  value={adminTaskData.topic}
                  onChange={(e) => setAdminTaskData({ ...adminTaskData, topic: e.target.value })}
                />
              </div>

              <div className="fld">
                <label>Expected Completion Date (Deadline) *</label>
                <input
                  type="date"
                  className="inp"
                  required
                  value={adminTaskData.deadline}
                  onChange={(e) => setAdminTaskData({ ...adminTaskData, deadline: e.target.value })}
                />
              </div>

              <div className="fld">
                <label>Description / Scope (Optional)</label>
                <textarea
                  className="inp"
                  rows={2}
                  placeholder="Detailed instructions or expected deliverables..."
                  value={adminTaskData.description}
                  onChange={(e) => setAdminTaskData({ ...adminTaskData, description: e.target.value })}
                />
              </div>

              <div className="actions">
                <button type="button" className="btn ghost" onClick={() => setShowAdminTaskModal(false)} disabled={savingAdminTask}>
                  Cancel
                </button>
                <button type="submit" className="btn" disabled={savingAdminTask}>
                  {savingAdminTask ? 'Assigning...' : 'Assign Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
