import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
    ChevronLeft, Loader2, AlertCircle, Mail, Phone, Building2, Calendar, 
    Copy, Check, Ship, MapPin, FileText, Handshake, Trash2, ArrowLeft 
} from 'lucide-react';
import { collaborationService } from '../services/collaborationService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import type { CollaborationSubmissionRow, CollaborationStatus } from '../services/collaborationService';
import './AdminCollaborationDetail.css';

const AdminCollaborationDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [submission, setSubmission] = useState<CollaborationSubmissionRow | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    useEffect(() => {
        if (id) {
            loadSubmission(Number(id));
        }
    }, [id]);

    const loadSubmission = async (submissionId: number) => {
        setLoading(true);
        setError(null);

        try {
            const result = await collaborationService.getById(submissionId, supabaseAdmin);
            if (result.error) {
                setError(result.error);
            } else if (result.data) {
                setSubmission(result.data);
            } else {
                setError('Submission not found');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load submission';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!submission) return;
        
        if (!confirm('Are you sure you want to delete this submission? This action cannot be undone.')) {
            return;
        }

        setDeleting(true);
        setError(null);

        try {
            const result = await collaborationService.delete(submission.id, supabaseAdmin);

            if (result.error) {
                setError(result.error);
                setDeleting(false);
                return;
            }

            navigate('/admin/collaborations');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete submission');
            setDeleting(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const copyToClipboard = async (text: string, field: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedField(field);
            setTimeout(() => setCopiedField(null), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleStatusUpdate = async (newStatus: CollaborationStatus) => {
        if (!submission) return;

        setUpdatingStatus(true);
        setError(null);

        try {
            const result = await collaborationService.updateStatus(submission.id, newStatus, supabaseAdmin);

            if (result.error) {
                setError(result.error);
                setUpdatingStatus(false);
                return;
            }

            if (result.data) {
                setSubmission(result.data);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update status');
        } finally {
            setUpdatingStatus(false);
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

    if (loading) {
        return (
            <div className="loading-container">
                <Loader2 className="spinner" size={32} />
                <p>Loading submission details...</p>
            </div>
        );
    }

    if (error || !submission) {
        return (
            <div className="collaboration-detail-wrapper">
                <div className="collaboration-detail-container">
                    <div className="collaboration-detail-header">
                        <Link to="/admin/collaborations" className="back-link">
                            <ArrowLeft size={20} />
                            Back to Submissions
                        </Link>
                    </div>
                    <div className="alert alert-error">
                        <AlertCircle size={20} />
                        <span>{error || 'Submission not found'}</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="collaboration-detail-wrapper">
            <div className="collaboration-detail-container">
                {/* Header */}
                <div className="collaboration-detail-header">
                    <Link to="/admin/collaborations" className="back-link">
                        <ChevronLeft size={20} />
                        Back to Submissions
                    </Link>
                    <div className="collaboration-detail-header-actions">
                        <button
                            onClick={() => {
                                window.location.href = `mailto:${submission.email}?subject=Re: Collaboration Inquiry - ${submission.company_name}`;
                            }}
                            className="action-btn-primary"
                        >
                            <Mail size={18} />
                            Send Email
                        </button>
                        <button
                            onClick={handleDelete}
                            className="action-btn-danger"
                            disabled={deleting}
                        >
                            {deleting ? (
                                <Loader2 className="spinner" size={18} />
                            ) : (
                                <Trash2 size={18} />
                            )}
                            Delete
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="alert alert-error">
                        <AlertCircle size={20} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Main Content */}
                <div className="collaboration-detail-content">
                    {/* Title Section */}
                    <div className="collaboration-detail-title-section">
                        <div>
                            <h1>
                                <Building2 size={32} style={{ marginRight: '16px', verticalAlign: 'middle' }} />
                                {submission.company_name}
                            </h1>
                            <p className="collaboration-detail-subtitle">
                                <Calendar size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                Submitted on {formatDate(submission.created_at)}
                            </p>
                        </div>
                        <div className="collaboration-detail-badge">
                            <span className="category-badge">{submission.operator_type}</span>
                        </div>
                    </div>

                    {/* Status Section */}
                    <div className="collaboration-detail-section">
                        <h2 className="collaboration-section-title">
                            Status
                        </h2>
                        <div className="collaboration-detail-grid">
                            <div className="collaboration-detail-item">
                                <label>Current Status</label>
                                <div className="collaboration-detail-value" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <span 
                                        className="category-badge" 
                                        style={{ 
                                            backgroundColor: getStatusColor(submission.status || 'on_hold'),
                                            color: 'white',
                                            padding: '6px 12px',
                                            borderRadius: '6px'
                                        }}
                                    >
                                        {getStatusLabel(submission.status || 'on_hold')}
                                    </span>
                                </div>
                            </div>
                            <div className="collaboration-detail-item">
                                <label>Update Status</label>
                                <div className="collaboration-detail-value">
                                    <select
                                        value={submission.status || 'on_hold'}
                                        onChange={(e) => handleStatusUpdate(e.target.value as CollaborationStatus)}
                                        disabled={updatingStatus}
                                        style={{
                                            padding: '8px 12px',
                                            borderRadius: '6px',
                                            border: '1px solid #d1d5db',
                                            fontSize: '14px',
                                            minWidth: '200px',
                                            cursor: updatingStatus ? 'not-allowed' : 'pointer',
                                            opacity: updatingStatus ? 0.6 : 1
                                        }}
                                    >
                                        <option value="on_hold">On Hold</option>
                                        <option value="approved">Approved</option>
                                        <option value="not_qualified">Not Qualified</option>
                                    </select>
                                    {updatingStatus && (
                                        <Loader2 className="spinner" size={16} style={{ marginLeft: '8px', display: 'inline-block' }} />
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Company & Contact Section */}
                    <div className="collaboration-detail-section">
                        <h2 className="collaboration-section-title">
                            <Building2 size={20} />
                            Company & Contact Information
                        </h2>
                        <div className="collaboration-detail-grid">
                            <div className="collaboration-detail-item">
                                <label>Company Name</label>
                                <div className="collaboration-detail-value">
                                    {submission.company_name}
                                    <button
                                        onClick={() => copyToClipboard(submission.company_name, 'company')}
                                        className="copy-btn"
                                        title="Copy"
                                    >
                                        {copiedField === 'company' ? <Check size={14} /> : <Copy size={14} />}
                                    </button>
                                </div>
                            </div>
                            <div className="collaboration-detail-item">
                                <label>Operator Type</label>
                                <div className="collaboration-detail-value">
                                    <span className="category-badge">{submission.operator_type}</span>
                                </div>
                            </div>
                            <div className="collaboration-detail-item">
                                <label>Contact Person</label>
                                <div className="collaboration-detail-value">
                                    {submission.contact_name}
                                    <button
                                        onClick={() => copyToClipboard(submission.contact_name, 'contact')}
                                        className="copy-btn"
                                        title="Copy"
                                    >
                                        {copiedField === 'contact' ? <Check size={14} /> : <Copy size={14} />}
                                    </button>
                                </div>
                            </div>
                            <div className="collaboration-detail-item">
                                <label>Designation</label>
                                <div className="collaboration-detail-value">
                                    {submission.designation}
                                </div>
                            </div>
                            <div className="collaboration-detail-item">
                                <label>Email</label>
                                <div className="collaboration-detail-value">
                                    <a href={`mailto:${submission.email}`} className="collaboration-link">
                                        <Mail size={16} />
                                        {submission.email}
                                    </a>
                                    <button
                                        onClick={() => copyToClipboard(submission.email, 'email')}
                                        className="copy-btn"
                                        title="Copy Email"
                                    >
                                        {copiedField === 'email' ? <Check size={14} /> : <Copy size={14} />}
                                    </button>
                                </div>
                            </div>
                            <div className="collaboration-detail-item">
                                <label>Phone</label>
                                <div className="collaboration-detail-value">
                                    <a href={`tel:${submission.phone}`} className="collaboration-link">
                                        <Phone size={16} />
                                        {submission.phone}
                                    </a>
                                    <button
                                        onClick={() => copyToClipboard(submission.phone, 'phone')}
                                        className="copy-btn"
                                        title="Copy Phone"
                                    >
                                        {copiedField === 'phone' ? <Check size={14} /> : <Copy size={14} />}
                                    </button>
                                </div>
                            </div>
                            <div className="collaboration-detail-item">
                                <label>GST Number Status</label>
                                <div className="collaboration-detail-value">
                                    {submission.gst_status ? (
                                        <span className="category-badge" style={{ backgroundColor: '#3b82f6', color: 'white' }}>
                                            {submission.gst_status}
                                        </span>
                                    ) : (
                                        <span style={{ color: '#6b7280', fontStyle: 'italic' }}>Not provided</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Operations Section */}
                    <div className="collaboration-detail-section">
                        <h2 className="collaboration-section-title">
                            <Ship size={20} />
                            Operations Details
                        </h2>
                        <div className="collaboration-detail-grid">
                            <div className="collaboration-detail-item full-width">
                                <label>Operating Regions</label>
                                <div className="collaboration-detail-value">
                                    <MapPin size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                    {submission.operating_regions}
                                </div>
                            </div>
                            <div className="collaboration-detail-item">
                                <label>Vessel Types</label>
                                <div className="collaboration-detail-value">
                                    {submission.vessel_types}
                                </div>
                            </div>
                            <div className="collaboration-detail-item">
                                <label>Passenger Capacity</label>
                                <div className="collaboration-detail-value">
                                    {submission.passenger_capacity}
                                </div>
                            </div>
                            <div className="collaboration-detail-item full-width">
                                <label>Cruise Durations</label>
                                <div className="collaboration-detail-value">
                                    <div className="collaboration-tags">
                                        {submission.cruise_durations.map((duration, idx) => (
                                            <span key={idx} className="collaboration-tag">{duration}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            {submission.custom_duration && (
                                <div className="collaboration-detail-item full-width">
                                    <label>Custom Duration Details</label>
                                    <div className="collaboration-detail-value">
                                        {submission.custom_duration}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Collaboration Interest Section */}
                    <div className="collaboration-detail-section">
                        <h2 className="collaboration-section-title">
                            <Handshake size={20} />
                            Collaboration Interest
                        </h2>
                        <div className="collaboration-detail-grid">
                            <div className="collaboration-detail-item full-width">
                                <label>Nature of Collaboration</label>
                                <div className="collaboration-detail-value">
                                    <div className="collaboration-tags">
                                        {submission.collaboration_nature.map((nature, idx) => (
                                            <span key={idx} className="collaboration-tag collaboration-tag-primary">{nature}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Proposal Section */}
                    {submission.proposal && (
                        <div className="collaboration-detail-section">
                            <h2 className="collaboration-section-title">
                                <FileText size={20} />
                                Additional Proposal
                            </h2>
                            <div className="collaboration-detail-item full-width">
                                <div className="collaboration-proposal">
                                    {submission.proposal}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Agreement Badge */}
                    <div className="collaboration-detail-section">
                        <div className="collaboration-agreement-badge">
                            <Check size={16} />
                            Terms and verification process agreed
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminCollaborationDetail;
