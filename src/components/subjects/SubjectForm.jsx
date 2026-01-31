/**
 * SubjectForm Component
 * Form for adding/editing subjects
 */

import { useState, useEffect } from 'react';
import Button from '../common/Button';
import { getSemesterOptions } from '../../utils/dateUtils';

const DEFAULT_CLASS_TYPES = ['Lecture', 'Tutorial', 'Practical'];

function SubjectForm({
  initialData = null,
  onSubmit,
  onCancel,
  loading = false
}) {
  const [formData, setFormData] = useState({
    name: '',
    semester: 1,
    required_percentage: 85,
    class_types: [...DEFAULT_CLASS_TYPES]
  });
  
  const [newClassType, setNewClassType] = useState('');
  const [errors, setErrors] = useState({});

  // Populate form if editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        semester: initialData.semester || 1,
        required_percentage: initialData.required_percentage || 85,
        class_types: initialData.class_types || [...DEFAULT_CLASS_TYPES]
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'semester' || name === 'required_percentage' 
        ? Number(value) 
        : value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleAddClassType = () => {
    const type = newClassType.trim();
    if (!type) return;
    
    if (formData.class_types.includes(type)) {
      setErrors(prev => ({ ...prev, classType: 'This class type already exists' }));
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      class_types: [...prev.class_types, type]
    }));
    setNewClassType('');
    setErrors(prev => ({ ...prev, classType: null }));
  };

  const handleRemoveClassType = (typeToRemove) => {
    if (formData.class_types.length <= 1) {
      setErrors(prev => ({ ...prev, classType: 'Must have at least one class type' }));
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      class_types: prev.class_types.filter(t => t !== typeToRemove)
    }));
  };

  const handleEditClassType = (index, newValue) => {
    const newTypes = [...formData.class_types];
    newTypes[index] = newValue;
    setFormData(prev => ({
      ...prev,
      class_types: newTypes
    }));
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Subject name is required';
    }
    
    if (formData.required_percentage < 1 || formData.required_percentage > 100) {
      newErrors.required_percentage = 'Must be between 1 and 100';
    }
    
    if (formData.class_types.length === 0) {
      newErrors.classType = 'At least one class type is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    const data = {
      ...formData,
      name: formData.name.trim()
    };
    
    // If editing, include the ID
    if (initialData?.id) {
      data.id = initialData.id;
    }
    
    onSubmit(data);
  };

  const semesterOptions = getSemesterOptions();

  return (
    <form className="subject-form" onSubmit={handleSubmit}>
      {/* Subject Name */}
      <div className="subject-form__group">
        <label htmlFor="name">Subject Name *</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g., Data Structures"
          className={errors.name ? 'error' : ''}
        />
        {errors.name && (
          <small style={{ color: 'var(--color-danger)' }}>{errors.name}</small>
        )}
      </div>
      
      {/* Semester */}
      <div className="subject-form__group">
        <label htmlFor="semester">Semester</label>
        <select
          id="semester"
          name="semester"
          value={formData.semester}
          onChange={handleChange}
        >
          {semesterOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      
      {/* Required Percentage */}
      <div className="subject-form__group">
        <label htmlFor="required_percentage">Required Attendance (%)</label>
        <input
          type="number"
          id="required_percentage"
          name="required_percentage"
          value={formData.required_percentage}
          onChange={handleChange}
          min={1}
          max={100}
          className={errors.required_percentage ? 'error' : ''}
        />
        {errors.required_percentage && (
          <small style={{ color: 'var(--color-danger)' }}>{errors.required_percentage}</small>
        )}
      </div>
      
      {/* Class Types */}
      <div className="subject-form__class-types">
        <div className="class-types-header">
          <label>Class Types</label>
        </div>
        
        {formData.class_types.map((type, index) => (
          <div key={index} className="class-type-item">
            <input
              type="text"
              value={type}
              onChange={(e) => handleEditClassType(index, e.target.value)}
            />
            <button
              type="button"
              onClick={() => handleRemoveClassType(type)}
              title="Remove"
            >
              ✕
            </button>
          </div>
        ))}
        
        {/* Add new class type */}
        <div className="class-type-item">
          <input
            type="text"
            value={newClassType}
            onChange={(e) => setNewClassType(e.target.value)}
            placeholder="Add custom type..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddClassType();
              }
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleAddClassType}
          >
            + Add
          </Button>
        </div>
        
        {errors.classType && (
          <small style={{ color: 'var(--color-danger)' }}>{errors.classType}</small>
        )}
      </div>
      
      {/* Actions */}
      <div className="subject-form__actions">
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
          {initialData ? 'Update' : 'Create'} Subject
        </Button>
      </div>
    </form>
  );
}

export default SubjectForm;
