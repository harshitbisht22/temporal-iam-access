'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { formatDistanceToNow, isPast } from 'date-fns';

export default function ActiveGrants({ refreshTrigger, onRevoke, onError }) {
    const [grants, setGrants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [revoking, setRevoking] = useState(null);

    useEffect(() => {
        fetchGrants();
        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchGrants, 30000);
        return () => clearInterval(interval);
    }, [refreshTrigger]);

    const fetchGrants = async () => {
        try {
            const response = await axios.get('/api/grants');
            if (response.data.success) {
                setGrants(response.data.grants);
            }
        } catch (error) {
            console.error('Error fetching grants:', error);
            onError('Failed to load active grants');
        } finally {
            setLoading(false);
        }
    };

    const handleRevoke = async (grantId) => {
        if (!confirm('Are you sure you want to revoke this access?')) {
            return;
        }

        setRevoking(grantId);
        try {
            const response = await axios.delete(`/api/grants?id=${grantId}`);
            if (response.data.success) {
                onRevoke();
            }
        } catch (error) {
            console.error('Error revoking grant:', error);
            onError(error.response?.data?.error || 'Failed to revoke access');
        } finally {
            setRevoking(null);
        }
    };

    const getTimeRemaining = (expiresAt) => {
        const expiryDate = new Date(expiresAt);
        if (isPast(expiryDate)) {
            return <span className="badge badge-danger">Expired</span>;
        }

        const distance = formatDistanceToNow(expiryDate, { addSuffix: true });
        const hoursLeft = (expiryDate - new Date()) / (1000 * 60 * 60);

        if (hoursLeft < 1) {
            return <span className="badge badge-danger">{distance}</span>;
        } else if (hoursLeft < 2) {
            return <span className="badge badge-warning">{distance}</span>;
        } else {
            return <span className="badge badge-success">{distance}</span>;
        }
    };

    if (loading) {
        return (
            <div className="card">
                <h2>📋 Active Grants</h2>
                <div className="empty-state">
                    <div className="loading" style={{ width: '32px', height: '32px' }}></div>
                    <p>Loading grants...</p>
                </div>
            </div>
        );
    }

    if (grants.length === 0) {
        return (
            <div className="card">
                <h2>📋 Active Grants</h2>
                <div className="empty-state">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p>No active grants. Create one above to get started.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="card">
            <h2>📋 Active Grants ({grants.length})</h2>
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Policy</th>
                            <th>Granted</th>
                            <th>Expires</th>
                            <th>Time Remaining</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {grants.map(grant => (
                            <tr key={grant._id}>
                                <td><strong>{grant.username}</strong></td>
                                <td>{grant.policyName}</td>
                                <td>{new Date(grant.grantedAt).toLocaleString()}</td>
                                <td>{new Date(grant.expiresAt).toLocaleString()}</td>
                                <td>{getTimeRemaining(grant.expiresAt)}</td>
                                <td>
                                    <button
                                        className="btn btn-danger"
                                        onClick={() => handleRevoke(grant._id)}
                                        disabled={revoking === grant._id}
                                    >
                                        {revoking === grant._id ? (
                                            <>
                                                <span className="loading"></span>
                                                Revoking...
                                            </>
                                        ) : (
                                            '✕ Revoke'
                                        )}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
