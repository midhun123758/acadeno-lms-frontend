import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Layout({ children, activeTab = 'dashboard' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const saved = localStorage.getItem('sidebar_open');
    if (saved !== null) return saved === 'true';
    return typeof window !== 'undefined' ? window.innerWidth > 900 : true;
  });

  const toggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      localStorage.setItem('sidebar_open', String(next));
      return next;
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : (user?.username || 'Admin');
  const roleSub = user?.role === 'ADMIN' ? 'Institute office' : (user?.role === 'MENTOR' ? 'Trainer / Mentor' : 'Student');
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className={`frame ${!sidebarOpen ? 'side-collapsed' : ''}`}>
      {sidebarOpen && (
        <div
          className="mobile-side-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className="side">
        <div className="side-header-row" style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <NavLink to="/" className="logo" aria-label="Acadeno LMS home" style={{ width: 96, height: 96, background: 'transparent', boxShadow: 'none', padding: 0, borderRadius: 0 }}>
            <img
              src="/acadeno-logo.png"
              alt="Acadeno LMS"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          </NavLink>
          <button
            type="button"
            className="side-close-btn"
            onClick={toggleSidebar}
            title="Close Sidebar Menu"
            aria-label="Close Sidebar Menu"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>

        <nav
          id="nav"
          aria-label="Main"
          onClick={(e) => {
            if (window.innerWidth <= 900 && e.target.closest('a')) {
              setSidebarOpen(false);
            }
          }}
        >
          {user?.role?.toUpperCase() === 'ADMIN' && (
            <>
              <NavLink to="/admin-dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="8" height="8" rx="2" />
                  <rect x="13" y="3" width="8" height="5" rx="2" />
                  <rect x="13" y="10" width="8" height="11" rx="2" />
                  <rect x="3" y="13" width="8" height="8" rx="2" />
                </svg>
                <span>Dashboard</span>
              </NavLink>

              <NavLink to="/daily-tasks" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
                <span>Day-to-Day Tasks</span>
              </NavLink>

              <NavLink to="/trainers" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="9" cy="8" r="3.5" />
                  <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
                  <circle cx="17.5" cy="9" r="2.5" />
                  <path d="M17 14.2c2.6.2 4.5 2 4.5 5.3" />
                </svg>
                <span>Trainers</span>
              </NavLink>

              <NavLink to="/course-studio" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3l9 5-9 5-9-5 9-5z" />
                  <path d="M3 12.5l9 5 9-5" />
                  <path d="M3 17l9 5 9-5" />
                </svg>
                <span>Course Studio</span>
              </NavLink>

              <NavLink to="/students" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4L2 9l10 5 10-5-10-5z" />
                  <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
                  <path d="M22 9v6" />
                </svg>
                <span>Students</span>
              </NavLink>

              <NavLink to="/syllabus" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16z" />
                  <path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20" />
                  <path d="M9 8h7M9 12h5" />
                </svg>
                <span>Syllabus</span>
              </NavLink>

              <NavLink to="/attendance" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
                  <path d="M8 2.5v4M16 2.5v4M3 10h18" />
                  <path d="M8.5 15.2l2.3 2.3 4.7-4.7" />
                </svg>
                <span>Student Attendance</span>
              </NavLink>

              <NavLink to="/calendar" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
                </svg>
                <span>Calendar</span>
              </NavLink>

              <NavLink to="/leave-requests" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18M10 14l4 4M14 14l-4 4" />
                </svg>
                <span>Leave Requests</span>
              </NavLink>
            </>
          )}

          {(user?.role?.toUpperCase() === 'MENTOR' || user?.role?.toUpperCase() === 'TRAINER') && (
            <>
              <NavLink to="/mentor-dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="8" height="8" rx="2" />
                  <rect x="13" y="3" width="8" height="5" rx="2" />
                  <rect x="13" y="10" width="8" height="11" rx="2" />
                  <rect x="3" y="13" width="8" height="8" rx="2" />
                </svg>
                <span>Dashboard</span>
              </NavLink>

              <NavLink to="/daily-tasks" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
                <span>Day-to-Day Tasks</span>
              </NavLink>

              <NavLink to="/students" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4L2 9l10 5 10-5-10-5z" />
                  <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
                  <path d="M22 9v6" />
                </svg>
                <span>Students</span>
              </NavLink>

              <NavLink to="/syllabus" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16z" />
                  <path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20" />
                  <path d="M9 8h7M9 12h5" />
                </svg>
                <span>Syllabus</span>
              </NavLink>

              <NavLink to="/attendance" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
                  <path d="M8 2.5v4M16 2.5v4M3 10h18" />
                  <path d="M8.5 15.2l2.3 2.3 4.7-4.7" />
                </svg>
                <span>Student Attendance</span>
              </NavLink>

              <NavLink to="/calendar" className={({ isActive }) => (isActive ? 'active' : '')}>
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
                </svg>
                <span>Calendar</span>
              </NavLink>
            </>
          )}

          {(user?.role?.toUpperCase() === 'INTERN' || user?.role?.toUpperCase() === 'STUDENT') && (

            <NavLink to="/student-dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
              <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="3" width="8" height="8" rx="2" />
                <rect x="13" y="3" width="8" height="5" rx="2" />
                <rect x="13" y="10" width="8" height="11" rx="2" />
                <rect x="3" y="13" width="8" height="8" rx="2" />
              </svg>
              <span>My Portal</span>
            </NavLink>
          )}
        </nav>

        <div className="side-foot">
          <button className="logout" onClick={handleLogout}>
            <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
              <path d="M16 8l4 4-4 4M20 12H9" />
            </svg>
            <span>Logout</span>
          </button>
          {user?.is_staff && (
            <a
              href="/admin/"
              target="_blank"
              rel="noreferrer"
              className="linkbtn"
              style={{ display: 'inline-block', marginTop: '4px' }}
            >
              Open Django Admin
            </a>
          )}
        </div>
      </aside>

      <div className="content">
        <header className="top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
            {/* 3-Line Hamburger Button (shown when sidebar is closed) */}
            {!sidebarOpen && (
              <button
                type="button"
                className="sidebar-toggle-btn"
                onClick={toggleSidebar}
                title="Open Sidebar Menu"
                aria-label="Open Sidebar Menu"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <line className="hb-line hb-top" x1="3" y1="6" x2="21" y2="6" />
                  <line className="hb-line hb-mid" x1="3" y1="12" x2="21" y2="12" />
                  <line className="hb-line hb-bot" x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            )}
            <NavLink to="/" className="top-brand">
              <img src="/acadeno-logo.png" alt="Acadeno LMS" className="top-brand-logo" />
              <span>Acadeno LMS</span>
            </NavLink>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <NotificationBell />
            <div className="user">
            <span id="uavw">
              <span className="av top-av" style={{ '--h': 262 }}>
                {initials}
              </span>
            </span>
            <div className="who">
              <b id="uname">{displayName}</b>
              <small id="usub">{roleSub}</small>
            </div>
            <button className="toplogout" onClick={handleLogout} aria-label="Logout">
              <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
                <path d="M16 8l4 4-4 4M20 12H9" />
              </svg>
            </button>
          </div>
          </div>
        </header>

        <main id="view" tabIndex="-1">
          {children}
        </main>
      </div>
    </div>
  );
}
