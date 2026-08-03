/**
 * useAttendance Hook
 * Handles attendance data fetching and operations
 */

import { useState, useEffect, useCallback } from 'react';
import {
  getSubjectsWithStats,
  getAttendance,
  getSubjectAttendance,
  createSubject,
  updateSubject,
  deleteSubject,
  createAttendance,
  updateAttendance,
  deleteAttendance,
  getOverallStats,
  getRecentAttendance,
  downloadCSV
} from '../services/attendanceService';
import { calculateStreaks, calculateByClassType } from '../utils/attendanceCalculator';
import { getCookie } from '../utils/cookieUtils';

export function useAttendance(subjectId = null) {
  const [subjects, setSubjects] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSemester, setSelectedSemester] = useState(() => {
    if (subjectId) return null;
    const saved = getCookie('default_semester');
    if (saved === 'all' || !saved) return null;
    return Number(saved);
  });

  /**
   * Fetch all subjects with stats
   */
  const fetchSubjects = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getSubjectsWithStats(selectedSemester);
      setSubjects(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedSemester]);

  /**
   * Fetch attendance for a subject or all
   */
  const fetchAttendance = useCallback(async (filters = {}) => {
    try {
      setLoading(true);
      
      if (subjectId || filters.subjectId) {
        const data = await getSubjectAttendance(subjectId || filters.subjectId);
        setAttendance(data.records);
        setStats({
          attended: data.attended,
          total: data.total,
          percentage: data.percentage,
          byClassType: calculateByClassType(data.records),
          streaks: calculateStreaks(data.records)
        });
        return data;
      } else {
        const data = await getAttendance(filters);
        setAttendance(data);
        return data;
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  /**
   * Fetch overall stats
   */
  const fetchOverallStats = useCallback(async () => {
    try {
      const data = await getOverallStats();
      setStats(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  /**
   * Add new subject
   */
  const addSubject = async (subjectData) => {
    try {
      setLoading(true);
      const newSubject = await createSubject(subjectData);
      setSubjects(prev => [...prev, { ...newSubject, attended: 0, total: 0, percentage: 0 }]);
      return newSubject;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Edit subject
   */
  const editSubject = async (id, updates) => {
    try {
      setLoading(true);
      const updated = await updateSubject(id, updates);
      setSubjects(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Remove subject
   */
  const removeSubject = async (id) => {
    try {
      setLoading(true);
      await deleteSubject(id);
      setSubjects(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Add attendance record
   */
  const addAttendance = async (attendanceData) => {
    try {
      setLoading(true);
      const newRecord = await createAttendance(attendanceData);
      setAttendance(prev => [newRecord, ...prev]);
      
      // Refresh stats
      if (subjectId) {
        await fetchAttendance();
      }
      
      return newRecord;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Edit attendance record
   */
  const editAttendance = async (id, updates) => {
    try {
      setLoading(true);
      const updated = await updateAttendance(id, updates);
      setAttendance(prev => prev.map(a => a.id === id ? { ...a, ...updated } : a));
      
      // Refresh stats
      if (subjectId) {
        await fetchAttendance();
      }
      
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Remove attendance record
   */
  const removeAttendance = async (id) => {
    try {
      setLoading(true);
      await deleteAttendance(id);
      setAttendance(prev => prev.filter(a => a.id !== id));
      
      // Refresh stats
      if (subjectId) {
        await fetchAttendance();
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Export attendance to CSV
   */
  const exportAttendance = async (filename) => {
    try {
      await downloadCSV(subjectId, filename);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Refresh all data
   */
  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      await fetchSubjects();
      
      if (subjectId) {
        await fetchAttendance();
      } else {
        await fetchOverallStats();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchSubjects, fetchAttendance, fetchOverallStats, subjectId]);

  /**
   * Clear error
   */
  const clearError = () => setError(null);

  // Initial data fetch
  useEffect(() => {
    refresh();
  }, [selectedSemester, subjectId, refresh]);

  return {
    // Data
    subjects,
    attendance,
    stats,
    loading,
    error,
    selectedSemester,
    
    // Actions
    setSelectedSemester,
    fetchSubjects,
    fetchAttendance,
    fetchOverallStats,
    addSubject,
    editSubject,
    removeSubject,
    addAttendance,
    editAttendance,
    removeAttendance,
    exportAttendance,
    refresh,
    clearError
  };
}

/**
 * Hook for recent attendance timeline
 */
export function useRecentAttendance(limit = 10) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getRecentAttendance(limit);
      setRecords(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { records, loading, error, refresh: fetch };
}

export default useAttendance;
