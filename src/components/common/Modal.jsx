/**
 * Modal Component
 * Reusable modal dialog
 */

import { useEffect, useCallback } from 'react';
import Button from './Button';

function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md', // sm, md, lg
  showClose = true,
  closeOnOverlay = true,
  closeOnEscape = true
}) {
  // Handle escape key
  const handleEscape = useCallback((e) => {
    if (e.key === 'Escape' && closeOnEscape) {
      onClose();
    }
  }, [onClose, closeOnEscape]);

  // Handle overlay click
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && closeOnOverlay) {
      onClose();
    }
  };

  // Add/remove event listeners
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  const sizeClass = {
    sm: 'modal--sm',
    md: '',
    lg: 'modal--lg'
  }[size];

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className={`modal ${sizeClass}`} role="dialog" aria-modal="true">
        {showClose && (
          <button 
            className="modal__close" 
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        )}
        
        {(title || description) && (
          <div className="modal__header">
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
        )}
        
        <div className="modal__body">
          {children}
        </div>
        
        {footer && (
          <div className="modal__footer modal__footer--right">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Confirm Modal - specialized modal for confirmations
 */
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button 
            variant={variant} 
            onClick={onConfirm}
            loading={loading}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{message}</p>
    </Modal>
  );
}

export default Modal;
