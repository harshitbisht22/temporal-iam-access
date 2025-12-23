'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

export default function GrantAccessForm({ onSuccess, onError }) {
    const [users, setUsers] = useState([]);
    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        policyArn: '',
        policyName: '',
        durationHours: 3
    });

    const durationPresets = [
        { label: '1 Hour', value: 1 },
        { label: '3 Hours', value: 3 },
        { label: '4 Hours', value: 4 },
        { label: '8 Hours', value: 8 },
        { label: '24 Hours', value: 24 }
    ];

    useEffect(() => {
        fetchUsers();
        fetchPolicies();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await axios.get('/api/users');
            if (response.data.success) {
                setUsers(response.data.users);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            onError('Failed to load IAM users');
        }
    };

    const fetchPolicies = async () => {
        try {
            const response = await axios.get('/api/policies');
            if (response.data.success) {
                setPolicies(response.data.policies);
            }
        } catch (error) {
            console.error('Error fetching policies:', error);
            onError('Failed to load IAM policies');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.username || !formData.policyArn) {
            onError('Please select both user and policy');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('/api/grants', formData);
            if (response.data.success) {
                onSuccess();
                // Reset form
                setFormData({
                    username: '',
                    policyArn: '',
                    policyName: '',
                    durationHours: 3
                });
            }
        } catch (error) {
            console.error('Error creating grant:', error);
            onError(error.response?.data?.error || 'Failed to grant access');
        } finally {
            setLoading(false);
        }
    };

    const handlePolicyChange = (e) => {
        const selectedPolicy = policies.find(p => p.policyArn === e.target.value);
        setFormData({
            ...formData,
            policyArn: e.target.value,
            policyName: selectedPolicy?.policyName || ''
        });
    };

    return (
        <div className="card">
            <h2>🎯 Grant Temporary Access</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Select User</label>
                    <select
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        required
                    >
                        <option value="">Choose an IAM user...</option>
                        {users.map(user => (
                            <option key={user.username} value={user.username}>
                                {user.username}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Select Policy</label>
                    <select
                        value={formData.policyArn}
                        onChange={handlePolicyChange}
                        required
                    >
                        <option value="">Choose a policy...</option>
                        <optgroup label="AWS Managed Policies">
                            {policies.filter(p => p.isAWSManaged).map(policy => (
                                <option key={policy.policyArn} value={policy.policyArn}>
                                    {policy.policyName}
                                </option>
                            ))}
                        </optgroup>
                        <optgroup label="Customer Managed Policies">
                            {policies.filter(p => !p.isAWSManaged).map(policy => (
                                <option key={policy.policyArn} value={policy.policyArn}>
                                    {policy.policyName}
                                </option>
                            ))}
                        </optgroup>
                    </select>
                </div>

                <div className="form-group">
                    <label>Duration</label>
                    <div className="duration-presets">
                        {durationPresets.map(preset => (
                            <button
                                key={preset.value}
                                type="button"
                                className={`preset-btn ${formData.durationHours === preset.value ? 'active' : ''}`}
                                onClick={() => setFormData({ ...formData, durationHours: preset.value })}
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
                </div>

                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? (
                        <>
                            <span className="loading"></span>
                            Granting Access...
                        </>
                    ) : (
                        <>
                            ✓ Grant Access
                        </>
                    )}
                </button>
            </form>
        </div>
    );
}
