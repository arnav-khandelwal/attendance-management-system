/**
 * Attendance Calculator Utility
 * Contains all logic for calculating attendance percentages,
 * required classes, and impact analysis.
 */

// Helper to normalize record status
// Returns 'present' | 'absent' | 'cancelled'
function getRecordStatus(record) {
  if (record.status) return record.status;
  return record.is_present ? 'present' : 'absent';
}

/**
 * Calculate attendance percentage
 * @param {number} attended - Number of classes attended
 * @param {number} total - Total number of classes
 * @returns {number} Attendance percentage (0-100)
 */
export function calculatePercentage(attended, total) {
  if (total === 0) return 0;
  return Math.round((attended / total) * 100 * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate number of classes needed to reach target percentage
 * @param {number} currentAttended - Current classes attended
 * @param {number} currentTotal - Current total classes
 * @param {number} targetPercentage - Target attendance percentage (default 85)
 * @returns {Object} { classesNeeded, isPossible, message }
 */
export function calculateClassesNeeded(currentAttended, currentTotal, targetPercentage = 85) {
  const currentPercentage = calculatePercentage(currentAttended, currentTotal);
  
  // Already at or above target
  if (currentPercentage >= targetPercentage) {
    return {
      classesNeeded: 0,
      isPossible: true,
      alreadyMet: true,
      message: `You've already achieved ${currentPercentage.toFixed(1)}% attendance!`
    };
  }
  
  // Formula: (attended + x) / (total + x) = target/100
  // Solving for x: x = (target * total - 100 * attended) / (100 - target)
  const targetDecimal = targetPercentage / 100;
  const classesNeeded = Math.ceil(
    (targetPercentage * currentTotal - 100 * currentAttended) / (100 - targetPercentage)
  );
  
  // Check if mathematically possible (need positive number of classes)
  if (classesNeeded < 0 || !isFinite(classesNeeded)) {
    return {
      classesNeeded: 0,
      isPossible: false,
      alreadyMet: false,
      message: 'Calculation error occurred.'
    };
  }
  
  return {
    classesNeeded,
    isPossible: true,
    alreadyMet: false,
    message: `You need to attend ${classesNeeded} more consecutive classes to reach ${targetPercentage}%.`
  };
}

/**
 * Calculate maximum classes that can be missed while staying above target
 * @param {number} currentAttended - Current classes attended
 * @param {number} currentTotal - Current total classes
 * @param {number} targetPercentage - Target attendance percentage (default 85)
 * @returns {Object} { canMiss, message }
 */
export function calculateClassesCanMiss(currentAttended, currentTotal, targetPercentage = 85) {
  const currentPercentage = calculatePercentage(currentAttended, currentTotal);
  
  if (currentPercentage < targetPercentage) {
    return {
      canMiss: 0,
      isBelow: true,
      message: `You're already below ${targetPercentage}%. You cannot miss any more classes.`
    };
  }
  
  // Formula: attended / (total + x) = target/100
  // Solving for x: x = (attended * 100 / target) - total
  const canMiss = Math.floor((currentAttended * 100 / targetPercentage) - currentTotal);
  
  if (canMiss <= 0) {
    return {
      canMiss: 0,
      isBelow: false,
      message: `You cannot miss any classes. Missing one will drop you below ${targetPercentage}%.`
    };
  }
  
  return {
    canMiss,
    isBelow: false,
    message: `You can miss up to ${canMiss} more classes and still stay at/above ${targetPercentage}%.`
  };
}

/**
 * Calculate impact of missing upcoming classes
 * @param {number} currentAttended - Current classes attended
 * @param {number} currentTotal - Current total classes
 * @param {number} upcomingMisses - Number of upcoming classes to miss
 * @returns {Object} { newPercentage, percentageDrop }
 */
export function calculateMissImpact(currentAttended, currentTotal, upcomingMisses) {
  const currentPercentage = calculatePercentage(currentAttended, currentTotal);
  const newTotal = currentTotal + upcomingMisses;
  const newPercentage = calculatePercentage(currentAttended, newTotal);
  const percentageDrop = currentPercentage - newPercentage;
  
  return {
    currentPercentage,
    newPercentage,
    percentageDrop: Math.round(percentageDrop * 100) / 100,
    newTotal,
    message: `Missing ${upcomingMisses} classes will drop your attendance from ${currentPercentage.toFixed(1)}% to ${newPercentage.toFixed(1)}%.`
  };
}

/**
 * Calculate impact of attending upcoming classes
 * @param {number} currentAttended - Current classes attended
 * @param {number} currentTotal - Current total classes
 * @param {number} upcomingAttends - Number of upcoming classes to attend
 * @returns {Object} { newPercentage, percentageGain }
 */
export function calculateAttendImpact(currentAttended, currentTotal, upcomingAttends) {
  const currentPercentage = calculatePercentage(currentAttended, currentTotal);
  const newTotal = currentTotal + upcomingAttends;
  const newAttended = currentAttended + upcomingAttends;
  const newPercentage = calculatePercentage(newAttended, newTotal);
  const percentageGain = newPercentage - currentPercentage;
  
  return {
    currentPercentage,
    newPercentage,
    percentageGain: Math.round(percentageGain * 100) / 100,
    newTotal,
    newAttended,
    message: `Attending ${upcomingAttends} more classes will increase your attendance from ${currentPercentage.toFixed(1)}% to ${newPercentage.toFixed(1)}%.`
  };
}

/**
 * Calculate attendance streak (consecutive present days)
 * @param {Array} records - Array of attendance records sorted by date (newest first)
 * @returns {Object} { currentStreak, maxStreak }
 */
export function calculateStreaks(records) {
  if (!records || records.length === 0) {
    return { currentStreak: 0, maxStreak: 0 };
  }
  
  // Filter out cancelled classes
  const effectiveRecords = records.filter(r => getRecordStatus(r) !== 'cancelled');
  
  if (effectiveRecords.length === 0) {
    return { currentStreak: 0, maxStreak: 0 };
  }
  
  // Sort by date descending (newest first) to calculate current streak
  const sortedRecords = [...effectiveRecords].sort((a, b) => 
    new Date(b.date) - new Date(a.date)
  );
  
  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 0;
  
  // Calculate current streak (from most recent)
  for (const record of sortedRecords) {
    if (getRecordStatus(record) === 'present') {
      currentStreak++;
    } else {
      break;
    }
  }
  
  // Calculate max streak
  for (const record of sortedRecords.reverse()) {
    if (getRecordStatus(record) === 'present') {
      tempStreak++;
      maxStreak = Math.max(maxStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }
  
  return { currentStreak, maxStreak };
}

/**
 * Calculate attendance by class type
 * @param {Array} records - Array of attendance records
 * @returns {Object} Object with class type as key and { attended, total, percentage } as value
 */
export function calculateByClassType(records) {
  const byType = {};
  
  for (const record of records) {
    // Skip cancelled classes
    if (getRecordStatus(record) === 'cancelled') continue;
    
    const type = record.class_type || 'Unknown';
    
    if (!byType[type]) {
      byType[type] = { attended: 0, total: 0, percentage: 0 };
    }
    
    byType[type].total++;
    if (getRecordStatus(record) === 'present') {
      byType[type].attended++;
    }
  }
  
  // Calculate percentages
  for (const type in byType) {
    byType[type].percentage = calculatePercentage(byType[type].attended, byType[type].total);
  }
  
  return byType;
}

/**
 * Get attendance status classification
 * @param {number} percentage - Attendance percentage
 * @param {number} required - Required attendance percentage (default 85)
 * @returns {string} 'good' | 'warning' | 'danger'
 */
export function getAttendanceStatus(percentage, required = 85) {
  if (percentage >= required) return 'good';
  if (percentage >= required - 10) return 'warning'; // Within 10% of required
  return 'danger';
}

/**
 * Calculate overall attendance across all subjects
 * @param {Array} subjects - Array of subjects with attendance data
 * @returns {Object} { totalAttended, totalClasses, percentage }
 */
export function calculateOverallAttendance(subjects) {
  let totalAttended = 0;
  let totalClasses = 0;
  
  for (const subject of subjects) {
    totalAttended += subject.attended || 0;
    totalClasses += subject.total || 0;
  }
  
  return {
    totalAttended,
    totalClasses,
    percentage: calculatePercentage(totalAttended, totalClasses)
  };
}

/**
 * Identify subjects with low attendance (warnings)
 * @param {Array} subjects - Array of subjects with attendance data
 * @param {number} threshold - Warning threshold percentage (default 85)
 * @returns {Array} Array of subjects below threshold
 */
export function getLowAttendanceSubjects(subjects, threshold = 85) {
  return subjects.filter(subject => {
    const percentage = calculatePercentage(subject.attended || 0, subject.total || 0);
    return percentage < threshold && subject.total > 0;
  }).map(subject => ({
    ...subject,
    percentage: calculatePercentage(subject.attended || 0, subject.total || 0),
    status: getAttendanceStatus(
      calculatePercentage(subject.attended || 0, subject.total || 0),
      subject.required_percentage || threshold
    )
  }));
}

/**
 * Generate attendance summary for export
 * @param {Object} subject - Subject data
 * @param {Array} records - Attendance records for the subject
 * @returns {Object} Summary object
 */
export function generateAttendanceSummary(subject, records) {
  const byType = calculateByClassType(records);
  const streaks = calculateStreaks(records);
  // Filter out cancelled for totals
  const effectiveRecords = records.filter(r => getRecordStatus(r) !== 'cancelled');
  const totalAttended = effectiveRecords.filter(r => getRecordStatus(r) === 'present').length;
  const totalClasses = effectiveRecords.length;
  const percentage = calculatePercentage(totalAttended, totalClasses);
  
  return {
    subjectName: subject.name,
    semester: subject.semester,
    requiredPercentage: subject.required_percentage || 85,
    totalClasses,
    classesAttended: totalAttended,
    classesMissed: totalClasses - totalAttended,
    currentPercentage: percentage,
    status: getAttendanceStatus(percentage, subject.required_percentage || 85),
    byClassType: byType,
    currentStreak: streaks.currentStreak,
    maxStreak: streaks.maxStreak,
    classesNeededFor85: calculateClassesNeeded(totalAttended, totalClasses, 85).classesNeeded,
    canMissAndStay85: calculateClassesCanMiss(totalAttended, totalClasses, 85).canMiss
  };
}
