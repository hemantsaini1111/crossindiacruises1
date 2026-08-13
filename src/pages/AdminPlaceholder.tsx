import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface AdminPlaceholderProps {
    title: string;
}

const AdminPlaceholder: React.FC<AdminPlaceholderProps> = ({ title }) => {
    const navigate = useNavigate();

    return (
        <div style={{ padding: '80px 40px', textAlign: 'center' }}>
            <h1 style={{ fontSize: '32px', marginBottom: '16px', color: '#1e293b' }}>{title}</h1>
            <p style={{ color: '#64748b', marginBottom: '32px' }}>This section is currently under development. Check back soon!</p>
            <button
                onClick={() => navigate(-1)}
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 24px',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600'
                }}
            >
                <ArrowLeft size={18} />
                Go Back
            </button>
        </div>
    );
};

export default AdminPlaceholder;
