/**
 * Dashboard Page
 * Main dashboard showing all subjects and overall stats
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiBook, FiPieChart, FiCheck, FiAlertTriangle, 
  FiPlus, FiLogOut, FiTrendingUp, FiMenu, FiX
} from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import useTheme from '../hooks/useTheme';
import { useAttendance } from '../hooks/useAttendance';
import SubjectCard from '../components/subjects/SubjectCard';
import SubjectForm from '../components/subjects/SubjectForm';
import Modal, { ConfirmModal } from '../components/common/Modal';
import Button from '../components/common/Button';
import { getSemesterOptions } from '../utils/dateUtils';
import { getAttendanceStatus, getLowAttendanceSubjects } from '../utils/attendanceCalculator';
import { getCookie, setCookie } from '../utils/cookieUtils';

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, themes, setTheme } = useTheme();
  
  const {
    subjects,
    loading,
    error,
    selectedSemester,
    setSelectedSemester,
    addSubject,
    editSubject,
    removeSubject
  } = useAttendance();
  
  // Sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Default semester state from cookie
  const [defaultSemester, setDefaultSemester] = useState(() => {
    return getCookie('default_semester') || 'all';
  });

  const handleDefaultSemesterChange = (e) => {
    const value = e.target.value;
    setDefaultSemester(value);
    setCookie('default_semester', value);
    setSelectedSemester(value === 'all' ? null : Number(value));
  };
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [deletingSubject, setDeletingSubject] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Get low attendance warnings
  const lowAttendanceSubjects = getLowAttendanceSubjects(subjects);

  const handleSubjectClick = (id) => {
    setIsSidebarOpen(false);
    navigate(`/subject/${id}`);
  };

  const handleAddSubject = async (data) => {
    setFormLoading(true);
    try {
      await addSubject(data);
      setShowAddModal(false);
    } catch (err) {
      console.error('Failed to add subject:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditSubject = async (data) => {
    setFormLoading(true);
    try {
      await editSubject(editingSubject.id, data);
      setEditingSubject(null);
    } catch (err) {
      console.error('Failed to edit subject:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteSubject = async () => {
    setFormLoading(true);
    try {
      await removeSubject(deletingSubject.id);
      setDeletingSubject(null);
    } catch (err) {
      console.error('Failed to delete subject:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/auth');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const semesterOptions = getSemesterOptions();

  // Calculate overall stats
  const overallAttended = subjects.reduce((sum, s) => sum + (s.attended || 0), 0);
  const overallTotal = subjects.reduce((sum, s) => sum + (s.total || 0), 0);
  const overallPercentage = overallTotal > 0 ? (overallAttended / overallTotal) * 100 : 0;

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header__logo">
          <button 
            type="button" 
            className="header__menu-btn" 
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open menu"
          >
            <FiMenu />
          </button>
          <div className="logo-icon"><img src="/image.png" alt="Logo" /></div>
          <h1>Attendance Tracker</h1>
        </div>
        
        <div className="header__actions">
          {/* Theme Selector */}
          <div className="header__theme-selector">
            <select 
              value={theme} 
              onChange={(e) => setTheme(e.target.value)}
              aria-label="Select theme"
            >
              {themes.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          
          {/* User Menu */}
          <div className="header__user">
            <div className="avatar">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="username">{user?.username}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <FiLogOut />
            </Button>
          </div>
        </div>
      </header>
      
      <div className="app-layout">
        {/* Sidebar Backdrop for Mobile */}
        {isSidebarOpen && (
          <div 
            className="sidebar-backdrop" 
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <aside className={`sidebar ${isSidebarOpen ? 'sidebar--open' : ''}`}>
          {/* Mobile Header */}
          <div className="sidebar__mobile-header">
            <div className="sidebar__logo">
              <div className="logo-icon"><img src="/image.png" alt="Logo" /></div>
              <span>Attendance Tracker</span>
            </div>
            <button 
              type="button" 
              className="sidebar__close-btn" 
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Close menu"
            >
              <FiX />
            </button>
          </div>

          {/* Semester Filter & Preferences */}
          <div className="sidebar__section">
            <div className="sidebar__semester-filter">
              <label htmlFor="semester-filter-select">Filter by Semester</label>
              <select
                id="semester-filter-select"
                value={selectedSemester || ''}
                onChange={(e) => setSelectedSemester(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">All Semesters</option>
                {semesterOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            
            <div className="sidebar__default-dashboard">
              <label htmlFor="default-dashboard-select">Default Dashboard</label>
              <select
                id="default-dashboard-select"
                value={defaultSemester}
                onChange={handleDefaultSemesterChange}
              >
                <option value="all">All Semesters</option>
                {semesterOptions.map(opt => (
                  <option key={opt.value} value={opt.value.toString()}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          <nav className="sidebar__nav">
            <a href="#" className="sidebar__link active">
              <span className="icon"><FiTrendingUp /></span>
              Dashboard
            </a>
          </nav>
          
          {/* Subjects List */}
          {subjects.length > 0 && (
            <div className="sidebar__subjects">
              <h4 className="sidebar__section-title">Subjects</h4>
              <div className="sidebar__subject-list">
                {subjects.map(subject => (
                  <button
                    key={subject.id}
                    type="button"
                    className="sidebar__link sidebar__link--subject"
                    onClick={() => handleSubjectClick(subject.id)}
                  >
                    <span className="icon"><FiBook /></span>
                    <span className="sidebar__subject-name">{subject.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
        
        {/* Main Content */}
        <main className="main-content">
          <div className="dashboard">
            {/* Header */}
            <div className="dashboard__header">
              <h1>Dashboard</h1>
              <p>Welcome back! Here's your attendance overview.</p>
            </div>
            
            {/* Error Display */}
            {error && (
              <div className="alert alert--danger" style={{ marginBottom: '1.5rem' }}>
                <span className="alert__icon"><FiAlertTriangle /></span>
                <div className="alert__content">
                  <strong>Error</strong>
                  <p>{error}</p>
                </div>
              </div>
            )}
            
            {/* Overall Stats */}
            <div className="dashboard__stats">
              <div className="stat-card">
                <div className="stat-card__icon stat-card__icon--primary"><FiBook /></div>
                <div className="stat-card__value">{subjects.length}</div>
                <div className="stat-card__label">Total Subjects</div>
              </div>
              
              <div className="stat-card">
                <div className={`stat-card__icon stat-card__icon--${
                  getAttendanceStatus(overallPercentage, 85) === 'good' ? 'success' : 
                  getAttendanceStatus(overallPercentage, 85) === 'warning' ? 'warning' : 'danger'
                }`}>
                  <FiPieChart />
                </div>
                <div className="stat-card__value">{overallPercentage.toFixed(1)}%</div>
                <div className="stat-card__label">Overall Attendance</div>
                <div className="stat-card__detail">{overallAttended} / {overallTotal} classes</div>
              </div>
              
              <div className="stat-card">
                <div className="stat-card__icon stat-card__icon--success"><FiCheck /></div>
                <div className="stat-card__value">{overallAttended}</div>
                <div className="stat-card__label">Classes Attended</div>
              </div>
              
              <div className="stat-card">
                <div className="stat-card__icon stat-card__icon--danger">
                  {lowAttendanceSubjects.length > 0 ? <FiAlertTriangle /> : <FiCheck />}
                </div>
                <div className="stat-card__value">{lowAttendanceSubjects.length}</div>
                <div className="stat-card__label">Low Attendance</div>
              </div>
            </div>
            
            {/* Low Attendance Warnings */}
            {lowAttendanceSubjects.length > 0 && (
              <div className="dashboard__warnings">
                <h3><FiAlertTriangle /> Attention Required</h3>
                <p style={{ marginBottom: '1rem' }}>
                  The following subjects are below their required attendance:
                </p>
                {lowAttendanceSubjects.map(subject => (
                  <div 
                    key={subject.id}
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.75rem',
                      background: 'var(--bg-card)',
                      borderRadius: '8px',
                      marginBottom: '0.5rem'
                    }}
                  >
                    <div>
                      <strong>{subject.name}</strong>
                      <span style={{ marginLeft: '0.5rem', color: 'var(--text-muted)' }}>
                        Semester {subject.semester}
                      </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ 
                        color: 'var(--color-danger)',
                        fontWeight: 600
                      }}>
                        {subject.percentage.toFixed(1)}%
                      </span>
                      <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                        / {subject.required_percentage || 85}% required
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Subjects Grid */}
            <div className="dashboard__subjects">
              <div className="dashboard__subjects-header">
                <h2>Your Subjects</h2>
                <Button variant="primary" onClick={() => setShowAddModal(true)}>
                  <FiPlus /> Add Subject
                </Button>
              </div>
              
              {loading ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                  <p>Loading subjects...</p>
                </div>
              ) : subjects.length > 0 ? (
                <div className="dashboard__subjects-grid">
                  {subjects.map(subject => (
                    <SubjectCard
                      key={subject.id}
                      subject={subject}
                      onClick={handleSubjectClick}
                      onEdit={setEditingSubject}
                      onDelete={setDeletingSubject}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state__icon"><FiBook /></div>
                  <div className="empty-state__title">No Subjects Yet</div>
                  <div className="empty-state__description">
                    Add your first subject to start tracking attendance.
                  </div>
                  <Button variant="primary" onClick={() => setShowAddModal(true)}>
                    <FiPlus /> Add Your First Subject
                  </Button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      
      {/* Add Subject Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Subject"
        description="Create a new subject to track attendance."
      >
        <SubjectForm
          onSubmit={handleAddSubject}
          onCancel={() => setShowAddModal(false)}
          loading={formLoading}
        />
      </Modal>
      
      {/* Edit Subject Modal */}
      <Modal
        isOpen={!!editingSubject}
        onClose={() => setEditingSubject(null)}
        title="Edit Subject"
      >
        {editingSubject && (
          <SubjectForm
            initialData={editingSubject}
            onSubmit={handleEditSubject}
            onCancel={() => setEditingSubject(null)}
            loading={formLoading}
          />
        )}
      </Modal>
      
      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!deletingSubject}
        onClose={() => setDeletingSubject(null)}
        onConfirm={handleDeleteSubject}
        title="Delete Subject"
        message={`Are you sure you want to delete "${deletingSubject?.name}"? This will also delete all attendance records for this subject. This action cannot be undone.`}
        confirmText="Delete Subject"
        loading={formLoading}
      />
    </div>
  );
}

export default Dashboard;
