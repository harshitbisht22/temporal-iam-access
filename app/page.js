'use client';

import { useState, useEffect } from 'react';
import GrantAccessForm from './components/GrantAccessForm';
import ActiveGrants from './components/ActiveGrants';
import Notification from './components/Notification';

export default function Home() {
    const [notification, setNotification] = useState(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const showNotification = (message, type = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 5000);
    };

    const handleGrantCreated = () => {
        setRefreshTrigger(prev => prev + 1);
        showNotification('Access granted successfully!', 'success');
    };

    const handleGrantRevoked = () => {
        setRefreshTrigger(prev => prev + 1);
        showNotification('Access revoked successfully!', 'success');
    };

    const handleError = (message) => {
        showNotification(message, 'error');
    };

    return (
        <div className="container">
            <header className="header">
                <h1>⏱️ Time-Based Access Manager</h1>
                <p>Grant temporary AWS IAM policy access with automatic expiration</p>
            </header>

            <main>
                <GrantAccessForm
                    onSuccess={handleGrantCreated}
                    onError={handleError}
                />

                <ActiveGrants
                    refreshTrigger={refreshTrigger}
                    onRevoke={handleGrantRevoked}
                    onError={handleError}
                />
            </main>

            {notification && (
                <Notification
                    message={notification.message}
                    type={notification.type}
                    onClose={() => setNotification(null)}
                />
            )}
        </div>
    );
}
