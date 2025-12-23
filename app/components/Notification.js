'use client';

export default function Notification({ message, type, onClose }) {
    return (
        <div className={`notification ${type}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {type === 'success' ? (
                    <span style={{ fontSize: '1.5rem' }}>✓</span>
                ) : (
                    <span style={{ fontSize: '1.5rem' }}>✕</span>
                )}
                <p style={{ flex: 1, margin: 0 }}>{message}</p>
                <button
                    onClick={onClose}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: 'inherit',
                        cursor: 'pointer',
                        fontSize: '1.25rem',
                        opacity: 0.7,
                        transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.opacity = 1}
                    onMouseLeave={(e) => e.target.style.opacity = 0.7}
                >
                    ×
                </button>
            </div>
        </div>
    );
}
