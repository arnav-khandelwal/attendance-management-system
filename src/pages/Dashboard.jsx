/**
 * Dashboard Page
 * Main dashboard showing all subjects and overall stats
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useTheme from '../hooks/useTheme';
import { useAttendance, useRecentAttendance } from '../hooks/useAttendance';
import SubjectCard from '../components/subjects/SubjectCard';
import SubjectForm from '../components/subjects/SubjectForm';
import Modal, { ConfirmModal } from '../components/common/Modal';
import Button from '../components/common/Button';
import ProgressBar from '../components/common/ProgressBar';
import { formatDate, getRelativeTime, getSemesterOptions } from '../utils/dateUtils';
import { getAttendanceStatus, getLowAttendanceSubjects } from '../utils/attendanceCalculator';

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, themes, setTheme } = useTheme();
  
  const {
    subjects,
    stats,
    loading,
    error,
    selectedSemester,
    setSelectedSemester,
    addSubject,
    editSubject,
    removeSubject,
    refresh
  } = useAttendance();
  
  const { records: recentRecords } = useRecentAttendance(10);
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [deletingSubject, setDeletingSubject] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  
  // Offline indicator
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Get low attendance warnings
  const lowAttendanceSubjects = getLowAttendanceSubjects(subjects);

  const handleSubjectClick = (id) => {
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
          <div className="logo-icon">📚</div>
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
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>
      
      <div className="app-layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <nav className="sidebar__nav">
            <a href="#" className="sidebar__link active">
              <span className="icon">📊</span>
              Dashboard
            </a>
          </nav>
          
          {/* Semester Filter */}
          <div className="sidebar__semester-filter">
            <label>Filter by Semester</label>
            <select
              value={selectedSemester || ''}
              onChange={(e) => setSelectedSemester(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">All Semesters</option>
              {semesterOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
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
                <span className="alert__icon">⚠️</span>
                <div className="alert__content">
                  <strong>Error</strong>
                  <p>{error}</p>
                </div>
              </div>
            )}
            
            {/* Overall Stats */}
            <div className="dashboard__stats">
              <div className="stat-card">
                <div className="stat-card__icon stat-card__icon--primary">📚</div>
                <div className="stat-card__value">{subjects.length}</div>
                <div className="stat-card__label">Total Subjects</div>
              </div>
              
              <div className="stat-card">
                <div className={`stat-card__icon stat-card__icon--${
                  getAttendanceStatus(overallPercentage, 85) === 'good' ? 'success' : 
                  getAttendanceStatus(overallPercentage, 85) === 'warning' ? 'warning' : 'danger'
                }`}>
                  📊
                </div>
                <div className="stat-card__value">{overallPercentage.toFixed(1)}%</div>
                <div className="stat-card__label">Overall Attendance</div>
                <div className="stat-card__detail">{overallAttended} / {overallTotal} classes</div>
              </div>
              
              <div className="stat-card">
                <div className="stat-card__icon stat-card__icon--success">✓</div>
                <div className="stat-card__value">{overallAttended}</div>
                <div className="stat-card__label">Classes Attended</div>
              </div>
              
              <div className="stat-card">
                <div className="stat-card__icon stat-card__icon--danger">
                  {lowAttendanceSubjects.length > 0 ? '⚠️' : '✓'}
                </div>
                <div className="stat-card__value">{lowAttendanceSubjects.length}</div>
                <div className="stat-card__label">Low Attendance</div>
              </div>
            </div>
            
            {/* Low Attendance Warnings */}
            {lowAttendanceSubjects.length > 0 && (
              <div className="dashboard__warnings">
                <h3>⚠️ Attention Required</h3>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2>Your Subjects</h2>
                <Button variant="primary" onClick={() => setShowAddModal(true)}>
                  + Add Subject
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
                  <div className="empty-state__icon">📚</div>
                  <div className="empty-state__title">No Subjects Yet</div>
                  <div className="empty-state__description">
                    Add your first subject to start tracking attendance.
                  </div>
                  <Button variant="primary" onClick={() => setShowAddModal(true)}>
                    + Add Your First Subject
                  </Button>
                </div>
              )}
            </div>
            
            {/* Recent Activity Timeline */}
            {recentRecords.length > 0 && (
              <div className="dashboard__timeline">
                <h3>📅 Recent Activity</h3>
                <div className="timeline">
                  {recentRecords.map(record => (
                    <div 
                      key={record.id} 
                      className={`timeline__item timeline__item--${record.is_present ? 'present' : 'absent'}`}
                    >
                      <div className="timeline__date">
                        {formatDate(record.date, 'short')} • {getRelativeTime(record.date)}
                      </div>
                      <div className="timeline__content">
                        <div className="subject">{record.subjects?.name || 'Unknown Subject'}</div>
                        <div className="type">
                          {record.class_type} • {record.is_present ? '✓ Present' : '✕ Absent'}
                        </div>
                        {record.notes && (
                          <div className="notes">{record.notes}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
      
      {/* Offline Indicator */}
      {isOffline && (
        <div className="offline-indicator">
          📴 You're offline. Changes will sync when connected.
        </div>
      )}
      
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
