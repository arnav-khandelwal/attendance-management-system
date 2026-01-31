/**
 * AttendanceForm Component
 * Form for adding/editing attendance records
 */

import { useState, useEffect } from 'react';
import Button from '../common/Button';
import { getToday } from '../../utils/dateUtils';

function AttendanceForm({
  subjectId,
  classTypes = ['Lecture', 'Tutorial', 'Practical'],
  initialData = null,
  onSubmit,
  onCancel,
  loading = false
}) {
  const [formData, setFormData] = useState({
    date: getToday(),
    is_present: true,
    class_type: classTypes[0] || 'Lecture',
    notes: ''
  });

  // Populate form if editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        date: initialData.date || getToday(),
        is_present: initialData.is_present ?? true,
        class_type: initialData.class_type || classTypes[0] || 'Lecture',
        notes: initialData.notes || ''
      });
    }
  }, [initialData, classTypes]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleStatusChange = (isPresent) => {
    setFormData(prev => ({ ...prev, is_present: isPresent }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const data = {
      ...formData,
      subject_id: subjectId
    };
    
    // If editing, include the ID
    if (initialData?.id) {
      data.id = initialData.id;
    }
    
    onSubmit(data);
  };

  return (
    <form className="attendance-form" onSubmit={handleSubmit}>
      <h3 className="attendance-form__title">
        {initialData ? 'Edit Attendance' : 'Mark Attendance'}
      </h3>
      
      {/* Date Input */}
      <div className="attendance-form__group">
        <label htmlFor="date">Date</label>
        <input
          type="date"
          id="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          max={getToday()}
          required
        />
      </div>
      
      {/* Class Type */}
      <div className="attendance-form__group">
        <label htmlFor="class_type">Class Type</label>
        <select
          id="class_type"
          name="class_type"
          value={formData.class_type}
          onChange={handleChange}
          required
        >
          {classTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>
      
      {/* Present/Absent Toggle */}
      <div className="attendance-form__group">
        <label>Status</label>
        <div className="attendance-form__status-toggle">
          <button
            type="button"
            className={`present ${formData.is_present ? 'active' : ''}`}
            onClick={() => handleStatusChange(true)}
          >
            ✓ Present
          </button>
          <button
            type="button"
            className={`absent ${!formData.is_present ? 'active' : ''}`}
            onClick={() => handleStatusChange(false)}
          >
            ✕ Absent
          </button>
        </div>
      </div>
      
      {/* Notes */}
      <div className="attendance-form__group">
        <label htmlFor="notes">Notes (Optional)</label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Add any notes about this class..."
          rows={3}
        />
      </div>
      
      {/* Actions */}
      <div className="attendance-form__actions">
        {onCancel && (
          <Button 
            type="button" 
            variant="ghost" 
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
        )}
        <Button 
          type="submit" 
          variant="primary"
          loading={loading}
        >
          {initialData ? 'Update' : 'Save'} Attendance
        </Button>
      </div>
    </form>
  );
}

export default AttendanceForm;
