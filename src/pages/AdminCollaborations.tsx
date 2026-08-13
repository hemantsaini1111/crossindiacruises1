import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, RefreshCw, Trash2, Mail, Phone, Building2, Calendar, Eye } from 'lucide-react';
import { collaborationService } from '../services/collaborationService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import type { CollaborationSubmissionRow, CollaborationStatus } from '../services/collaborationService';
import './BlogManage.css';

const AdminCollaborations: React.FC = () => {
    const navigate = useNavigate();
    const [submissions, setSubmissions] = useState<CollaborationSubmissionRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadSubmissions();
    }, []);

    const loadSubmissions = async () => {
        setLoading(true);
        setError(null);

        const result = await collaborationService.getAll(supabaseAdmin);
        if (result.error) {
            setError(result.error);
        } else {
            setSubmissions(result.data || []);
        }
        setLoading(false);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this submission? This action cannot be undone.')) {
            return;
        }

        setDeletingId(id);
        setError(null);

        try {
            const result = await collaborationService.delete(id, supabaseAdmin);

            if (result.error) {
                setError(result.error);
                setDeletingId(null);
                return;
            }

            await loadSubmissions();
            setDeletingId(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete submission');
            setDeletingId(null);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleStatusUpdate = async (id: number, newStatus: CollaborationStatus) => {
        setUpdatingStatusId(id);
        setError(null);

        try {
            const result = await collaborationService.updateStatus(id, newStatus, supabaseAdmin);

            if (result.error) {
                setError(result.error);
                setUpdatingStatusId(null);
                return;
            }

            // Update the local state
            setSubmissions(prev => prev.map(sub => sub.id === id ? result.data! : sub));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update status');
        } finally {
            setUpdatingStatusId(null);
        }
    };

    const getStatusColor = (status?: CollaborationStatus) => {
        switch (status) {
            case 'approved':
                return '#10b981'; // green
            case 'not_qualified':
                return '#ef4444'; // red
            case 'on_hold':
                return '#f59e0b'; // amber
            default:
                return '#6b7280'; // gray
        }
    };

    const getStatusLabel = (status?: CollaborationStatus) => {
        switch (status) {
            case 'approved':
                return 'Approved';
            case 'not_qualified':
                return 'Not Qualified';
            case 'on_hold':
                return 'On Hold';
            default:
                return 'On Hold';
        }
    };

    if (loading && submissions.length === 0) {
        return (
            <div className="loading-container">
                <Loader2 className="spinner" size={32} />
                <p>Loading submissions...</p>
            </div>
        );
    }

    return (
        <div className="blog-manage-wrapper">
            <div className="blog-manage-container">
                <div className="blog-manage-header">
                    <div>
                        <h1>Collaboration Submissions</h1>
                        <p>View and manage collaboration form submissions</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            onClick={loadSubmissions}
                            className="btn btn-secondary"
                            disabled={loading}
                        >
                            <RefreshCw size={18} />
                            Refresh
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="alert alert-error">
                        <AlertCircle size={20} />
                        <span>{error}</span>
                    </div>
                )}

                {submissions.length === 0 ? (
                    <div className="empty-state">
                        <p>No submissions yet.</p>
                    </div>
                ) : (
                    <div className="blogs-table-container">
                        <table className="blogs-table">
                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Contact</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Operator Type</th>
                                    <th>GST Status</th>
                                    <th>Status</th>
                                    <th>Regions</th>
                                    <th>Submitted</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {submissions.map((submission) => (
                                    <tr key={submission.id}>
                                        <td data-label="Company">
                                            <div className="table-title">
                                                <Building2 size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                                {submission.company_name}
                                            </div>
                                            <div className="table-excerpt" style={{ fontSize: '0.85rem', marginTop: '4px' }}>
                                                {submission.vessel_types} • {submission.passenger_capacity}
                                            </div>
                                        </td>
                                        <td data-label="Contact">
                                            <div>{submission.contact_name}</div>
                                            <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '4px' }}>
                                                {submission.designation}
                                            </div>
                                        </td>
                                        <td data-label="Email">
                                            <a href={`mailto:${submission.email}`} style={{ color: '#3b82f6', textDecoration: 'none' }}>
                                                <Mail size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                                {submission.email}
                                            </a>
                                        </td>
                                        <td data-label="Phone">
                                            <a href={`tel:${submission.phone}`} style={{ color: '#3b82f6', textDecoration: 'none' }}>
                                                <Phone size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                                {submission.phone}
                                            </a>
                                        </td>
                                        <td data-label="Operator Type">
                                            <span className="category-badge">{submission.operator_type}</span>
                                        </td>
                                        <td data-label="GST Status">
                                            {submission.gst_status ? (
                                                <span className="category-badge" style={{ backgroundColor: '#3b82f6', color: 'white' }}>
                                                    {submission.gst_status}
                                                </span>
                                            ) : (
                                                <span style={{ color: '#6b7280', fontStyle: 'italic', fontSize: '0.85rem' }}>Not provided</span>
                                            )}
                                        </td>
                                        <td data-label="Status">
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                <span 
                                                    className="category-badge" 
                                                    style={{ 
                                                        backgroundColor: getStatusColor(submission.status || 'on_hold'),
                                                        color: 'white',
                                                        fontSize: '0.75rem',
                                                        padding: '4px 8px',
                                                        display: 'inline-block',
                                                        width: 'fit-content'
                                                    }}
                                                >
                                                    {getStatusLabel(submission.status || 'on_hold')}
                                                </span>
                                                <select
                                                    value={submission.status || 'on_hold'}
                                                    onChange={(e) => handleStatusUpdate(submission.id, e.target.value as CollaborationStatus)}
                                                    disabled={updatingStatusId === submission.id}
                                                    onClick={(e) => e.stopPropagation()}
                                                    style={{
                                                        padding: '4px 8px',
                                                        borderRadius: '4px',
                                                        border: '1px solid #d1d5db',
                                                        fontSize: '0.75rem',
                                                        cursor: updatingStatusId === submission.id ? 'not-allowed' : 'pointer',
                                                        opacity: updatingStatusId === submission.id ? 0.6 : 1,
                                                        width: '100%',
                                                        maxWidth: '150px'
                                                    }}
                                                >
                                                    <option value="on_hold">On Hold</option>
                                                    <option value="approved">Approved</option>
                                                    <option value="not_qualified">Not Qualified</option>
                                                </select>
                                                {updatingStatusId === submission.id && (
                                                    <Loader2 className="spinner" size={12} style={{ display: 'inline-block', marginTop: '4px' }} />
                                                )}
                                            </div>
                                        </td>
                                        <td data-label="Regions">
                                            <div style={{ fontSize: '0.9rem' }}>{submission.operating_regions}</div>
                                        </td>
                                        <td data-label="Submitted">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                                                <Calendar size={14} />
                                                {formatDate(submission.created_at)}
                                            </div>
                                        </td>
                                        <td className="table-actions-cell" data-label="Actions">
                                            <div className="table-actions">
                                                <button
                                                    onClick={() => navigate(`/admin/collaborations/${submission.id}`)}
                                                    className="action-btn view-btn"
                                                    title="View Details"
                                                >
                                                    <Eye size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(submission.id)}
                                                    className="action-btn delete-btn"
                                                    title="Delete"
                                                    disabled={deletingId === submission.id}
                                                >
                                                    {deletingId === submission.id ? (
                                                        <Loader2 className="spinner" size={16} />
                                                    ) : (
                                                        <Trash2 size={16} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminCollaborations;
