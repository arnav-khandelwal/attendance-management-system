/**
 * SubjectCard Component
 * Card displaying subject info and attendance summary
 */

import { FiEdit2, FiTrash2, FiAlertTriangle, FiZap } from 'react-icons/fi';
import ProgressBar from '../common/ProgressBar';
import Button from '../common/Button';
import { getAttendanceStatus } from '../../utils/attendanceCalculator';

function SubjectCard({
  subject,
  onClick,
  onEdit,
  onDelete,
  showActions = true
}) {
  const {
    id,
    name,
    semester,
    required_percentage = 85,
    attended = 0,
    total = 0,
    percentage = 0
  } = subject;

  const status = getAttendanceStatus(percentage, required_percentage);
  
  // Determine card modifier class based on status
  const cardClass = `subject-card ${
    status === 'warning' ? 'subject-card--warning' : 
    status === 'danger' ? 'subject-card--danger' : ''
  }`;

  const handleClick = (e) => {
    // Don't navigate if clicking on action buttons
    if (e.target.closest('.subject-card__actions')) return;
    onClick?.(id);
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit?.(subject);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete?.(subject);
  };

  return (
    <div className={cardClass} onClick={handleClick}>
      <div className="subject-card__header">
        <h3 className="subject-card__name">{name}</h3>
        <span className="subject-card__semester">Sem {semester}</span>
      </div>
      
      <div className="subject-card__progress">
        <div className="progress-label">
          <span>Attendance</span>
          <span style={{ 
            color: status === 'good' ? 'var(--color-success)' : 
                   status === 'warning' ? 'var(--color-warning)' : 'var(--color-danger)'
          }}>
            {percentage.toFixed(1)}%
          </span>
        </div>
        <ProgressBar
          value={percentage}
          max={100}
          variant="auto"
        />
      </div>
      
      <div className="subject-card__stats">
        <div className="stat">
          <div className="stat__value">{attended}</div>
          <div className="stat__label">Present</div>
        </div>
        <div className="stat">
          <div className="stat__value">{total - attended}</div>
          <div className="stat__label">Absent</div>
        </div>
        <div className="stat">
          <div className="stat__value">{total}</div>
          <div className="stat__label">Total</div>
        </div>
      </div>
      
      {/* Status Message */}
      {total > 0 && status !== 'good' && (
        <div style={{ 
          marginTop: '1rem', 
          padding: '0.5rem', 
          background: status === 'danger' ? 'rgba(220, 53, 69, 0.1)' : 'rgba(255, 193, 7, 0.1)',
          borderRadius: '6px',
          fontSize: '0.75rem',
          color: status === 'danger' ? 'var(--color-danger)' : '#856404'
        }}>
          {status === 'danger' 
            ? <><FiAlertTriangle /> Below {required_percentage}% requirement!</>
            : <><FiZap /> Close to {required_percentage}% threshold</>
          }
        </div>
      )}
      
      {showActions && (
        <div className="subject-card__actions">
          <Button variant="ghost" size="sm" onClick={handleEdit}>
            <FiEdit2 /> Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDelete}>
            <FiTrash2 /> Delete
          </Button>
        </div>
      )}
    </div>
  );
}

export default SubjectCard;
