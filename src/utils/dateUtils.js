/**
 * Date Utility Functions
 * Helpers for formatting, parsing, and manipulating dates
 */

/**
 * Format date to readable string
 * @param {string|Date} date - Date to format
 * @param {string} format - Format type: 'short', 'long', 'iso', 'time'
 * @returns {string} Formatted date string
 */
export function formatDate(date, format = 'short') {
  const d = new Date(date);
  
  if (isNaN(d.getTime())) {
    return 'Invalid Date';
  }
  
  const options = {
    short: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
    iso: null, // Will use toISOString
    time: { hour: '2-digit', minute: '2-digit' },
    datetime: { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit', 
      minute: '2-digit' 
    }
  };
  
  if (format === 'iso') {
    return d.toISOString().split('T')[0];
  }
  
  return d.toLocaleDateString('en-US', options[format] || options.short);
}

/**
 * Get relative time string (e.g., "2 hours ago", "Yesterday")
 * @param {string|Date} date - Date to compare
 * @returns {string} Relative time string
 */
export function getRelativeTime(date) {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now - d;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  
  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay} days ago`;
  if (diffDay < 30) return `${Math.floor(diffDay / 7)} week${Math.floor(diffDay / 7) > 1 ? 's' : ''} ago`;
  if (diffDay < 365) return `${Math.floor(diffDay / 30)} month${Math.floor(diffDay / 30) > 1 ? 's' : ''} ago`;
  return `${Math.floor(diffDay / 365)} year${Math.floor(diffDay / 365) > 1 ? 's' : ''} ago`;
}

/**
 * Get today's date in ISO format (YYYY-MM-DD)
 * @returns {string} Today's date
 */
export function getToday() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Check if date is today
 * @param {string|Date} date - Date to check
 * @returns {boolean}
 */
export function isToday(date) {
  const d = new Date(date);
  const today = new Date();
  return d.toDateString() === today.toDateString();
}

/**
 * Check if date is in the past
 * @param {string|Date} date - Date to check
 * @returns {boolean}
 */
export function isPast(date) {
  const d = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
}

/**
 * Check if date is in the future
 * @param {string|Date} date - Date to check
 * @returns {boolean}
 */
export function isFuture(date) {
  const d = new Date(date);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return d > today;
}

/**
 * Get start and end of a date range
 * @param {string} range - 'week', 'month', 'semester', 'year'
 * @param {Date} referenceDate - Reference date (defaults to now)
 * @returns {Object} { start, end } as ISO date strings
 */
export function getDateRange(range, referenceDate = new Date()) {
  const ref = new Date(referenceDate);
  let start, end;
  
  switch (range) {
    case 'week':
      const dayOfWeek = ref.getDay();
      start = new Date(ref);
      start.setDate(ref.getDate() - dayOfWeek);
      end = new Date(start);
      end.setDate(start.getDate() + 6);
      break;
      
    case 'month':
      start = new Date(ref.getFullYear(), ref.getMonth(), 1);
      end = new Date(ref.getFullYear(), ref.getMonth() + 1, 0);
      break;
      
    case 'semester':
      // Assuming semesters: Jan-May, Jul-Nov
      const month = ref.getMonth();
      if (month >= 0 && month <= 5) {
        start = new Date(ref.getFullYear(), 0, 1);
        end = new Date(ref.getFullYear(), 5, 30);
      } else {
        start = new Date(ref.getFullYear(), 6, 1);
        end = new Date(ref.getFullYear(), 11, 31);
      }
      break;
      
    case 'year':
      start = new Date(ref.getFullYear(), 0, 1);
      end = new Date(ref.getFullYear(), 11, 31);
      break;
      
    default:
      start = ref;
      end = ref;
  }
  
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0]
  };
}

/**
 * Get day name from date
 * @param {string|Date} date - Date
 * @returns {string} Day name (e.g., "Monday")
 */
export function getDayName(date) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

/**
 * Get month name from date
 * @param {string|Date} date - Date
 * @returns {string} Month name (e.g., "January")
 */
export function getMonthName(date) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'long' });
}

/**
 * Sort array of objects by date property
 * @param {Array} arr - Array to sort
 * @param {string} dateKey - Key containing date value
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array} Sorted array
 */
export function sortByDate(arr, dateKey = 'date', order = 'desc') {
  return [...arr].sort((a, b) => {
    const dateA = new Date(a[dateKey]);
    const dateB = new Date(b[dateKey]);
    return order === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

/**
 * Group array by date (day/week/month)
 * @param {Array} arr - Array to group
 * @param {string} dateKey - Key containing date value
 * @param {string} groupBy - 'day', 'week', 'month'
 * @returns {Object} Grouped object
 */
export function groupByDate(arr, dateKey = 'date', groupBy = 'day') {
  const groups = {};
  
  for (const item of arr) {
    const d = new Date(item[dateKey]);
    let key;
    
    switch (groupBy) {
      case 'day':
        key = d.toISOString().split('T')[0];
        break;
      case 'week':
        const weekStart = new Date(d);
        weekStart.setDate(d.getDate() - d.getDay());
        key = `Week of ${formatDate(weekStart, 'short')}`;
        break;
      case 'month':
        key = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        break;
      default:
        key = d.toISOString().split('T')[0];
    }
    
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
  }
  
  return groups;
}

/**
 * Check if two dates are the same day
 * @param {string|Date} date1 
 * @param {string|Date} date2 
 * @returns {boolean}
 */
export function isSameDay(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return d1.toDateString() === d2.toDateString();
}

/**
 * Get number of days between two dates
 * @param {string|Date} start 
 * @param {string|Date} end 
 * @returns {number}
 */
export function daysBetween(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = Math.abs(endDate - startDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Add days to a date
 * @param {string|Date} date 
 * @param {number} days 
 * @returns {string} ISO date string
 */
export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

/**
 * Get academic semester label
 * @param {number} semester - Semester number (1-8)
 * @returns {string} Semester label
 */
export function getSemesterLabel(semester) {
  const labels = {
    1: '1st Semester',
    2: '2nd Semester',
    3: '3rd Semester',
    4: '4th Semester',
    5: '5th Semester',
    6: '6th Semester',
    7: '7th Semester',
    8: '8th Semester'
  };
  return labels[semester] || `Semester ${semester}`;
}

/**
 * Generate date options for semester
 * @param {number} semester - Current semester
 * @returns {Array} Array of semester options
 */
export function getSemesterOptions() {
  return [
    { value: 1, label: '1st Semester' },
    { value: 2, label: '2nd Semester' },
    { value: 3, label: '3rd Semester' },
    { value: 4, label: '4th Semester' },
    { value: 5, label: '5th Semester' },
    { value: 6, label: '6th Semester' },
    { value: 7, label: '7th Semester' },
    { value: 8, label: '8th Semester' }
  ];
}
