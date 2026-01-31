/**
 * SubjectPage
 * Detailed view of a single subject with attendance management
 */

import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FiBook, FiTarget, FiList, FiPieChart, FiPlusCircle, 
  FiArrowLeft, FiDownload, FiLogOut, FiAlertTriangle, FiHelpCircle
} from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import useTheme from '../hooks/useTheme';
import useAttendance from '../hooks/useAttendance';
import AttendanceForm from '../components/attendance/AttendanceForm';
import AttendanceList from '../components/attendance/AttendanceList';
import AttendanceStats from '../components/attendance/AttendanceStats';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import { getSubjectById } from '../services/attendanceService';
import { calculateByClassType, calculateStreaks } from '../utils/attendanceCalculator';

function SubjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, themes, setTheme } = useTheme();
  
  const {
    attendance,
    stats,
    loading,
    error,
    addAttendance,
    editAttendance,
    removeAttendance,
    exportAttendance,
    refresh
  } = useAttendance(id);
  
  const [subject, setSubject] = useState(null);
  const [subjectLoading, setSubjectLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, list, add
  const [showAddModal, setShowAddModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  // Fetch subject details
  useEffect(() => {
    const fetchSubject = async () => {
      try {
        setSubjectLoading(true);
        const data = await getSubjectById(id);
        setSubject(data);
      } catch (err) {
        console.error('Failed to fetch subject:', err);
      } finally {
        setSubjectLoading(false);
      }
    };
    
    if (id) {
      fetchSubject();
    }
  }, [id]);

  // Helper to get record status
  const getRecordStatus = (record) => {
    if (record.status) return record.status;
    return record.is_present ? 'present' : 'absent';
  };

  // Calculate additional stats
  const extendedStats = useMemo(() => {
    if (!attendance || attendance.length === 0) {
      return {
        attended: 0,
        total: 0,
        percentage: 0,
        byClassType: {},
        streaks: { currentStreak: 0, maxStreak: 0 }
      };
    }
    
    // Filter out cancelled classes for calculations
    const effectiveRecords = attendance.filter(r => getRecordStatus(r) !== 'cancelled');
    const attended = effectiveRecords.filter(r => getRecordStatus(r) === 'present').length;
    const total = effectiveRecords.length;
    const percentage = total > 0 ? (attended / total) * 100 : 0;
    
    return {
      attended,
      total,
      percentage,
      byClassType: calculateByClassType(attendance),
      streaks: calculateStreaks(attendance)
    };
  }, [attendance]);

  const handleAddAttendance = async (data) => {
    setFormLoading(true);
    try {
      await addAttendance(data);
      setShowAddModal(false);
      setActiveTab('list');
    } catch (err) {
      console.error('Failed to add attendance:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditAttendance = async (recordId, data) => {
    setFormLoading(true);
    try {
      await editAttendance(recordId, data);
    } catch (err) {
      console.error('Failed to edit attendance:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteAttendance = async (recordId) => {
    setFormLoading(true);
    try {
      await removeAttendance(recordId);
    } catch (err) {
      console.error('Failed to delete attendance:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const filename = `${subject?.name?.replace(/\s+/g, '_') || 'attendance'}_export.csv`;
      await exportAttendance(filename);
    } catch (err) {
      console.error('Failed to export:', err);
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

  if (subjectLoading) {
    return (
      <div className="app">
        <div className="loading-container" style={{ minHeight: '100vh' }}>
          <div className="spinner"></div>
          <p>Loading subject...</p>
        </div>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="app">
        <div className="empty-state" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div className="empty-state__icon"><FiHelpCircle /></div>
          <div className="empty-state__title">Subject Not Found</div>
          <div className="empty-state__description">
            The subject you're looking for doesn't exist or has been deleted.
          </div>
          <Button variant="primary" onClick={() => navigate('/')}>
            <FiArrowLeft /> Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <FiPieChart /> },
    { id: 'list', label: 'Records', icon: <FiList /> },
    { id: 'add', label: 'Mark Attendance', icon: <FiPlusCircle /> }
  ];

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header__logo">
          <div className="logo-icon"><img src="/image.png" alt="Logo" /></div>
          <h1>Attendance Tracker</h1>
        </div>
        
        <div className="header__actions">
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
      
      <main className="main-content main-content--full">
        <div className="subject-page">
          {/* Header */}
          <div className="subject-page__header">
            <div className="subject-page__header-main">
              <Button 
                variant="ghost" 
                onClick={() => navigate('/')}
                className="subject-page__back"
              >
                <FiArrowLeft /> Back to Dashboard
              </Button>
              <h1>{subject.name}</h1>
              <div className="subject-page__meta">
                <span><FiBook /> Semester {subject.semester}</span>
                <span><FiTarget /> Required: {subject.required_percentage || 85}%</span>
                <span><FiList /> {subject.class_types?.join(', ') || 'Lecture'}</span>
              </div>
            </div>
            
            <div className="subject-page__actions">
              <Button variant="outline" onClick={handleExport}>
                <FiDownload /> Export CSV
              </Button>
              <Button variant="primary" onClick={() => setShowAddModal(true)}>
                <FiPlusCircle /> Mark Attendance
              </Button>
            </div>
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
          
          {/* Tabs */}
          <div className="subject-page__tabs">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`subject-page__tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
          
          {/* Content */}
          <div className="subject-page__content">
            {/* Main Area */}
            <div>
              {activeTab === 'overview' && (
                <AttendanceStats
                  attended={extendedStats.attended}
                  total={extendedStats.total}
                  requiredPercentage={subject.required_percentage || 85}
                  byClassType={extendedStats.byClassType}
                  streaks={extendedStats.streaks}
                  showCalculator={true}
                />
              )}
              
              {activeTab === 'list' && (
                <AttendanceList
                  records={attendance}
                  classTypes={subject.class_types || ['Lecture', 'Tutorial', 'Practical']}
                  subjectId={id}
                  onEdit={handleEditAttendance}
                  onDelete={handleDeleteAttendance}
                  onExport={handleExport}
                  loading={formLoading}
                />
              )}
              
              {activeTab === 'add' && (
                <div style={{ maxWidth: '500px' }}>
                  <AttendanceForm
                    subjectId={id}
                    classTypes={subject.class_types || ['Lecture', 'Tutorial', 'Practical']}
                    onSubmit={handleAddAttendance}
                    loading={formLoading}
                  />
                </div>
              )}
            </div>
            
            {/* Sidebar Stats (visible on larger screens when not on overview) */}
            {activeTab !== 'overview' && (
              <div className="hidden-mobile">
                <AttendanceStats
                  attended={extendedStats.attended}
                  total={extendedStats.total}
                  requiredPercentage={subject.required_percentage || 85}
                  byClassType={extendedStats.byClassType}
                  streaks={extendedStats.streaks}
                  showCalculator={false}
                />
              </div>
            )}
          </div>
        </div>
      </main>
      
      {/* Add Attendance Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Mark Attendance"
        description={`Add attendance record for ${subject.name}`}
      >
        <AttendanceForm
          subjectId={id}
          classTypes={subject.class_types || ['Lecture', 'Tutorial', 'Practical']}
          onSubmit={handleAddAttendance}
          onCancel={() => setShowAddModal(false)}
          loading={formLoading}
        />
      </Modal>
    </div>
  );
}

export default SubjectPage;
