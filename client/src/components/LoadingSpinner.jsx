import React from 'react';

export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-secondary">
      <div className="spinner-border mb-3" style={{ color: 'var(--im-accent)' }} role="status">
        <span className="visually-hidden">{text}</span>
      </div>
      <div className="small">{text}</div>
    </div>
  );
}
