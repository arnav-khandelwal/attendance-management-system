/**
 * Attendance Service
 * All database operations for subjects and attendance
 */

import { supabase, getCurrentUser, isSupabaseConfigured } from './supabase';

// =============================================
// LOCAL STORAGE CACHE (Offline Support)
// =============================================

const CACHE_KEYS = {
  SUBJECTS: 'attendance_subjects_cache',
  ATTENDANCE: 'attendance_records_cache',
  LAST_SYNC: 'attendance_last_sync'
};

/**
 * Save data to localStorage
 */
function saveToCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('Failed to save to cache:', e);
  }
}

/**
 * Get data from localStorage
 */
function getFromCache(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.warn('Failed to read from cache:', e);
    return null;
  }
}

/**
 * Check if we're online
 */
function isOnline() {
  return navigator.onLine;
}

/**
 * Check if running in demo mode (no Supabase)
 */
function isDemoMode() {
  return !isSupabaseConfigured();
}

/**
 * Generate a unique ID for demo mode
 */
function generateId() {
  return 'demo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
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
  // Demo mode - use localStorage only
  if (isDemoMode()) {
    const cached = getFromCache(CACHE_KEYS.SUBJECTS) || [];
    return semester 
      ? cached.filter(s => s.semester === semester)
      : cached;
  }

  try {
    const user = await getCurrentUser();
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
    
    // Cache the data
    saveToCache(CACHE_KEYS.SUBJECTS, data);
    
    return data || [];
  } catch (error) {
    console.error('Error fetching subjects:', error);
    
    // Return cached data if offline
    if (!isOnline()) {
      const cached = getFromCache(CACHE_KEYS.SUBJECTS);
      if (cached) {
        return semester 
          ? cached.filter(s => s.semester === semester)
          : cached;
      }
    }
    
    throw error;
  }
}

/**
 * Get a single subject by ID
 * @param {string} id - Subject ID
 * @returns {Promise<Object>}
 */
export async function getSubjectById(id) {
  // Demo mode
  if (isDemoMode()) {
    const cached = getFromCache(CACHE_KEYS.SUBJECTS) || [];
    const subject = cached.find(s => s.id === id);
    if (!subject) throw new Error('Subject not found');
    return subject;
  }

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
 * @param {Object} subject - Subject data { name, semester, required_percentage, class_types }
 * @returns {Promise<Object>}
 */
export async function createSubject(subject) {
  // Demo mode
  if (isDemoMode()) {
    const cached = getFromCache(CACHE_KEYS.SUBJECTS) || [];
    const newSubject = {
      id: generateId(),
      user_id: 'demo_user',
      name: subject.name,
      semester: subject.semester || 1,
      required_percentage: subject.required_percentage || 85,
      class_types: subject.class_types || ['Lecture', 'Tutorial', 'Practical'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    cached.push(newSubject);
    saveToCache(CACHE_KEYS.SUBJECTS, cached);
    return newSubject;
  }

  const user = await getCurrentUser();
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
  // Demo mode
  if (isDemoMode()) {
    const cached = getFromCache(CACHE_KEYS.SUBJECTS) || [];
    const index = cached.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Subject not found');
    cached[index] = { ...cached[index], ...updates, updated_at: new Date().toISOString() };
    saveToCache(CACHE_KEYS.SUBJECTS, cached);
    return cached[index];
  }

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
  // Demo mode
  if (isDemoMode()) {
    let cached = getFromCache(CACHE_KEYS.SUBJECTS) || [];
    cached = cached.filter(s => s.id !== id);
    saveToCache(CACHE_KEYS.SUBJECTS, cached);
    // Also delete related attendance
    let attendance = getFromCache(CACHE_KEYS.ATTENDANCE) || [];
    attendance = attendance.filter(a => a.subject_id !== id);
    saveToCache(CACHE_KEYS.ATTENDANCE, attendance);
    return;
  }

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
  // Demo mode
  if (isDemoMode()) {
    let cached = getFromCache(CACHE_KEYS.ATTENDANCE) || [];
    const subjects = getFromCache(CACHE_KEYS.SUBJECTS) || [];
    
    // Add subject data to attendance
    cached = cached.map(a => ({
      ...a,
      subjects: subjects.find(s => s.id === a.subject_id) || null
    }));
    
    if (filters.subjectId) {
      cached = cached.filter(a => a.subject_id === filters.subjectId);
    }
    if (filters.startDate) {
      cached = cached.filter(a => a.date >= filters.startDate);
    }
    if (filters.endDate) {
      cached = cached.filter(a => a.date <= filters.endDate);
    }
    if (filters.classType) {
      cached = cached.filter(a => a.class_type === filters.classType);
    }
    
    return cached.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  try {
    const user = await getCurrentUser();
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
    
    // Cache the data
    saveToCache(CACHE_KEYS.ATTENDANCE, data);
    
    return data || [];
  } catch (error) {
    console.error('Error fetching attendance:', error);
    
    // Return cached data if offline
    if (!isOnline()) {
      let cached = getFromCache(CACHE_KEYS.ATTENDANCE);
      if (cached) {
        // Apply filters to cached data
        if (filters.subjectId) {
          cached = cached.filter(a => a.subject_id === filters.subjectId);
        }
        return cached;
      }
    }
    
    throw error;
  }
}

/**
 * Get attendance for a specific subject with stats
 * @param {string} subjectId - Subject ID
 * @returns {Promise<Object>} { records, attended, total, percentage }
 */
export async function getSubjectAttendance(subjectId) {
  const records = await getAttendance({ subjectId });
  
  const attended = records.filter(r => r.is_present).length;
  const total = records.length;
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
 * @param {Object} attendance - { subject_id, date, is_present, class_type, notes }
 * @returns {Promise<Object>}
 */
export async function createAttendance(attendance) {
  // Demo mode
  if (isDemoMode()) {
    const cached = getFromCache(CACHE_KEYS.ATTENDANCE) || [];
    const newRecord = {
      id: generateId(),
      user_id: 'demo_user',
      subject_id: attendance.subject_id,
      date: attendance.date,
      is_present: attendance.is_present,
      class_type: attendance.class_type || 'Lecture',
      notes: attendance.notes || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    cached.push(newRecord);
    saveToCache(CACHE_KEYS.ATTENDANCE, cached);
    return newRecord;
  }

  const user = await getCurrentUser();
  if (!user) throw new Error('Not authenticated');
  
  const { data, error } = await supabase
    .from('attendance')
    .insert({
      user_id: user.id,
      subject_id: attendance.subject_id,
      date: attendance.date,
      is_present: attendance.is_present,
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
  // Demo mode
  if (isDemoMode()) {
    const cached = getFromCache(CACHE_KEYS.ATTENDANCE) || [];
    const index = cached.findIndex(a => a.id === id);
    if (index === -1) throw new Error('Attendance record not found');
    cached[index] = { ...cached[index], ...updates, updated_at: new Date().toISOString() };
    saveToCache(CACHE_KEYS.ATTENDANCE, cached);
    return cached[index];
  }

  const { data, error } = await supabase
    .from('attendance')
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
 * Delete an attendance record
 * @param {string} id - Attendance ID
 * @returns {Promise<void>}
 */
export async function deleteAttendance(id) {
  // Demo mode
  if (isDemoMode()) {
    let cached = getFromCache(CACHE_KEYS.ATTENDANCE) || [];
    cached = cached.filter(a => a.id !== id);
    saveToCache(CACHE_KEYS.ATTENDANCE, cached);
    return;
  }

  const { error } = await supabase
    .from('attendance')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

/**
 * Bulk create attendance records
 * @param {Array} records - Array of attendance records
 * @returns {Promise<Array>}
 */
export async function bulkCreateAttendance(records) {
  // Demo mode
  if (isDemoMode()) {
    const cached = getFromCache(CACHE_KEYS.ATTENDANCE) || [];
    const newRecords = records.map(r => ({
      id: generateId(),
      user_id: 'demo_user',
      ...r,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));
    cached.push(...newRecords);
    saveToCache(CACHE_KEYS.ATTENDANCE, cached);
    return newRecords;
  }

  const user = await getCurrentUser();
  if (!user) throw new Error('Not authenticated');
  
  const recordsWithUser = records.map(r => ({
    ...r,
    user_id: user.id
  }));
  
  const { data, error } = await supabase
    .from('attendance')
    .insert(recordsWithUser)
    .select();
  
  if (error) throw error;
  return data;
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
      a => a.subject_id === subject.id
    );
    
    const attended = subjectRecords.filter(r => r.is_present).length;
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
  const totalAttended = allAttendance.filter(r => r.is_present).length;
  const totalClasses = allAttendance.length;
  const overallPercentage = totalClasses > 0 
    ? Math.round((totalAttended / totalClasses) * 100 * 100) / 100 
    : 0;
  
  // Calculate subjects below required percentage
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
 * @param {number} limit - Number of records to fetch
 * @returns {Promise<Array>}
 */
export async function getRecentAttendance(limit = 10) {
  // Demo mode
  if (isDemoMode()) {
    const attendance = await getAttendance();
    return attendance.slice(0, limit);
  }

  const user = await getCurrentUser();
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
 * @param {string|null} subjectId - Filter by subject (optional)
 * @returns {Promise<string>} CSV string
 */
export async function exportToCSV(subjectId = null) {
  const attendance = await getAttendance(subjectId ? { subjectId } : {});
  
  if (attendance.length === 0) {
    return 'No data to export';
  }
  
  // CSV headers
  const headers = ['Date', 'Subject', 'Class Type', 'Status', 'Notes'];
  
  // CSV rows
  const rows = attendance.map(record => [
    record.date,
    record.subjects?.name || 'Unknown',
    record.class_type,
    record.is_present ? 'Present' : 'Absent',
    `"${(record.notes || '').replace(/"/g, '""')}"`
  ]);
  
  // Combine headers and rows
  const csv = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
  
  return csv;
}

/**
 * Download CSV file
 * @param {string|null} subjectId - Filter by subject (optional)
 * @param {string} filename - Filename for download
 */
export async function downloadCSV(subjectId = null, filename = 'attendance_export.csv') {
  const csv = await exportToCSV(subjectId);
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// =============================================
// SYNC STATUS
// =============================================

/**
 * Get last sync time
 */
export function getLastSyncTime() {
  return getFromCache(CACHE_KEYS.LAST_SYNC);
}

/**
 * Update sync time
 */
export function updateSyncTime() {
  saveToCache(CACHE_KEYS.LAST_SYNC, new Date().toISOString());
}

/**
 * Clear all cached data
 */
export function clearCache() {
  localStorage.removeItem(CACHE_KEYS.SUBJECTS);
  localStorage.removeItem(CACHE_KEYS.ATTENDANCE);
  localStorage.removeItem(CACHE_KEYS.LAST_SYNC);
}
