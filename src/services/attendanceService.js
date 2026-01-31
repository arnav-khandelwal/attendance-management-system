/**
 * Attendance Service
 * All database operations for subjects and attendance
 */

import { supabase, getCurrentUser } from './supabase';

// Helper to normalize attendance status
// Returns 'present' | 'absent' | 'cancelled'
function getRecordStatus(record) {
  if (record.status) return record.status;
  return record.is_present ? 'present' : 'absent';
}

// =============================================
// SUBJECT OPERATIONS
// =============================================

/**
 * Get all subjects for current user
 * @param {number|null} semester - Filter by semester (optional)
 * @returns {Promise<Array>}
 */
export async function getSubjects(semester = null) {
  const user = getCurrentUser();
  if (!user) throw new Error('Not authenticated');
  
  let query = supabase
    .from('subjects')
    .select('*')
    .eq('user_id', user.id)
    .order('semester', { ascending: true })
    .order('name', { ascending: true });
  
  if (semester) {
    query = query.eq('semester', semester);
  }
  
  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}

/**
 * Get a single subject by ID
 * @param {string} id - Subject ID
 * @returns {Promise<Object>}
 */
export async function getSubjectById(id) {
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data;
}

/**
 * Create a new subject
 * @param {Object} subject - Subject data
 * @returns {Promise<Object>}
 */
export async function createSubject(subject) {
  const user = getCurrentUser();
  if (!user) throw new Error('Not authenticated');
  
  const { data, error } = await supabase
    .from('subjects')
    .insert({
      user_id: user.id,
      name: subject.name,
      semester: subject.semester || 1,
      required_percentage: subject.required_percentage || 85,
      class_types: subject.class_types || ['Lecture', 'Tutorial', 'Practical']
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

/**
 * Update a subject
 * @param {string} id - Subject ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>}
 */
export async function updateSubject(id, updates) {
  const { data, error } = await supabase
    .from('subjects')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

/**
 * Delete a subject
 * @param {string} id - Subject ID
 * @returns {Promise<void>}
 */
export async function deleteSubject(id) {
  const { error } = await supabase
    .from('subjects')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// =============================================
// ATTENDANCE OPERATIONS
// =============================================

/**
 * Get attendance records
 * @param {Object} filters - { subjectId, startDate, endDate, classType }
 * @returns {Promise<Array>}
 */
export async function getAttendance(filters = {}) {
  const user = getCurrentUser();
  if (!user) throw new Error('Not authenticated');
  
  let query = supabase
    .from('attendance')
    .select(`
      *,
      subjects:subject_id (
        id,
        name,
        semester
      )
    `)
    .eq('user_id', user.id)
    .order('date', { ascending: false });
  
  if (filters.subjectId) {
    query = query.eq('subject_id', filters.subjectId);
  }
  
  if (filters.startDate) {
    query = query.gte('date', filters.startDate);
  }
  
  if (filters.endDate) {
    query = query.lte('date', filters.endDate);
  }
  
  if (filters.classType) {
    query = query.eq('class_type', filters.classType);
  }
  
  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}

/**
 * Get attendance for a specific subject with stats
 * @param {string} subjectId - Subject ID
 * @returns {Promise<Object>}
 */
export async function getSubjectAttendance(subjectId) {
  const records = await getAttendance({ subjectId });
  const effectiveRecords = records.filter(r => getRecordStatus(r) !== 'cancelled');
  const attended = effectiveRecords.filter(r => getRecordStatus(r) === 'present').length;
  const total = effectiveRecords.length;
  const percentage = total > 0 ? Math.round((attended / total) * 100 * 100) / 100 : 0;
  
  return {
    records,
    attended,
    total,
    percentage
  };
}

/**
 * Create an attendance record
 * @param {Object} attendance - Attendance data
 * @returns {Promise<Object>}
 */
export async function createAttendance(attendance) {
  const user = getCurrentUser();
  if (!user) throw new Error('Not authenticated');
  const status = attendance.status || (attendance.is_present ? 'present' : 'absent');
  
  const { data, error } = await supabase
    .from('attendance')
    .insert({
      user_id: user.id,
      subject_id: attendance.subject_id,
      date: attendance.date,
      status,
      // Keep is_present for backward compatibility; cancelled stored as false
      is_present: status === 'present',
      class_type: attendance.class_type || 'Lecture',
      notes: attendance.notes || null
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

/**
 * Update an attendance record
 * @param {string} id - Attendance ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>}
 */
export async function updateAttendance(id, updates) {
  // Normalize status and is_present if status is provided
  const normalizedUpdates = { ...updates };
  if (updates.status) {
    normalizedUpdates.is_present = updates.status === 'present';
  }
  
  const { data, error } = await supabase
    .from('attendance')
    .update({
      ...normalizedUpdates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

/**
 * Delete an attendance record
 * @param {string} id - Attendance ID
 * @returns {Promise<void>}
 */
export async function deleteAttendance(id) {
  const { error } = await supabase
    .from('attendance')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// =============================================
// STATISTICS & AGGREGATIONS
// =============================================

/**
 * Get all subjects with their attendance stats
 * @param {number|null} semester - Filter by semester
 * @returns {Promise<Array>}
 */
export async function getSubjectsWithStats(semester = null) {
  const subjects = await getSubjects(semester);
  const allAttendance = await getAttendance();
  
  return subjects.map(subject => {
    const subjectRecords = allAttendance.filter(
      a => a.subject_id === subject.id && getRecordStatus(a) !== 'cancelled'
    );
    
    const attended = subjectRecords.filter(r => getRecordStatus(r) === 'present').length;
    const total = subjectRecords.length;
    const percentage = total > 0 ? Math.round((attended / total) * 100 * 100) / 100 : 0;
    
    return {
      ...subject,
      attended,
      total,
      percentage
    };
  });
}

/**
 * Get overall stats across all subjects
 * @returns {Promise<Object>}
 */
export async function getOverallStats() {
  const subjects = await getSubjectsWithStats();
  const allAttendance = await getAttendance();
  
  const totalSubjects = subjects.length;
  const effectiveRecords = allAttendance.filter(r => getRecordStatus(r) !== 'cancelled');
  const totalAttended = effectiveRecords.filter(r => getRecordStatus(r) === 'present').length;
  const totalClasses = effectiveRecords.length;
  const overallPercentage = totalClasses > 0 
    ? Math.round((totalAttended / totalClasses) * 100 * 100) / 100 
    : 0;
  
  const lowAttendanceSubjects = subjects.filter(
    s => s.total > 0 && s.percentage < (s.required_percentage || 85)
  );
  
  return {
    totalSubjects,
    totalAttended,
    totalClasses,
    overallPercentage,
    lowAttendanceSubjects: lowAttendanceSubjects.length,
    lowAttendanceList: lowAttendanceSubjects
  };
}

/**
 * Get recent attendance (last N records)
 * @param {number} limit - Number of records
 * @returns {Promise<Array>}
 */
export async function getRecentAttendance(limit = 10) {
  const user = getCurrentUser();
  if (!user) throw new Error('Not authenticated');
  
  const { data, error } = await supabase
    .from('attendance')
    .select(`
      *,
      subjects:subject_id (
        id,
        name,
        semester
      )
    `)
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit);
  
  if (error) throw error;
  return data || [];
}

// =============================================
// EXPORT FUNCTIONS
// =============================================

/**
 * Export attendance data to CSV format
 * @param {string|null} subjectId - Filter by subject
 * @returns {Promise<string>}
 */
export async function exportToCSV(subjectId = null) {
  const records = await getAttendance(subjectId ? { subjectId } : {});
  
  const headers = ['Date', 'Subject', 'Class Type', 'Status', 'Notes'];
  const rows = records.map(r => [
    r.date,
    r.subjects?.name || 'Unknown',
    r.class_type,
    getRecordStatus(r) === 'cancelled'
      ? 'Cancelled'
      : getRecordStatus(r) === 'present'
      ? 'Present'
      : 'Absent',
    r.notes || ''
  ]);
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');
  
  return csvContent;
}

/**
 * Download CSV file
 * @param {string} csvContent - CSV string
 * @param {string} filename - File name
 */
export function downloadCSV(csvContent, filename = 'attendance.csv') {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
