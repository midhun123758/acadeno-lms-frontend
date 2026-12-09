import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Hourglass,
  XCircle,
  MinusCircle,
  Save,
  CheckCheck,
  UserX,
  ShieldCheck,
  UserCheck,
  ChevronLeft,
  Search,
  X,
} from 'lucide-react';
import Layout from '../components/Layout';
import AttendanceDonutChart from '../components/AttendanceDonutChart';
import { fetchWithAuth } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Attendance() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = (user?.role || '').toUpperCase();
  const isAdmin = role === 'ADMIN' || user?.is_superuser || user?.is_staff;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [students, setStudents] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(id || searchParams.get('student_id') || 'ALL');
  const [selectedTrainerId, setSelectedTrainerId] = useState(searchParams.get('trainer_id') || 'ALL');
  const [timeframe, setTimeframe] = useState('all');

  // Overall or Student Attendance Report
  const [report, setReport] = useState({
    timeframe: 'week',
    days_in_week: 6,
    week_days: [],
    scope: 'all',
    total_sessions: 6,
    present_count: 0,
    late_count: 0,
    halfday_count: 0,
    leave_count: 0,
    attendance_rate: 0,
    breakdown: [],
    records: [],
  });

  // Selected student object if in single student mode
  const [activeStudent, setActiveStudent] = useState(null);

  // Table filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [recordDateFilter, setRecordDateFilter] = useState('');
  const [dateRecords, setDateRecords] = useState(null);

  // Day-to-Day Attendance Marking Field State
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [rosterDate, setRosterDate] = useState(new Date().toISOString().split('T')[0]);
  const [rosterData, setRosterData] = useState({
    records: [],
    present_count: 0,
    late_count: 0,
    absent_count: 0,
    halfday_count: 0,
    unmarked_count: 0,
  });
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [rosterFilter, setRosterFilter] = useState('ALL');
  const [rosterSearch, setRosterSearch] = useState('');
  const [rosterPage, setRosterPage] = useState(1);
  const ROSTER_PAGE_SIZE = 8;
  const [rosterNotes, setRosterNotes] = useState({});
  const [pendingChanges, setPendingChanges] = useState({});
  const [submittingRoster, setSubmittingRoster] = useState(false);
  const [rosterSuccessMessage, setRosterSuccessMessage] = useState('');

  const loadRoster = async (date, silent = false) => {
    try {
      if (!silent) setLoadingRoster(true);
      const res = await fetchWithAuth(`/api/trainer/attendance/?date=${date}`);
      if (res && Array.isArray(res.records)) {
        setRosterData(res);
      }
    } catch (e) {
      console.error('Failed to load attendance roster:', e);
    } finally {
      if (!silent) setLoadingRoster(false);
    }
  };

  useEffect(() => {
    if (rosterDate) {
      loadRoster(rosterDate);
    }
  }, [rosterDate, reloadTrigger]);

  useEffect(() => {
    setRosterPage(1);
  }, [rosterDate, rosterFilter, rosterSearch]);

  const handleDateChange = (newDate) => {
    const pendingCount = Object.keys(pendingChanges).length;
    if (pendingCount > 0) {
      if (!window.confirm(`You have ${pendingCount} unsaved attendance changes for ${rosterDate}. Discard them and switch date?`)) {
        return;
      }
    }
    setPendingChanges({});
    setRosterDate(newDate);
  };

  const shiftRosterDate = (offsetDays) => {
    const d = new Date(rosterDate);
    d.setDate(d.getDate() + offsetDays);
    const newDate = d.toISOString().split('T')[0];
    handleDateChange(newDate);
  };

  // Stage single student attendance change locally WITHOUT making immediate API call
  const handleMarkStudentRoster = (studentId, newStatus) => {
    const note = rosterNotes[studentId] !== undefined
      ? rosterNotes[studentId]
      : (rosterData.records?.find((r) => r.student_id === studentId)?.note || '');

    // 1. Stage in pendingChanges for batch submission
    setPendingChanges((prev) => ({
      ...prev,
      [studentId]: {
        student_id: studentId,
        status: newStatus,
        note: note,
      },
    }));

    // 2. Update local state immediately for snappy UI
    setRosterData((prev) => {
      const updatedRecords = (prev.records || []).map((r) =>
        r.student_id === studentId ? { ...r, status: newStatus, note } : r
      );
      const present_count = updatedRecords.filter((r) => r.status === 'present' || r.status === 'P').length;
      const late_count = updatedRecords.filter((r) => r.status === 'late' || r.status === 'L').length;
      const absent_count = updatedRecords.filter((r) => r.status === 'absent' || r.status === 'A').length;
      const halfday_count = updatedRecords.filter((r) => r.status === 'halfday' || r.status === 'HD' || r.status === 'half_day').length;
      const unmarked_count = updatedRecords.filter((r) => !r.status).length;
      return {
        ...prev,
        records: updatedRecords,
        present_count,
        late_count,
        absent_count,
        halfday_count,
        unmarked_count,
      };
    });
  };

  // Stage marking all students locally WITHOUT making immediate API call
  const handleMarkAllRoster = (status) => {
    const newPending = {};
    const updatedRecords = (rosterData?.records || []).map((r) => {
      const note = rosterNotes[r.student_id] !== undefined ? rosterNotes[r.student_id] : (r.note || '');
      newPending[r.student_id] = {
        student_id: r.student_id,
        status: status,
        note: note,
      };
      return { ...r, status: status, note: note };
    });

    setPendingChanges((prev) => ({ ...prev, ...newPending }));
    const present_count = updatedRecords.filter((r) => r.status === 'present' || r.status === 'P').length;
    const late_count = updatedRecords.filter((r) => r.status === 'late' || r.status === 'L').length;
    const absent_count = updatedRecords.filter((r) => r.status === 'absent' || r.status === 'A').length;
    const halfday_count = updatedRecords.filter((r) => r.status === 'halfday' || r.status === 'HD' || r.status === 'half_day').length;
    const unmarked_count = updatedRecords.filter((r) => !r.status).length;

    setRosterData((prev) => ({
      ...prev,
      records: updatedRecords,
      present_count,
      late_count,
      absent_count,
      halfday_count,
      unmarked_count,
    }));
  };

  // Update note and stage change
  const handleRosterNoteChange = (studentId, noteVal) => {
    setRosterNotes((prev) => ({ ...prev, [studentId]: noteVal }));
    setPendingChanges((prev) => {
      const existing = prev[studentId];
      const curRec = rosterData.records?.find((r) => r.student_id === studentId);
      const st = existing?.status || curRec?.status || 'present';
      return {
        ...prev,
        [studentId]: {
          student_id: studentId,
          status: st,
          note: noteVal,
        },
      };
    });
  };

  // Single batch API call that submits all staged student attendance changes
  const handleSubmitRoster = async () => {
    const recordsToSubmit = Object.values(pendingChanges);
    if (recordsToSubmit.length === 0) {
      alert('No attendance changes pending submission. Mark or change student statuses first.');
      return;
    }

    setSubmittingRoster(true);
    try {
      const res = await fetchWithAuth('/api/trainer/attendance/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: rosterDate,
          records: recordsToSubmit,
        }),
      });

      const count = res.updated_count || recordsToSubmit.length;
      setPendingChanges({});
      setRosterSuccessMessage(`✓ Successfully submitted attendance for ${count} student(s) on ${rosterDate}!`);
      setTimeout(() => setRosterSuccessMessage(''), 6000);
      loadRoster(rosterDate, true);
      setReloadTrigger((p) => p + 1);
    } catch (err) {
      alert(err.message || 'Failed to submit attendance');
    } finally {
      setSubmittingRoster(false);
    }
  };

  const handleInlineStatusChange = async (recordId, studentId, newStatus, recDate) => {
    try {
      if (recordId) {
        await fetchWithAuth(`/api/attendance/${recordId}/`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        });
      } else if (studentId) {
        await fetchWithAuth(`/api/students/${studentId}/attendance/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: recDate, status: newStatus }),
        });
      }
      setReloadTrigger((prev) => prev + 1);
    } catch (err) {
      alert(err.message || 'Error updating attendance status');
    }
  };

  // 1. Load list of students & trainers (admin only) for the scope picker
  useEffect(() => {
    async function loadPickers() {
      try {
        const [studRes, trRes] = await Promise.all([
          fetchWithAuth('/api/students/'),
          isAdmin ? fetchWithAuth('/api/trainers/').catch(() => []) : Promise.resolve([]),
        ]);
        const list = Array.isArray(studRes) ? studRes : (studRes.results || []);
        setStudents(list);
        const trList = Array.isArray(trRes) ? trRes : (trRes?.results || []);
        setTrainers(trList);
      } catch (err) {
        console.error('Failed to load students/trainers for picker:', err);
      }
    }
    loadPickers();
  }, [isAdmin]);

  // Update selectedStudentId / selectedTrainerId when URL param changes
  useEffect(() => {
    if (id) {
      setSelectedStudentId(id);
    } else {
      const qId = searchParams.get('student_id');
      if (qId) setSelectedStudentId(qId);
      if (isAdmin) {
        const tId = searchParams.get('trainer_id');
        if (tId) setSelectedTrainerId(tId);
      }
    }
  }, [id, searchParams, isAdmin]);

  // 2. Fetch Attendance Data whenever selectedStudentId, selectedTrainerId, or timeframe changes
  useEffect(() => {
    async function fetchAttendanceData() {
      const isSilentRefresh = reloadTrigger > 0 && report.records?.length >= 0 && !loading;
      if (!isSilentRefresh) setLoading(true);
      setError('');
      try {
        if (selectedStudentId === 'ALL') {
          setActiveStudent(null);
          const url = isAdmin && selectedTrainerId && selectedTrainerId !== 'ALL'
            ? `/api/admin/attendance/?timeframe=${timeframe}&trainer_id=${selectedTrainerId}`
            : `/api/admin/attendance/?timeframe=${timeframe}&scope=all`;
          const data = await fetchWithAuth(url);
          setReport(data);
        } else {
          // Find student in local list or fetch student detail
          const st = students.find((s) => String(s.id) === String(selectedStudentId));
          if (st) {
            setActiveStudent(st);
          } else {
            try {
              const fetchedSt = await fetchWithAuth(`/api/students/${selectedStudentId}/`);
              setActiveStudent(fetchedSt);
            } catch {
              // Ignore if fallback fails
            }
          }

          // Fetch student attendance breakdown
          const data = await fetchWithAuth(`/api/admin/attendance/?timeframe=${timeframe}&student_id=${selectedStudentId}`);
          setReport(data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load attendance report');
      } finally {
        setLoading(false);
      }
    }

    fetchAttendanceData();
  }, [selectedStudentId, selectedTrainerId, timeframe, students, reloadTrigger]);

  const handleTrainerChange = (e) => {
    const val = e.target.value;
    setSelectedTrainerId(val);
    setSelectedStudentId('ALL');
    setRosterPage(1);
    if (val === 'ALL') {
      setSearchParams({});
    } else {
      setSearchParams({ trainer_id: val });
    }
  };

  const handleSelectStudentCard = (studentId) => {
    setSelectedStudentId(String(studentId));
    setSearchParams({ student_id: String(studentId) });
  };

  // 2b. Fetch exact records when a specific date is picked in Search Attendance Records
  useEffect(() => {
    if (!recordDateFilter) {
      setDateRecords(null);
      return;
    }
    let cancelled = false;
    async function fetchDateRecords() {
      try {
        let url = `/api/admin/attendance/?timeframe=date&date=${encodeURIComponent(recordDateFilter)}`;
        if (selectedStudentId !== 'ALL') {
          url += `&student_id=${encodeURIComponent(selectedStudentId)}`;
        } else if (isAdmin && selectedTrainerId && selectedTrainerId !== 'ALL') {
          url += `&trainer_id=${encodeURIComponent(selectedTrainerId)}`;
        } else {
          url += '&scope=all';
        }
        const data = await fetchWithAuth(url);
        if (!cancelled) {
          setDateRecords(Array.isArray(data?.records) ? data.records : []);
        }
      } catch {
        if (!cancelled) setDateRecords(null);
      }
    }
    fetchDateRecords();
    return () => {
      cancelled = true;
    };
  }, [recordDateFilter, selectedStudentId, selectedTrainerId, isAdmin, reloadTrigger]);

  // Filtered session records
  const sourceRecords = recordDateFilter && dateRecords !== null ? dateRecords : (report.records || []);
  const filteredRecords = sourceRecords.filter((r) => {
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'present' && ['present', 'P'].includes(r.status)) ||
      (statusFilter === 'late' && ['late', 'L'].includes(r.status)) ||
      (statusFilter === 'halfday' && ['halfday', 'half_day', 'H'].includes(r.status)) ||
      (statusFilter === 'leave' && ['leave', 'absent', 'A'].includes(r.status));

    const matchesDate = !recordDateFilter || r.date === recordDateFilter;

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (r.student_name && r.student_name.toLowerCase().includes(q)) ||
      (r.date && r.date.includes(q)) ||
      (r.domain_name && r.domain_name.toLowerCase().includes(q));

    return matchesStatus && matchesDate && matchesSearch;
  });

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'present' || s === 'p') {
      return { label: 'Present', color: '#15803d', bg: '#dcfce7', border: '#86efac' };
    }
    if (s === 'late' || s === 'l') {
      return { label: 'Late', color: '#b45309', bg: '#fffbeb', border: '#fcd34d' };
    }
    if (s === 'halfday' || s === 'half_day' || s === 'h') {
      return { label: 'Half Day', color: '#78350f', bg: '#fef3c7', border: '#fcd34d' };
    }
    return { label: 'Leave', color: '#b91c1c', bg: '#fee2e2', border: '#fca5a5' };
  };

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40 }}>
        {/* TOP BAR / BREADCRUMB */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>
              <Link to={isAdmin ? '/admin-dashboard' : '/mentor-dashboard'} style={{ color: 'inherit', textDecoration: 'none' }}>
                Dashboard
              </Link>
              <span>/</span>
              <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Attendance Analytics</span>
            </div>
            <h1 style={{ fontSize: 26, color: 'var(--ink)' }}>Attendance & Reports</h1>
            <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4 }}>
              Daily attendance tracking, summary breakdown, and student attendance logs.
            </p>
          </div>

          {/* SCOPE / TRAINER SELECTOR (Admin Only) */}
          {isAdmin && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--surface)', padding: '10px 16px', borderRadius: 14, border: '1px solid var(--line)', boxShadow: 'var(--shadow)' }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>View Scope:</span>
              <select
                value={selectedTrainerId}
                onChange={handleTrainerChange}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: '1px solid var(--line)',
                  background: 'var(--surface-2)',
                  color: 'var(--ink)',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  minWidth: 240,
                }}
              >
                <option value="ALL">Entire Academy (All Trainers)</option>
                <optgroup label="Trainers">
                  {trainers.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.full_name || tr.name} ({tr.domain_name || tr.domain || 'General'})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          )}
        </div>

        {/* ACTIVE SCOPE BANNER (IF INDIVIDUAL STUDENT SELECTED) */}
        {activeStudent && (
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              borderRadius: 16,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
              boxShadow: 'var(--shadow)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: 'var(--surface-2)',
                  border: '2px solid var(--accent)',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  fontWeight: 700,
                  color: 'var(--accent)',
                }}
              >
                {activeStudent.photo_url ? (
                  <img
                    src={activeStudent.photo_url}
                    alt={activeStudent.name || activeStudent.full_name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  (activeStudent.name || activeStudent.full_name || 'S').charAt(0).toUpperCase()
                )}
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h2 style={{ fontSize: 18, color: 'var(--ink)' }}>
                    {activeStudent.name || activeStudent.full_name}
                  </h2>
                  <span
                    style={{
                      background: 'var(--accent-soft)',
                      color: 'var(--accent-2)',
                      padding: '2px 8px',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {activeStudent.course_name || 'General Course'}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                  Trainer: <b>{activeStudent.trainer_name || 'Assigned Trainer'}</b> · {activeStudent.email || 'student@acadeno.com'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Link
                to={`/students/${activeStudent.id}`}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  background: 'var(--surface-2)',
                  color: 'var(--ink)',
                  border: '1px solid var(--line)',
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                View Full Student Profile →
              </Link>

              <button
                onClick={() => {
                  setSelectedStudentId('ALL');
                  setSearchParams({});
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  background: 'none',
                  border: '1px solid var(--line)',
                  color: 'var(--muted)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Switch to All Students
              </button>
            </div>
          </div>
        )}

        {error && (
          <div
            style={{
              padding: 16,
              background: 'var(--bad-bg)',
              color: 'var(--bad)',
              borderRadius: 12,
              border: '1px solid var(--line)',
              fontSize: 14,
            }}
          >
            {error}
          </div>
        )}

        {/* DAY-TO-DAY ALL STUDENTS ATTENDANCE ROSTER (PLACED AT TOP OF PAGE) */}
        <div style={{ background: 'var(--surface)', borderRadius: 16, border: '1px solid var(--line)', padding: '22px 24px', boxShadow: 'var(--shadow)', marginBottom: 24 }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="pill" style={{ background: '#ede9fe', color: '#6d28d9', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={13} /> All Students Attendance
                </span>
              </div>
              <h2 style={{ fontSize: 20, color: 'var(--ink)', margin: '6px 0 2px' }}>
                {isAdmin ? 'All Students Daily Attendance Overview' : 'All Students Attendance Roster & Marking'}
              </h2>
              <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
                {isAdmin
                  ? 'Daily student attendance records submitted by trainers.'
                  : 'Mark daily attendance for all students (Present, Late, Half Day, Absent).'}
              </p>
            </div>

            {/* Quick Metrics Summary - Clean Neutral Segmented Bar */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
                background: 'var(--surface-2)',
                padding: '7px 16px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                fontSize: 13,
                color: 'var(--muted)',
              }}
            >
              <span>Present: <b style={{ color: 'var(--ink)', fontWeight: 700 }}>{rosterData.present_count || 0}</b></span>
              <span style={{ color: 'var(--line)', userSelect: 'none' }}>|</span>
              <span>Late: <b style={{ color: 'var(--ink)', fontWeight: 700 }}>{rosterData.late_count || 0}</b></span>
              <span style={{ color: 'var(--line)', userSelect: 'none' }}>|</span>
              <span>Half Day: <b style={{ color: 'var(--ink)', fontWeight: 700 }}>{rosterData.halfday_count || 0}</b></span>
              <span style={{ color: 'var(--line)', userSelect: 'none' }}>|</span>
              <span>Absent: <b style={{ color: 'var(--ink)', fontWeight: 700 }}>{rosterData.absent_count || 0}</b></span>
              <span style={{ color: 'var(--line)', userSelect: 'none' }}>|</span>
              <span>Unmarked: <b style={{ color: 'var(--ink)', fontWeight: 700 }}>{rosterData.unmarked_count || 0}</b></span>
            </div>
          </div>

          {/* Success Message Banner */}
          {rosterSuccessMessage && (
            <div style={{
              marginBottom: 16,
              padding: '12px 18px',
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#15803d',
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <span>{rosterSuccessMessage}</span>
              <button
                type="button"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#15803d', fontWeight: 700, fontSize: 16 }}
                onClick={() => setRosterSuccessMessage('')}
              >
                ✕
              </button>
            </div>
          )}

          {/* Date Picker Bar & Batch Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, background: 'var(--surface-2)', padding: '12px 16px', borderRadius: 12, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={14} /> Attendance Date:
              </span>
              <input
                type="date"
                className="inp"
                style={{ width: 'auto', height: 36, padding: '4px 10px', fontSize: 13, fontWeight: 600 }}
                value={rosterDate}
                onChange={(e) => handleDateChange(e.target.value)}
              />
              <button
                type="button"
                className="btn sm ghost"
                onClick={() => shiftRosterDate(-1)}
                title="Previous Day"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                <ChevronLeft size={14} /> Prev Day
              </button>
              <button
                type="button"
                className={`btn sm ${rosterDate === new Date().toISOString().split('T')[0] ? '' : 'ghost'}`}
                onClick={() => handleDateChange(new Date().toISOString().split('T')[0])}
              >
                Today
              </button>
            </div>

            {!isAdmin ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn sm"
                  style={{ background: '#10b981', color: '#fff', border: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  onClick={() => handleMarkAllRoster('present')}
                >
                  <CheckCheck size={14} /> Mark All Present
                </button>
                <button
                  type="button"
                  className="btn sm ghost"
                  style={{ color: '#ef4444', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  onClick={() => handleMarkAllRoster('absent')}
                >
                  <UserX size={14} /> Mark All Absent
                </button>
                <button
                  type="button"
                  className="btn sm"
                  disabled={submittingRoster || Object.keys(pendingChanges).length === 0}
                  onClick={handleSubmitRoster}
                  style={{
                    background: Object.keys(pendingChanges).length > 0 ? '#4f46e5' : '#cbd5e1',
                    color: Object.keys(pendingChanges).length > 0 ? '#fff' : '#64748b',
                    border: 'none',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    cursor: Object.keys(pendingChanges).length > 0 ? 'pointer' : 'not-allowed',
                    boxShadow: Object.keys(pendingChanges).length > 0 ? '0 2px 10px rgba(79, 70, 229, 0.4)' : 'none',
                    padding: '6px 14px',
                  }}
                >
                  <Save size={14} />
                  {submittingRoster
                    ? 'Submitting Attendance...'
                    : `Submit Attendance ${Object.keys(pendingChanges).length > 0 ? `(${Object.keys(pendingChanges).length} pending)` : ''}`}
                </button>
              </div>
            ) : null}
          </div>

          {/* Search Row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>
              Showing roster for <b style={{ color: 'var(--ink)' }}>{rosterDate}</b> ({(rosterData?.records || []).length} student{(rosterData?.records || []).length === 1 ? '' : 's'})
            </div>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%', maxWidth: 320 }}>
              <Search size={15} style={{ position: 'absolute', left: 11, color: 'var(--muted)', pointerEvents: 'none' }} />
              <input
                type="text"
                className="inp"
                placeholder="Search student by name, ID or course..."
                style={{ width: '100%', height: 36, fontSize: 13, paddingLeft: 34, paddingRight: rosterSearch ? 32 : 12 }}
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
              />
              {rosterSearch && (
                <button
                  type="button"
                  onClick={() => setRosterSearch('')}
                  title="Clear search"
                  style={{
                    position: 'absolute',
                    right: 8,
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 2,
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* All Students Table with Marking Options */}
          {loadingRoster ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--muted)' }}>
              Loading student roster for {rosterDate}...
            </div>
          ) : (() => {
            const filteredRosterRecords = (rosterData?.records || []).filter((s) => {
              if (selectedTrainerId && selectedTrainerId !== 'ALL') {
                const matchedStud = students.find((st) => String(st.id) === String(s.student_id));
                const studTrainerId = s.trainer_id || matchedStud?.trainer_id || matchedStud?.trainer;
                if (String(studTrainerId) !== String(selectedTrainerId)) return false;
              }
              const st = (s.status || '').toLowerCase();
              if (rosterFilter === 'present' && !(st === 'present' || st === 'p')) return false;
              if (rosterFilter === 'late' && !(st === 'late' || st === 'l')) return false;
              if (rosterFilter === 'halfday' && !(st === 'halfday' || st === 'hd' || st === 'half_day')) return false;
              if (rosterFilter === 'absent' && !(st === 'absent' || st === 'a')) return false;
              if (rosterFilter === 'unmarked' && st) return false;

              if (rosterSearch.trim()) {
                const q = rosterSearch.toLowerCase();
                const matchName = (s.name || '').toLowerCase().includes(q);
                const matchId = (s.reg_no || '').toLowerCase().includes(q);
                const matchCourse = (s.track || s.course_name || '').toLowerCase().includes(q);
                if (!matchName && !matchId && !matchCourse) return false;
              }
              return true;
            });

            const totalRosterPages = Math.max(1, Math.ceil(filteredRosterRecords.length / ROSTER_PAGE_SIZE));
            const safeRosterPage = Math.min(rosterPage, totalRosterPages);
            const rosterStartIdx = (safeRosterPage - 1) * ROSTER_PAGE_SIZE;
            const paginatedRosterRecords = filteredRosterRecords.slice(rosterStartIdx, rosterStartIdx + ROSTER_PAGE_SIZE);

            return (
              <>
                <div style={{ overflowX: 'auto', border: '1px solid var(--line)', borderRadius: 12 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--line)' }}>
                      <th style={{ padding: '12px 16px', fontSize: 12, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.03em', minWidth: 180, whiteSpace: 'nowrap', verticalAlign: 'middle' }}>STUDENT</th>
                      <th style={{ padding: '12px 16px', fontSize: 12, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.03em', minWidth: 150, whiteSpace: 'nowrap', verticalAlign: 'middle' }}>COURSE / DOMAIN</th>
                      <th style={{ padding: '12px 16px', fontSize: 12, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.03em', width: 150, textAlign: 'center', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>STATUS</th>
                      {isAdmin ? (
                        <>
                          <th style={{ padding: '12px 16px', fontSize: 12, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.03em', width: 165, whiteSpace: 'nowrap', verticalAlign: 'middle' }}>MARKED BY</th>
                          <th style={{ padding: '12px 16px', fontSize: 12, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.03em', minWidth: 180, whiteSpace: 'nowrap', verticalAlign: 'middle' }}>NOTE / TOPIC</th>
                        </>
                      ) : (
                        <>
                          <th style={{ padding: '12px 16px', fontSize: 12, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.03em', width: 300, whiteSpace: 'nowrap', verticalAlign: 'middle' }}>MARKING ACTION</th>
                          <th style={{ padding: '12px 16px', fontSize: 12, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.03em', minWidth: 160, whiteSpace: 'nowrap', verticalAlign: 'middle' }}>NOTE / REMARKS</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRosterRecords.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: 28, textAlign: 'center', color: 'var(--muted)' }}>
                          No students match the current filter or search.
                        </td>
                      </tr>
                    ) : (
                      paginatedRosterRecords.map((s) => {
                        const st = (s.status || '').toLowerCase();
                        const isPresent = st === 'present' || st === 'p';
                        const isLate = st === 'late' || st === 'l';
                        const isHalfDay = st === 'halfday' || st === 'hd' || st === 'half_day';
                        const isAbsent = st === 'absent' || st === 'a';

                        return (
                          <tr key={s.student_id} style={{ borderBottom: '1px solid var(--line)', background: 'var(--surface)' }}>
                            {/* Student Info */}
                            <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#ede9fe', color: '#6d28d9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13.5, flexShrink: 0 }}>
                                  {(s.name || 'S').charAt(0).toUpperCase()}
                                </div>
                                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>{s.name}</div>
                              </div>
                            </td>

                            {/* Course */}
                            <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--muted)', verticalAlign: 'middle' }}>
                              {s.track || s.course_name || 'General'}
                            </td>

                            {/* Current Status Pill */}
                            <td style={{ padding: '12px 16px', textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                {isPresent && (
                                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, minWidth: 98, height: 26, padding: '0 10px', borderRadius: 999, fontSize: 11.5, fontWeight: 700, background: '#dcfce7', border: '1px solid #bbf7d0', color: '#15803d', whiteSpace: 'nowrap' }}>
                                    <CheckCircle2 size={12} /> Present
                                  </span>
                                )}
                                {isLate && (
                                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, minWidth: 98, height: 26, padding: '0 10px', borderRadius: 999, fontSize: 11.5, fontWeight: 700, background: '#fefce8', border: '1px solid #fde047', color: '#a16207', whiteSpace: 'nowrap' }}>
                                    <Clock size={12} /> Late
                                  </span>
                                )}
                                {isHalfDay && (
                                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, minWidth: 98, height: 26, padding: '0 10px', borderRadius: 999, fontSize: 11.5, fontWeight: 700, background: '#fff7ed', border: '1px solid #fed7aa', color: '#c2410c', whiteSpace: 'nowrap' }}>
                                    <Hourglass size={12} /> Half Day
                                  </span>
                                )}
                                {isAbsent && (
                                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, minWidth: 98, height: 26, padding: '0 10px', borderRadius: 999, fontSize: 11.5, fontWeight: 700, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', whiteSpace: 'nowrap' }}>
                                    <XCircle size={12} /> Absent
                                  </span>
                                )}
                                {!isPresent && !isLate && !isHalfDay && !isAbsent && (
                                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, minWidth: 98, height: 26, padding: '0 10px', borderRadius: 999, fontSize: 11.5, fontWeight: 700, background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#475569', whiteSpace: 'nowrap' }}>
                                    <MinusCircle size={12} /> Unmarked
                                  </span>
                                )}
                                {!isAdmin && pendingChanges[s.student_id] && (
                                  <span style={{
                                    fontSize: 10,
                                    background: '#fef3c7',
                                    color: '#b45309',
                                    border: '1px solid #fde047',
                                    padding: '1px 6px',
                                    borderRadius: 4,
                                    fontWeight: 700,
                                  }}>
                                    Unsaved
                                  </span>
                                )}
                              </div>
                            </td>

                            {isAdmin ? (
                              <>
                                <td style={{ padding: '12px 18px', fontSize: 13, color: 'var(--muted)' }}>
                                  {s.marked_by || s.marked_time ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                      {s.marked_by && (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                          <UserCheck size={13} style={{ color: 'var(--muted)' }} /> {s.marked_by}
                                        </span>
                                      )}
                                      {s.marked_time && (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>
                                          <Clock size={11} /> {s.marked_time}
                                        </span>
                                      )}
                                    </div>
                                  ) : '—'}
                                </td>
                                <td style={{ padding: '12px 18px', fontSize: 13, color: s.note ? 'var(--ink)' : 'var(--muted)' }}>
                                  {s.note || '—'}
                                </td>
                              </>
                            ) : (
                              <>
                                {/* Marking Buttons */}
                                <td style={{ padding: '12px 16px', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'nowrap' }}>
                                    <button
                                      type="button"
                                      className={`btn sm ${isPresent ? '' : 'ghost'}`}
                                      style={{
                                        height: 30,
                                        padding: '0 10px',
                                        fontSize: 12,
                                        fontWeight: isPresent ? 700 : 500,
                                        background: isPresent ? '#10b981' : 'transparent',
                                        borderColor: '#10b981',
                                        color: isPresent ? '#fff' : '#10b981',
                                        whiteSpace: 'nowrap',
                                      }}
                                      onClick={() => handleMarkStudentRoster(s.student_id, 'present')}
                                    >
                                      Present
                                    </button>
                                    <button
                                      type="button"
                                      className={`btn sm ${isLate ? 'warn' : 'ghost'}`}
                                      style={{
                                        height: 30,
                                        padding: '0 10px',
                                        fontSize: 12,
                                        fontWeight: isLate ? 700 : 500,
                                        background: isLate ? '#f59e0b' : 'transparent',
                                        borderColor: '#f59e0b',
                                        color: isLate ? '#fff' : '#b45309',
                                        whiteSpace: 'nowrap',
                                      }}
                                      onClick={() => handleMarkStudentRoster(s.student_id, 'late')}
                                    >
                                      Late
                                    </button>
                                    <button
                                      type="button"
                                      className={`btn sm ${isHalfDay ? '' : 'ghost'}`}
                                      style={{
                                        height: 30,
                                        padding: '0 10px',
                                        fontSize: 12,
                                        fontWeight: isHalfDay ? 700 : 500,
                                        background: isHalfDay ? '#ea580c' : 'transparent',
                                        borderColor: '#ea580c',
                                        color: isHalfDay ? '#fff' : '#ea580c',
                                        whiteSpace: 'nowrap',
                                      }}
                                      onClick={() => handleMarkStudentRoster(s.student_id, 'halfday')}
                                    >
                                      Half Day
                                    </button>
                                    <button
                                      type="button"
                                      className={`btn sm ${isAbsent ? 'bad' : 'ghost'}`}
                                      style={{
                                        height: 30,
                                        padding: '0 10px',
                                        fontSize: 12,
                                        fontWeight: isAbsent ? 700 : 500,
                                        background: isAbsent ? '#ef4444' : 'transparent',
                                        borderColor: '#ef4444',
                                        color: isAbsent ? '#fff' : '#dc2626',
                                        whiteSpace: 'nowrap',
                                      }}
                                      onClick={() => handleMarkStudentRoster(s.student_id, 'absent')}
                                    >
                                      Absent
                                    </button>
                                  </div>
                                </td>

                                {/* Note Input */}
                                <td style={{ padding: '12px 18px' }}>
                                  <input
                                    type="text"
                                    placeholder="Optional note..."
                                    style={{
                                      width: '100%',
                                      minWidth: '120px',
                                      padding: '4px 8px',
                                      fontSize: 12,
                                      borderRadius: 6,
                                      border: '1px solid var(--line)',
                                      background: 'var(--surface-2)',
                                      color: 'var(--ink)',
                                    }}
                                    value={rosterNotes[s.student_id] !== undefined ? rosterNotes[s.student_id] : (s.note || '')}
                                    onChange={(e) => handleRosterNoteChange(s.student_id, e.target.value)}
                                  />
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Roster Pagination (10 students per page) */}
              {filteredRosterRecords.length > 0 && (
                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>
                    Showing <b style={{ color: 'var(--ink)' }}>{rosterStartIdx + 1}</b>–
                    <b style={{ color: 'var(--ink)' }}>{Math.min(rosterStartIdx + ROSTER_PAGE_SIZE, filteredRosterRecords.length)}</b> of{' '}
                    <b style={{ color: 'var(--ink)' }}>{filteredRosterRecords.length}</b> students
                  </div>

                  {totalRosterPages > 1 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn sm ghost"
                        disabled={safeRosterPage <= 1}
                        onClick={() => setRosterPage((p) => Math.max(1, p - 1))}
                      >
                        Prev
                      </button>
                      {Array.from({ length: totalRosterPages }, (_, idx) => idx + 1).map((pg) => (
                        <button
                          key={pg}
                          type="button"
                          className={`btn sm ${pg === safeRosterPage ? '' : 'ghost'}`}
                          onClick={() => setRosterPage(pg)}
                          style={{ minWidth: 34 }}
                        >
                          {pg}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="btn sm ghost"
                        disabled={safeRosterPage >= totalRosterPages}
                        onClick={() => setRosterPage((p) => Math.min(totalRosterPages, p + 1))}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Sticky Action Bar when Unsaved Changes Exist (Trainers Only) */}
              {!isAdmin && Object.keys(pendingChanges).length > 0 && (
                <div style={{
                  marginTop: 14,
                  padding: '12px 18px',
                  background: '#eef2ff',
                  border: '1px solid #c7d2fe',
                  borderRadius: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Save size={18} style={{ color: '#4f46e5' }} />
                    <div>
                      <b style={{ color: '#3730a3', fontSize: 14 }}>
                        {Object.keys(pendingChanges).length} student attendance change(s) staged for {rosterDate}
                      </b>
                      <div style={{ fontSize: 12, color: '#4338ca' }}>
                        Click "Submit Attendance" to make a single API update for all marked students.
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      className="btn ghost sm"
                      disabled={submittingRoster}
                      onClick={() => {
                        if (window.confirm('Discard all unsaved changes for this date?')) {
                          setPendingChanges({});
                          loadRoster(rosterDate);
                        }
                      }}
                    >
                      Discard
                    </button>
                    <button
                      type="button"
                      className="btn sm"
                      style={{
                        background: '#4f46e5',
                        color: '#fff',
                        fontWeight: 700,
                        border: 'none',
                        padding: '7px 16px',
                        boxShadow: '0 2px 8px rgba(79, 70, 229, 0.4)',
                      }}
                      disabled={submittingRoster}
                      onClick={handleSubmitRoster}
                    >
                      {submittingRoster ? 'Submitting...' : `Submit Attendance (${Object.keys(pendingChanges).length})`}
                    </button>
                  </div>
                </div>
              )}
            </>
            );
          })()}
        </div>

        {/* 4 HIGH LEVEL KPI STATUS CARDS - CLEAN PROFESSIONAL */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          {/* PRESENT */}
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: 16,
              padding: '18px 20px',
              border: '1px solid var(--line)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Present
              </span>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#16a34a' }}>
                <CheckCircle2 size={18} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 10 }}>
              <b style={{ fontSize: 32, color: 'var(--ink)', fontFamily: 'var(--f-display)' }}>
                {report.present_count || 0}
              </b>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#16a34a' }}>
                ({report.total_sessions > 0 ? Math.round(((report.present_count || 0) / report.total_sessions) * 100) : 0}%)
              </span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Full attendance & participation</p>
          </div>

          {/* LATE */}
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: 16,
              padding: '18px 20px',
              border: '1px solid var(--line)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Late
              </span>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#fefce8', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ca8a04' }}>
                <Clock size={18} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 10 }}>
              <b style={{ fontSize: 32, color: 'var(--ink)', fontFamily: 'var(--f-display)' }}>
                {report.late_count || 0}
              </b>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#ca8a04' }}>
                ({report.total_sessions > 0 ? Math.round(((report.late_count || 0) / report.total_sessions) * 100) : 0}%)
              </span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Joined after scheduled time</p>
          </div>

          {/* HALF DAY */}
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: 16,
              padding: '18px 20px',
              border: '1px solid var(--line)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Half Day
              </span>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ea580c' }}>
                <Hourglass size={18} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 10 }}>
              <b style={{ fontSize: 32, color: 'var(--ink)', fontFamily: 'var(--f-display)' }}>
                {report.halfday_count || 0}
              </b>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#ea580c' }}>
                ({report.total_sessions > 0 ? Math.round(((report.halfday_count || 0) / report.total_sessions) * 100) : 0}%)
              </span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Attended half-session only</p>
          </div>

          {/* LEAVE / ABSENT */}
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: 16,
              padding: '18px 20px',
              border: '1px solid var(--line)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Leave / Absent
              </span>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626' }}>
                <XCircle size={18} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 10 }}>
              <b style={{ fontSize: 32, color: 'var(--ink)', fontFamily: 'var(--f-display)' }}>
                {report.leave_count || 0}
              </b>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#dc2626' }}>
                ({report.total_sessions > 0 ? Math.round(((report.leave_count || 0) / report.total_sessions) * 100) : 0}%)
              </span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Approved leaves and absences</p>
          </div>
        </div>

        {/* CENTERPIECE: 4-COLOR ROUND GRAPH WITH INTERACTIVE PERCENTAGE & SOLID GREEN */}
        <AttendanceDonutChart
          breakdown={report.breakdown || []}
          totalSessions={report.total_sessions || 6}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          weekDays={report.week_days || []}
          studentName={activeStudent ? (activeStudent.name || activeStudent.full_name) : ''}
        />

        {/* DAY & STUDENT NAME SEARCHABLE ATTENDANCE RECORDS */}
        <div
          style={{
            marginTop: 24,
            background: 'var(--surface)',
            borderRadius: 16,
            border: '1px solid var(--line)',
            boxShadow: 'var(--shadow)',
            padding: 20,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ink)' }}>
                Search Attendance Records
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>
                Filter attendance logs by day and student name ({Math.min(filteredRecords.length, 10)} of {filteredRecords.length} record{filteredRecords.length === 1 ? '' : 's'} shown)
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={14} style={{ color: 'var(--muted)' }} />
                <input
                  type="date"
                  className="inp"
                  value={recordDateFilter}
                  onChange={(e) => setRecordDateFilter(e.target.value)}
                  style={{ width: 'auto', height: 36, fontSize: 13, padding: '4px 10px' }}
                  title="Filter by specific day"
                />
                {recordDateFilter && (
                  <button
                    type="button"
                    className="btn sm ghost"
                    onClick={() => setRecordDateFilter('')}
                    style={{ height: 34, fontSize: 12 }}
                  >
                    All Days
                  </button>
                )}
              </div>

              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%', maxWidth: 280, minWidth: 200 }}>
                <Search size={15} style={{ position: 'absolute', left: 10, color: 'var(--muted)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  className="inp"
                  placeholder="Search by student name, day (YYYY-MM-DD) or course..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ width: '100%', height: 36, fontSize: 13, paddingLeft: 32, paddingRight: searchQuery ? 30 : 10 }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    title="Clear search"
                    style={{
                      position: 'absolute',
                      right: 8,
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 2,
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {[
              { key: 'ALL', label: 'All' },
              { key: 'present', label: 'Present' },
              { key: 'late', label: 'Late' },
              { key: 'halfday', label: 'Half Day' },
              { key: 'leave', label: 'Leave / Absent' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`btn sm ${statusFilter === tab.key ? '' : 'ghost'}`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ overflowX: 'auto', border: '1px solid var(--line)', borderRadius: 12 }}>
            <table style={{ width: '100%', minWidth: 760, tableLayout: 'fixed', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--line)', color: 'var(--muted)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 12, width: '13%', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>DATE</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 12, width: '20%', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>STUDENT</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 12, width: '21%', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>COURSE / DOMAIN</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 12, width: '14%', textAlign: 'center', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>STATUS</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 12, width: '17%', textAlign: 'center', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>NOTE</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 12, width: '15%', textAlign: 'left', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>MARKED BY</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: 28, textAlign: 'center', color: 'var(--muted)' }}>
                      No attendance records match this day or student search.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.slice(0, 10).map((rec) => {
                    const badge = getStatusBadge(rec.status);
                    return (
                      <tr key={rec.id} style={{ borderBottom: '1px solid var(--line)' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
                          {rec.date}
                        </td>
                        <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--ink)', verticalAlign: 'middle' }}>
                          {rec.student_name}
                        </td>
                        <td style={{ padding: '12px 16px', color: 'var(--muted)', verticalAlign: 'middle' }}>
                          {rec.domain_name}
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              minWidth: 86,
                              height: 24,
                              padding: '0 10px',
                              borderRadius: 999,
                              fontSize: 11,
                              fontWeight: 700,
                              color: badge.color,
                              background: badge.bg,
                              border: `1px solid ${badge.border}`,
                            }}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', color: 'var(--muted)', verticalAlign: 'middle', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {rec.note || '—'}
                        </td>
                        <td style={{ padding: '12px 16px', color: 'var(--muted)', verticalAlign: 'middle', textAlign: 'left', whiteSpace: 'nowrap' }}>
                          <div>{rec.marked_by || 'Trainer'}</div>
                          {rec.marked_time && (
                            <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, marginTop: 2 }}>
                              {rec.marked_time}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
