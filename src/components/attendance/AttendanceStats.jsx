/**
 * AttendanceStats Component
 * Displays attendance statistics and calculator
 */

import { useState, useMemo } from 'react';
import { 
  FiCheck, FiAlertTriangle, FiTrendingUp, FiTarget, 
  FiActivity, FiZap 
} from 'react-icons/fi';
import ProgressBar from '../common/ProgressBar';
import {
  calculatePercentage,
  calculateClassesNeeded,
  calculateClassesCanMiss,
  calculateMissImpact,
  getAttendanceStatus
} from '../../utils/attendanceCalculator';

function AttendanceStats({
  attended = 0,
  total = 0,
  requiredPercentage = 85,
  byClassType = {},
  streaks = { currentStreak: 0, maxStreak: 0 },
  showCalculator = true
}) {
  const [targetPercentage, setTargetPercentage] = useState(requiredPercentage);
  const [missCount, setMissCount] = useState(1);
  const [selectedType, setSelectedType] = useState('overall'); // 'overall' or class type name

  // Calculate current percentage
  const percentage = useMemo(() => 
    calculatePercentage(attended, total), 
    [attended, total]
  );
  
  // Get status for styling
  const status = useMemo(() => 
    getAttendanceStatus(percentage, requiredPercentage), 
    [percentage, requiredPercentage]
  );

  // Calculate classes needed
  const classesNeeded = useMemo(() => 
    calculateClassesNeeded(attended, total, targetPercentage), 
    [attended, total, targetPercentage]
  );

  // Calculate classes can miss
  const canMiss = useMemo(() => 
    calculateClassesCanMiss(attended, total, targetPercentage), 
    [attended, total, targetPercentage]
  );

  // Calculate miss impact
  const missImpact = useMemo(() => 
    calculateMissImpact(attended, total, missCount), 
    [attended, total, missCount]
  );

  // Calculate classes needed after missing future classes
  const classesNeededAfterMiss = useMemo(
    () => calculateClassesNeeded(attended, total + missCount, targetPercentage),
    [attended, total, missCount, targetPercentage]
  );

  // Get stats for selected type (for per-type calculator)
  const selectedStats = useMemo(() => {
    if (selectedType === 'overall') {
      return { attended, total, percentage };
    }
    const typeStats = byClassType[selectedType];
    if (!typeStats) return { attended, total, percentage };
    return {
      attended: typeStats.attended,
      total: typeStats.total,
      percentage: typeStats.percentage
    };
  }, [selectedType, byClassType, attended, total, percentage]);

  // Calculate per-type metrics
  const typeClassesNeeded = useMemo(() =>
    calculateClassesNeeded(selectedStats.attended, selectedStats.total, targetPercentage),
    [selectedStats, targetPercentage]
  );

  const typeCanMiss = useMemo(() =>
    calculateClassesCanMiss(selectedStats.attended, selectedStats.total, targetPercentage),
    [selectedStats, targetPercentage]
  );

  const typeMissImpact = useMemo(() =>
    calculateMissImpact(selectedStats.attended, selectedStats.total, missCount),
    [selectedStats, missCount]
  );

  const typeClassesNeededAfterMiss = useMemo(
    () => calculateClassesNeeded(selectedStats.attended, selectedStats.total + missCount, targetPercentage),
    [selectedStats, missCount, targetPercentage]
  );

  return (
    <div className="attendance-stats">
      <h3>Attendance Overview</h3>
      
      {/* Overall Percentage */}
      <div className="attendance-stats__overall">
        <div className={`percentage percentage--${status}`}>
          {percentage.toFixed(1)}%
        </div>
        <div className="label">Current Attendance</div>
        <div className="count">
          {attended} of {total} classes attended
        </div>
      </div>
      
      {/* Progress Bar */}
      <ProgressBar
        value={percentage}
        max={100}
        size="lg"
        variant="auto"
      />
      
      {/* Requirement Status */}
      <div style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
        {percentage >= requiredPercentage ? (
          <div className="alert alert--success">
            <span className="alert__icon"><FiCheck /></span>
            <div className="alert__content">
              <strong>On Track!</strong>
              <p>You're meeting the {requiredPercentage}% requirement.</p>
            </div>
          </div>
        ) : (
          <div className="alert alert--warning">
            <span className="alert__icon"><FiAlertTriangle /></span>
            <div className="alert__content">
              <strong>Below Requirement</strong>
              <p>You need {requiredPercentage}% attendance. Currently at {percentage.toFixed(1)}%.</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Class Type Breakdown */}
      {Object.keys(byClassType).length > 0 && (
        <div className="attendance-stats__breakdown">
          <h4>By Class Type</h4>
          {Object.entries(byClassType).map(([type, stats]) => (
            <div key={type} className="attendance-stats__type">
              <span className="type-name">{type}</span>
              <div className="type-stats">
                <span className="percentage" style={{ 
                  color: getAttendanceStatus(stats.percentage, requiredPercentage) === 'good' 
                    ? 'var(--color-success)' 
                    : getAttendanceStatus(stats.percentage, requiredPercentage) === 'warning'
                    ? 'var(--color-warning)'
                    : 'var(--color-danger)'
                }}>
                  {stats.percentage.toFixed(1)}%
                </span>
                <div className="count">
                  {stats.attended}/{stats.total}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Calculator */}
      {showCalculator && total > 0 && (
        <div className="attendance-stats__calculator">
          <h4><FiTrendingUp /> Attendance Calculator</h4>
          
          {/* Type Selector */}
          {Object.keys(byClassType).length > 0 && (
            <div className="calc-input" style={{ marginBottom: '1rem' }}>
              <span>Calculate for:</span>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                style={{ marginLeft: '0.5rem', padding: '0.25rem 0.5rem', borderRadius: '4px' }}
              >
                <option value="overall">Overall (Combined)</option>
                {Object.keys(byClassType).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          )}
          
          {/* Show selected type stats */}
          {selectedType !== 'overall' && (
            <div style={{ 
              marginBottom: '1rem', 
              padding: '0.75rem', 
              background: 'var(--bg-secondary)', 
              borderRadius: '8px' 
            }}>
              <strong>{selectedType}</strong>: {selectedStats.percentage.toFixed(1)}% 
              ({selectedStats.attended}/{selectedStats.total} classes)
            </div>
          )}
          
          {/* Target Percentage Input */}
          <div className="calc-input">
            <span>Target:</span>
            <input
              type="number"
              value={targetPercentage}
              onChange={(e) => setTargetPercentage(Number(e.target.value))}
              min={1}
              max={100}
            />
            <span>%</span>
          </div>
          
          <div className="calc-result">
            {typeClassesNeeded.alreadyMet ? (
              <p><FiCheck /> {typeClassesNeeded.message}</p>
            ) : (
              <p>
                <FiTrendingUp /> You need to attend <strong>{typeClassesNeeded.classesNeeded}</strong> more 
                consecutive {selectedType !== 'overall' ? selectedType.toLowerCase() + ' ' : ''}classes to reach {targetPercentage}%.
              </p>
            )}
          </div>
          
          <div className="calc-result" style={{ marginTop: '0.5rem' }}>
            {typeCanMiss.isBelow ? (
              <p><FiAlertTriangle /> {typeCanMiss.message}</p>
            ) : typeCanMiss.canMiss > 0 ? (
              <p>
                <FiTarget /> You can miss up to <strong>{typeCanMiss.canMiss}</strong> {selectedType !== 'overall' ? selectedType.toLowerCase() + ' ' : ''}classes 
                and still stay at/above {targetPercentage}%.
              </p>
            ) : (
              <p><FiAlertTriangle /> Cannot miss any more classes without dropping below {targetPercentage}%.</p>
            )}
          </div>
          
          {/* Miss Impact Calculator */}
          <h4 style={{ marginTop: '1.5rem' }}><FiActivity /> What If Calculator</h4>
          <div className="calc-input">
            <span>If I miss</span>
            <input
              type="number"
              value={missCount}
              onChange={(e) => setMissCount(Math.max(0, Number(e.target.value)))}
              max={50}
            />
            <span>{selectedType !== 'overall' ? selectedType.toLowerCase() + ' ' : ''}classes:</span>
          </div>
          <div className="calc-result">
            <p>
              Attendance will drop from <strong>{typeMissImpact.currentPercentage.toFixed(1)}%</strong> to{' '}
              <strong style={{ color: 'var(--color-danger)' }}>{typeMissImpact.newPercentage.toFixed(1)}%</strong>
              {' '}(−{typeMissImpact.percentageDrop.toFixed(1)}%)
            </p>
          </div>
          <div className="calc-result" style={{ marginTop: '0.5rem' }}>
            {typeClassesNeededAfterMiss.alreadyMet ? (
              <p>
                Even after missing <strong>{missCount}</strong> classes, you'll still be at or above {targetPercentage}% attendance.
              </p>
            ) : (
              <p>
                To reach {targetPercentage}% after missing <strong>{missCount}</strong> classes, you would need to attend{' '}
                <strong>{typeClassesNeededAfterMiss.classesNeeded}</strong> more consecutive classes.
              </p>
            )}
          </div>
        </div>
      )}
      
      {/* Streak */}
      {streaks.currentStreak > 0 && (
        <div className="attendance-stats__streak">
          <div className="streak-value"><FiZap /> {streaks.currentStreak}</div>
          <div className="streak-label">Day Streak</div>
          {streaks.maxStreak > streaks.currentStreak && (
            <div className="streak-label" style={{ marginTop: '0.5rem', opacity: 0.8 }}>
              Best: {streaks.maxStreak} days
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AttendanceStats;
