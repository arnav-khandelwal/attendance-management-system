/**
 * AttendanceList Component
 * Displays list of attendance records with filtering
 */

import { useState, useMemo } from 'react';
import { 
  FiDownload, FiEdit2, FiTrash2, FiCheck, FiX, FiPause,
  FiChevronLeft, FiChevronRight, FiList 
} from 'react-icons/fi';
import Button from '../common/Button';
import Modal, { ConfirmModal } from '../common/Modal';
import AttendanceForm from './AttendanceForm';
import { formatDate, getRelativeTime, getDayName } from '../../utils/dateUtils';

// Helper to normalize record status
function getRecordStatus(record) {
  if (record.status) return record.status;
  return record.is_present ? 'present' : 'absent';
}

function AttendanceList({
  records = [],
  classTypes = ['Lecture', 'Tutorial', 'Practical'],
  subjectId,
  onEdit,
  onDelete,
  onExport,
  loading = false
}) {
  const [filters, setFilters] = useState({
    classType: '',
    status: '', // 'present', 'absent', ''
    dateRange: '' // 'week', 'month', ''
  });
  const [editingRecord, setEditingRecord] = useState(null);
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // Apply filters
  const filteredRecords = useMemo(() => {
    let result = [...records];
    
    // Filter by class type
    if (filters.classType) {
      result = result.filter(r => r.class_type === filters.classType);
    }
    
    // Filter by status
    if (filters.status) {
      result = result.filter(r => getRecordStatus(r) === filters.status);
    }
    
    // Filter by date range
    if (filters.dateRange) {
      const now = new Date();
      let startDate;
      
      if (filters.dateRange === 'week') {
        startDate = new Date(now.setDate(now.getDate() - 7));
      } else if (filters.dateRange === 'month') {
        startDate = new Date(now.setMonth(now.getMonth() - 1));
      }
      
      if (startDate) {
        result = result.filter(r => new Date(r.date) >= startDate);
      }
    }
    
    return result;
  }, [records, filters]);

  // Pagination
  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage);
  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
  };

  const handleEditSubmit = async (data) => {
    await onEdit(editingRecord.id, data);
    setEditingRecord(null);
  };

  const handleDelete = async () => {
    await onDelete(deletingRecord.id);
    setDeletingRecord(null);
  };

  return (
    <div className="attendance-list">
      <div className="attendance-list__header">
        <h2>Attendance Records</h2>
        <div className="attendance-list__actions">
          {onExport && (
            <Button variant="outline" onClick={onExport} size="sm">
              <FiDownload /> Export CSV
            </Button>
          )}
        </div>
      </div>
      
      {/* Filters */}
      <div className="attendance-list__filters">
        <select
          value={filters.classType}
          onChange={(e) => handleFilterChange('classType', e.target.value)}
        >
          <option value="">All Types</option>
          {classTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
        
        <select
          value={filters.status}
          onChange={(e) => handleFilterChange('status', e.target.value)}
        >
          <option value="">All Status</option>
          <option value="present">Present</option>
          <option value="absent">Absent</option>
          <option value="cancelled">Cancelled</option>
        </select>
        
        <select
          value={filters.dateRange}
          onChange={(e) => handleFilterChange('dateRange', e.target.value)}
        >
          <option value="">All Time</option>
          <option value="week">Last 7 Days</option>
          <option value="month">Last Month</option>
        </select>
      </div>
      
      {/* Records Table */}
      {paginatedRecords.length > 0 ? (
        <>
          <div className="attendance-list__table-wrapper">
            <table className="attendance-list__table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Day</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRecords.map(record => (
                  <tr key={record.id}>
                    <td>
                      <div>
                        <strong>{formatDate(record.date, 'short')}</strong>
                        <br />
                        <small style={{ color: 'var(--text-muted)' }}>
                          {getRelativeTime(record.date)}
                        </small>
                      </div>
                    </td>
                    <td>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {getDayName(record.date)}
                      </span>
                    </td>
                    <td>{record.class_type}</td>
                    <td>
                      <span className={`attendance-list__status attendance-list__status--${getRecordStatus(record)}`}>
                        {getRecordStatus(record) === 'present' && <><FiCheck /> Present</>}
                        {getRecordStatus(record) === 'absent' && <><FiX /> Absent</>}
                        {getRecordStatus(record) === 'cancelled' && <><FiPause /> Cancelled</>}
                      </span>
                    </td>
                    <td>
                      <span className="attendance-list__notes">
                        {record.notes || '-'}
                      </span>
                    </td>
                    <td>
                      <div className="attendance-list__actions">
                        <button 
                          onClick={() => handleEdit(record)}
                          title="Edit"
                      >
                        <FiEdit2 />
                      </button>
                      <button 
                        onClick={() => setDeletingRecord(record)}
                        title="Delete"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="attendance-list__pagination">
              <span className="pagination-info">
                Showing {(currentPage - 1) * recordsPerPage + 1} to{' '}
                {Math.min(currentPage * recordsPerPage, filteredRecords.length)} of{' '}
                {filteredRecords.length} records
              </span>
              <div className="pagination-buttons">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                >
                  <FiChevronLeft /> Prev
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                >
                  Next <FiChevronRight />
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="attendance-list__empty">
          <div className="icon"><FiList /></div>
          <h3>No Records Found</h3>
          <p>
            {records.length === 0 
              ? "You haven't marked any attendance yet."
              : "No records match your filters."}
          </p>
        </div>
      )}
      
      {/* Edit Modal */}
      <Modal
        isOpen={!!editingRecord}
        onClose={() => setEditingRecord(null)}
        title="Edit Attendance"
      >
        {editingRecord && (
          <AttendanceForm
            subjectId={subjectId}
            classTypes={classTypes}
            initialData={editingRecord}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditingRecord(null)}
            loading={loading}
          />
        )}
      </Modal>
      
      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!deletingRecord}
        onClose={() => setDeletingRecord(null)}
        onConfirm={handleDelete}
        title="Delete Attendance Record"
        message={`Are you sure you want to delete this ${deletingRecord?.class_type || 'attendance'} record from ${deletingRecord?.date ? formatDate(deletingRecord.date) : 'this date'}?`}
        confirmText="Delete"
        loading={loading}
      />
    </div>
  );
}

export default AttendanceList;
