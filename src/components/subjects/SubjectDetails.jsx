/**
 * SubjectDetails Component
 * Detailed view of a subject with notes timeline
 */

import { useMemo } from 'react';
import { 
  FiArrowLeft, FiBook, FiTarget, FiList, FiPieChart, 
  FiCheck, FiX, FiPause, FiEdit3, FiCalendar, FiClipboard 
} from 'react-icons/fi';
import ProgressBar from '../common/ProgressBar';
import Button from '../common/Button';
import { formatDate, getRelativeTime, groupByDate } from '../../utils/dateUtils';
import { getAttendanceStatus } from '../../utils/attendanceCalculator';

// Helper to normalize record status
function getRecordStatus(record) {
  if (record.status) return record.status;
  return record.is_present ? 'present' : 'absent';
}

function SubjectDetails({
  subject,
  records = [],
  onBack
}) {
  const {
    name,
    semester,
    required_percentage = 85,
    class_types = []
  } = subject || {};

  // Calculate stats (excluding cancelled)
  const stats = useMemo(() => {
    const effectiveRecords = records.filter(r => getRecordStatus(r) !== 'cancelled');
    const attended = effectiveRecords.filter(r => getRecordStatus(r) === 'present').length;
    const total = effectiveRecords.length;
    const percentage = total > 0 ? (attended / total) * 100 : 0;
    return { attended, total, percentage };
  }, [records]);

  // Group records by date for timeline
  const groupedRecords = useMemo(() => {
    return groupByDate(records, 'date', 'day');
  }, [records]);

  // Get records with notes
  const recordsWithNotes = useMemo(() => {
    return records.filter(r => r.notes && r.notes.trim());
  }, [records]);

  const status = getAttendanceStatus(stats.percentage, required_percentage);

  return (
    <div className="subject-details">
      {/* Header */}
      <div className="subject-page__header">
        <div className="subject-page__header-main">
          <Button 
            variant="ghost" 
            onClick={onBack}
            className="subject-page__back"
          >
            <FiArrowLeft /> Back to Dashboard
          </Button>
          <h1>{name}</h1>
          <div className="subject-page__meta">
            <span><FiBook /> Semester {semester}</span>
            <span><FiTarget /> Required: {required_percentage}%</span>
            <span><FiList /> {class_types.join(', ')}</span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="dashboard__stats" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className={`stat-card__icon stat-card__icon--${status === 'good' ? 'success' : status === 'warning' ? 'warning' : 'danger'}`}>
            <FiPieChart />
          </div>
          <div className="stat-card__value">{stats.percentage.toFixed(1)}%</div>
          <div className="stat-card__label">Current Attendance</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--success"><FiCheck /></div>
          <div className="stat-card__value">{stats.attended}</div>
          <div className="stat-card__label">Classes Attended</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--danger"><FiX /></div>
          <div className="stat-card__value">{stats.total - stats.attended}</div>
          <div className="stat-card__label">Classes Missed</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--primary"><FiEdit3 /></div>
          <div className="stat-card__value">{recordsWithNotes.length}</div>
          <div className="stat-card__label">Notes Added</div>
        </div>
      </div>

      {/* Progress towards requirement */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span>Progress to {required_percentage}%</span>
          <span style={{ 
            color: status === 'good' ? 'var(--color-success)' : 'var(--color-warning)'
          }}>
            {stats.percentage.toFixed(1)}% / {required_percentage}%
          </span>
        </div>
        <ProgressBar
          value={stats.percentage}
          max={required_percentage}
          size="lg"
          variant={status === 'good' ? 'success' : status === 'warning' ? 'warning' : 'danger'}
        />
      </div>

      {/* Notes Timeline */}
      {recordsWithNotes.length > 0 && (
        <div className="dashboard__timeline">
          <h3><FiEdit3 /> Notes Timeline</h3>
          <div className="timeline">
            {recordsWithNotes.map(record => (
              <div 
                key={record.id} 
                className={`timeline__item timeline__item--${getRecordStatus(record)}`}
              >
                <div className="timeline__date">
                  {formatDate(record.date, 'long')} • {getRelativeTime(record.date)}
                </div>
                <div className="timeline__content">
                  <div className="subject">{record.class_type}</div>
                  <div className="type">
                    {getRecordStatus(record) === 'present' && <><FiCheck /> Present</>}
                    {getRecordStatus(record) === 'absent' && <><FiX /> Absent</>}
                    {getRecordStatus(record) === 'cancelled' && <><FiPause /> Cancelled</>}
                  </div>
                  <div className="notes">{record.notes}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Records by Date */}
      <div className="dashboard__timeline" style={{ marginTop: '2rem' }}>
        <h3><FiCalendar /> Attendance History</h3>
        {Object.keys(groupedRecords).length > 0 ? (
          <div className="timeline">
            {Object.entries(groupedRecords).slice(0, 20).map(([date, dayRecords]) => (
              <div key={date} className="timeline__item">
                <div className="timeline__date">
                  {formatDate(date, 'long')}
                </div>
                <div className="timeline__content">
                  {dayRecords.map(record => (
                    <div 
                      key={record.id}
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        padding: '0.25rem 0',
                        borderBottom: '1px solid var(--border-color-light)'
                      }}
                    >
                      <span>{record.class_type}</span>
                      <span style={{ 
                        color: getRecordStatus(record) === 'present' 
                          ? 'var(--color-success)' 
                          : getRecordStatus(record) === 'cancelled'
                          ? 'var(--color-warning)'
                          : 'var(--color-danger)'
                      }}>
                        {getRecordStatus(record) === 'present' && <><FiCheck /> Present</>}
                        {getRecordStatus(record) === 'absent' && <><FiX /> Absent</>}
                        {getRecordStatus(record) === 'cancelled' && <><FiPause /> Cancelled</>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state__icon"><FiClipboard /></div>
            <div className="empty-state__title">No Records Yet</div>
            <div className="empty-state__description">
              Start marking attendance to see history here.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SubjectDetails;
