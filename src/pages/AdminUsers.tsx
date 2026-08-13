
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Search,
    Loader2,
    Mail,
    Phone,
    MapPin,
    User,
    Shield,
    Pencil,
    Ban,
    Trash2,
    X,
    AlertTriangle,
    ShieldCheck,
    Crown,
    Filter,
    Eye
} from 'lucide-react';
import { profileService } from '../services/profileService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import { sailpassService } from '../services/sailpassService';
import type { UserProfile } from '../types/profile';
import './AdminUsers.css';

interface UserWithMembership extends UserProfile {
    membershipTier?: string | null;
    memberId?: string | null;
    membershipId?: string | null;
    hasMembership?: boolean;
}

const AdminUsers: React.FC = () => {
    const [users, setUsers] = useState<UserWithMembership[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<UserWithMembership[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [membershipFilter, setMembershipFilter] = useState<'all' | 'premium' | 'normal'>('all');

    const loadUsers = async () => {
        setLoading(true);
        // Load all profiles
        const { data: profiles, error: profileError } = await profileService.getAll(supabaseAdmin);

        if (profileError) {
            console.error('Error loading users:', profileError);
        } else {
            // Load all active memberships in one call to avoid N+1 problem
            const { data: memberships, error: membershipError } = await sailpassService.getAllActiveMemberships(supabaseAdmin);

            if (membershipError) {
                console.error('Error loading memberships:', membershipError);
            }

            // Create a map for quick membership lookup
            const membershipMap = new Map();
            (memberships || []).forEach(m => {
                membershipMap.set(m.user_id, m);
            });

            const usersWithMembership = (profiles || []).map(user => {
                const memberData = membershipMap.get(user.id);

                // Better name fetching logic: Profile > Membership Primary Name > Email
                let displayName = user.fullName;
                if (!displayName || displayName === 'No Name') {
                    if (memberData?.primary_name) {
                        displayName = memberData.primary_name;
                    } else if (user.email) {
                        const emailName = user.email.split('@')[0];
                        displayName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
                    }
                }

                return {
                    ...user,
                    fullName: displayName || 'No Name',
                    hasMembership: !!memberData,
                    membershipTier: memberData?.tier || null,
                    memberId: memberData?.member_id || null,
                    membershipId: memberData?.id || null
                };
            });

            setUsers(usersWithMembership);
            setFilteredUsers(usersWithMembership);
        }
        setLoading(false);
    };

    const filterUsers = React.useCallback(() => {
        let result = [...users];

        // Apply membership filter
        if (membershipFilter === 'premium') {
            result = result.filter(u => u.hasMembership === true);
        } else if (membershipFilter === 'normal') {
            result = result.filter(u => !u.hasMembership);
        }

        // Apply search filter
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            result = result.filter(u =>
                (u.fullName && u.fullName.toLowerCase().includes(lowerTerm)) ||
                (u.email && u.email.toLowerCase().includes(lowerTerm)) ||
                (u.phoneNumber && u.phoneNumber.includes(lowerTerm)) ||
                (u.memberId && u.memberId.toLowerCase().includes(lowerTerm))
            );
        }

        setFilteredUsers(result);
    }, [users, searchTerm, membershipFilter]);

    useEffect(() => {
        loadUsers();
    }, []);

    useEffect(() => {
        filterUsers();
    }, [filterUsers]);

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';

        try {
            // Parse YYYY-MM-DD format manually to avoid timezone issues
            const dateMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);
            if (dateMatch) {
                const year = parseInt(dateMatch[1], 10);
                const month = parseInt(dateMatch[2], 10) - 1; // Month is 0-indexed
                const day = parseInt(dateMatch[3], 10);

                // Create date in local timezone
                const date = new Date(year, month, day);

                if (isNaN(date.getTime())) {
                    return dateString;
                }

                return date.toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });
            }

            // Fallback for other formats (including timestamps)
            const date = new Date(dateString);
            if (isNaN(date.getTime())) {
                return dateString;
            }

            return date.toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    // --- Action Handlers ---

    const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
    const [editFormData, setEditFormData] = useState<Partial<UserProfile>>({});
    const [showEditModal, setShowEditModal] = useState(false);

    const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserProfile | null>(null);
    const [blockConfirmUser, setBlockConfirmUser] = useState<UserProfile | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    const handleEditClick = (user: UserProfile) => {
        setEditingUser(user);
        setEditFormData({
            fullName: user.fullName,
            phoneNumber: user.phoneNumber,
            role: user.role,
            city: user.city,
            state: user.state
        });
        setShowEditModal(true);
    };

    const handleSaveEdit = async () => {
        if (!editingUser) return;
        setActionLoading(true);

        const { error } = await profileService.adminUpdate(editingUser.id, editFormData, supabaseAdmin);

        setActionLoading(false);
        if (error) {
            alert('Failed to update user: ' + error);
        } else {
            setShowEditModal(false);
            loadUsers();
        }
    };

    const handleDeleteClick = (user: UserProfile) => {
        setDeleteConfirmUser(user);
    };

    const handleConfirmDelete = async () => {
        if (!deleteConfirmUser) return;
        setActionLoading(true);

        const { error } = await profileService.delete(deleteConfirmUser.id, supabaseAdmin);

        setActionLoading(false);
        if (error) {
            alert('Failed to delete user: ' + error);
        } else {
            setDeleteConfirmUser(null);
            loadUsers();
        }
    };

    const handleBlockClick = (user: UserProfile) => {
        setBlockConfirmUser(user);
    };

    const handleConfirmBlock = async () => {
        if (!blockConfirmUser) return;
        setActionLoading(true);

        const newStatus = blockConfirmUser.status === 'blocked' ? 'active' : 'blocked';

        const { error } = await profileService.adminUpdate(blockConfirmUser.id, { status: newStatus }, supabaseAdmin);

        setActionLoading(false);
        if (error) {
            alert(`Failed to ${newStatus === 'blocked' ? 'block' : 'unblock'} user: ` + error);
        } else {
            setBlockConfirmUser(null);
            loadUsers();
        }
    };

    return (
        <div className="admin-users-page">
            <header className="au-header">
                <h1>User Management</h1>
                <p>View and manage registered platform users</p>
            </header>

            <div className="au-controls">
                <div className="au-search-wrapper">
                    <Search className="au-search-icon" size={18} />
                    <input
                        type="text"
                        placeholder="Search users by name, email, member ID..."
                        className="au-search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="au-filter-wrapper">
                    <Filter size={18} className="au-filter-icon" />
                    <select
                        className="au-filter-select"
                        value={membershipFilter}
                        onChange={(e) => setMembershipFilter(e.target.value as 'all' | 'premium' | 'normal')}
                    >
                        <option value="all">All Users</option>
                        <option value="premium">Premium Members</option>
                        <option value="normal">Normal Users</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="au-loading">
                    <Loader2 className="animate-spin" size={32} />
                    <p>Loading users...</p>
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="au-empty">
                    <p>No users found matching your criteria.</p>
                </div>
            ) : (
                <div className="au-table-container">
                    <table className="au-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Membership</th>
                                <th>Contact Info</th>
                                <th>Location</th>
                                <th>Joined Date</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user) => (
                                <tr key={user.id}>
                                    <td data-label="User">
                                        <div className="au-user-cell">
                                            <div className={`au-avatar ${user.hasMembership ? 'au-avatar-premium' : ''}`}>
                                                {user.profileImage ? (
                                                    <img src={user.profileImage} alt={user.fullName} />
                                                ) : (
                                                    <User size={20} />
                                                )}
                                                {user.hasMembership && (
                                                    <div className="au-premium-ring"></div>
                                                )}
                                            </div>
                                            <div className="au-user-info">
                                                <h4>
                                                    {user.fullName || 'No Name'}
                                                    {user.hasMembership && (
                                                        <Crown size={14} className="au-crown-inline" />
                                                    )}
                                                </h4>
                                                <p>{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td data-label="Membership">
                                        {user.hasMembership ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                <span className="au-premium-badge">
                                                    <Crown size={12} />
                                                    {user.membershipTier ? user.membershipTier.charAt(0).toUpperCase() + user.membershipTier.slice(1) : 'Premium'}
                                                </span>
                                                {user.memberId && (
                                                    <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace' }}>
                                                        {user.memberId}
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Normal User</span>
                                        )}
                                    </td>
                                    <td data-label="Contact Info">
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <Mail size={14} className="text-gray-400" />
                                                <span>{user.email}</span>
                                            </div>
                                            {user.phoneNumber && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <Phone size={14} className="text-gray-400" />
                                                    <span>{user.phoneNumber}</span>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td data-label="Location">
                                        {user.city || user.state ? (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                                                <MapPin size={14} className="text-gray-400" />
                                                <span>
                                                    {[user.city, user.state].filter(Boolean).join(', ')}
                                                </span>
                                            </div>
                                        ) : (
                                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Unknown</span>
                                        )}
                                    </td>
                                    <td data-label="Joined Date">
                                        <div style={{ fontSize: '13px' }}>
                                            {formatDate(user.createdAt)}
                                        </div>
                                    </td>
                                    <td data-label="Role">
                                        <span className={`au-role-badge role-${user.role || 'user'}`}>
                                            {user.role === 'admin' && <Shield size={12} style={{ marginRight: '4px' }} />}
                                            {user.role || 'user'}
                                        </span>
                                    </td>
                                    <td data-label="Status">
                                        <span className={`au-status-badge status-${user.status || 'active'}`}>
                                            {user.status || 'active'}
                                        </span>
                                    </td>
                                    <td className="au-actions" data-label="Actions">
                                        <Link
                                            to={`/admin/users/${user.id}`}
                                            className="au-btn-view"
                                            title="View Details"
                                        >
                                            <Eye size={18} />
                                        </Link>
                                        <button
                                            className="au-btn-edit"
                                            title="Edit User"
                                            onClick={() => handleEditClick(user)}
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button
                                            className={user.status === 'blocked' ? "au-btn-unblock" : "au-btn-block"}
                                            title={user.status === 'blocked' ? "Unblock User" : "Block User"}
                                            onClick={() => handleBlockClick(user)}
                                        >
                                            {user.status === 'blocked' ? <ShieldCheck size={18} /> : <Ban size={18} />}
                                        </button>
                                        <button
                                            className="au-btn-delete"
                                            title="Delete User"
                                            onClick={() => handleDeleteClick(user)}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {/* Edit User Modal */}
            {showEditModal && editingUser && (
                <div className="au-modal-overlay">
                    <div className="au-modal">
                        <div className="au-modal-header">
                            <h2>Edit User</h2>
                            <button className="au-modal-close" onClick={() => setShowEditModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="au-modal-body">
                            <div className="au-form-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    className="au-form-input"
                                    value={editFormData.fullName || ''}
                                    onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                                />
                            </div>
                            <div className="au-form-group">
                                <label>Phone Number</label>
                                <input
                                    type="text"
                                    className="au-form-input"
                                    value={editFormData.phoneNumber || ''}
                                    onChange={(e) => setEditFormData({ ...editFormData, phoneNumber: e.target.value })}
                                />
                            </div>
                            <div className="au-form-group">
                                <label>Role</label>
                                <select
                                    className="au-form-select"
                                    value={editFormData.role || 'user'}
                                    onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value as 'user' | 'admin' })}
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="au-form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label>City</label>
                                    <input
                                        type="text"
                                        className="au-form-input"
                                        value={editFormData.city || ''}
                                        onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label>State</label>
                                    <input
                                        type="text"
                                        className="au-form-input"
                                        value={editFormData.state || ''}
                                        onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="au-modal-footer">
                            <button
                                className="au-btn au-btn-secondary"
                                onClick={() => setShowEditModal(false)}
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>
                            <button
                                className="au-btn au-btn-primary"
                                onClick={handleSaveEdit}
                                disabled={actionLoading}
                            >
                                {actionLoading ? <Loader2 className="animate-spin" size={16} /> : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}


            {/* Block/Unblock Confirmation Modal */}
            {blockConfirmUser && (
                <div className="au-modal-overlay">
                    <div className="au-modal">
                        <div className="au-modal-header">
                            <h2>{blockConfirmUser.status === 'blocked' ? 'Unblock User' : 'Block User'}</h2>
                            <button className="au-modal-close" onClick={() => setBlockConfirmUser(null)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="au-modal-body" style={{ textAlign: 'center', padding: '32px 24px' }}>
                            <div style={{
                                width: '64px', height: '64px',
                                background: blockConfirmUser.status === 'blocked' ? '#dcfce7' : '#fffbeb',
                                borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 16px',
                                color: blockConfirmUser.status === 'blocked' ? '#16a34a' : '#f59e0b'
                            }}>
                                {blockConfirmUser.status === 'blocked' ? <ShieldCheck size={32} /> : <AlertTriangle size={32} />}
                            </div>
                            <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: '600' }}>
                                {blockConfirmUser.status === 'blocked' ? 'Restore access?' : 'Are you sure?'}
                            </h3>
                            <p style={{ color: '#64748b', margin: 0 }}>
                                {blockConfirmUser.status === 'blocked'
                                    ? <span>This will restore access for <strong>{blockConfirmUser.fullName}</strong>.</span>
                                    : <span>This will block <strong>{blockConfirmUser.fullName}</strong> from accessing the platform.</span>
                                }
                            </p>
                        </div>
                        <div className="au-modal-footer" style={{ justifyContent: 'center' }}>
                            <button
                                className="au-btn au-btn-secondary"
                                onClick={() => setBlockConfirmUser(null)}
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>
                            <button
                                className={`au-btn ${blockConfirmUser.status === 'blocked' ? 'au-btn-primary' : 'au-btn-danger'}`}
                                style={blockConfirmUser.status === 'blocked' ? {} : { background: '#f59e0b' }}
                                onClick={handleConfirmBlock}
                                disabled={actionLoading}
                            >
                                {actionLoading ? <Loader2 className="animate-spin" size={16} /> : (blockConfirmUser.status === 'blocked' ? 'Unblock User' : 'Block User')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmUser && (
                <div className="au-modal-overlay">
                    <div className="au-modal">
                        <div className="au-modal-header">
                            <h2>Delete User</h2>
                            <button className="au-modal-close" onClick={() => setDeleteConfirmUser(null)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="au-modal-body" style={{ textAlign: 'center', padding: '32px 24px' }}>
                            <div style={{
                                width: '64px', height: '64px', background: '#fef2f2', borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 16px', color: '#ef4444'
                            }}>
                                <AlertTriangle size={32} />
                            </div>
                            <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: '600' }}>Delete User?</h3>
                            <p style={{ color: '#64748b', margin: 0 }}>
                                This action cannot be undone. <strong>{deleteConfirmUser.fullName}</strong>'s data will be permanently removed.
                            </p>
                        </div>
                        <div className="au-modal-footer" style={{ justifyContent: 'center' }}>
                            <button
                                className="au-btn au-btn-secondary"
                                onClick={() => setDeleteConfirmUser(null)}
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>
                            <button
                                className="au-btn au-btn-danger"
                                onClick={handleConfirmDelete}
                                disabled={actionLoading}
                            >
                                {actionLoading ? <Loader2 className="animate-spin" size={16} /> : 'Delete User'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUsers;
