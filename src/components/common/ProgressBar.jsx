/**
 * ProgressBar Component
 * Visual progress indicator
 */

function ProgressBar({
  value = 0, // 0-100
  max = 100,
  size = 'md', // sm, md, lg
  showLabel = false,
  label = null,
  variant = 'auto', // auto, primary, success, warning, danger
  animated = false,
  className = ''
}) {
  // Calculate percentage
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  
  // Determine color variant based on value
  const getAutoVariant = () => {
    if (percentage >= 85) return 'success';
    if (percentage >= 75) return 'warning';
    return 'danger';
  };
  
  const colorVariant = variant === 'auto' ? getAutoVariant() : variant;
  
  // Build class names
  const classNames = [
    'progress-bar',
    size !== 'md' && `progress-bar--${size}`,
    className
  ].filter(Boolean).join(' ');
  
  const fillClassNames = [
    'progress-bar__fill',
    `progress-bar__fill--${colorVariant}`,
    animated && 'progress-bar__fill--animated'
  ].filter(Boolean).join(' ');

  return (
    <div className={classNames}>
      <div 
        className={fillClassNames}
        style={{ width: `${percentage}%` }}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || `${percentage.toFixed(1)}% complete`}
      />
      {showLabel && (
        <span className="progress-bar__label">
          {label || `${percentage.toFixed(1)}%`}
        </span>
      )}
    </div>
  );
}

/**
 * CircularProgress - circular progress indicator
 */
export function CircularProgress({
  value = 0,
  max = 100,
  size = 80,
  strokeWidth = 8,
  variant = 'auto',
  showValue = true
}) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;
  
  const getAutoVariant = () => {
    if (percentage >= 85) return 'success';
    if (percentage >= 75) return 'warning';
    return 'danger';
  };
  
  const colorVariant = variant === 'auto' ? getAutoVariant() : variant;
  
  const colorMap = {
    primary: 'var(--color-primary)',
    success: 'var(--color-success)',
    warning: 'var(--color-warning)',
    danger: 'var(--color-danger)'
  };

  return (
    <div className="circular-progress" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--bg-secondary)"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colorMap[colorVariant]}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%',
            transition: 'stroke-dashoffset 0.3s ease'
          }}
        />
      </svg>
      {showValue && (
        <div 
          className="circular-progress__value"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: size * 0.2,
            fontWeight: 600,
            color: colorMap[colorVariant]
          }}
        >
          {percentage.toFixed(0)}%
        </div>
      )}
    </div>
  );
}

export default ProgressBar;
