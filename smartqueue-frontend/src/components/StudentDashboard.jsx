// C:\Smart Queue Management System\smartqueue-frontend\src\components\StudentDashboard.jsx

import React, { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import QueueItem from './QueueItem';

function StudentDashboard() {
    const { user, role, allQueues, queueLoading, queueError, services, servicesLoading, servicesError, addNotification } = useContext(AuthContext);

    const [studentName, setStudentName] = useState('');
    const [joinDescription, setJoinDescription] = useState('');
    const [selectedServiceId, setSelectedServiceId] = useState('');
    const [isJoining, setIsJoining] = useState(false);

    useEffect(() => {
        if (user?.email) {
            setStudentName(user.email);
        }
    }, [user]);

    useEffect(() => {
        if (!servicesLoading && services.length > 0 && !selectedServiceId) {
            setSelectedServiceId(services[0].id);
        }
    }, [services, servicesLoading, selectedServiceId]);

    const activeQueues = useMemo(() => {
        return allQueues.filter(q => q.status === 'waiting' || q.status === 'serving')
                        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }, [allQueues]);

    const customersToday = activeQueues.length;
    const avgWaitTime = activeQueues.length > 0 ? `${activeQueues.length * 5} min` : 'N/A';
    const countersActive = 3; // Placeholder for now

    const currentUserQueueEntry = useMemo(() => {
        return activeQueues.find(q => q.name === user?.email);
    }, [activeQueues, user]);

    const handleJoinQueue = async (e) => {
        e.preventDefault();
        setIsJoining(true);
        const nameToUse = user?.email || studentName.trim();

        if (!nameToUse) {
            addNotification('Your Name (or logged-in email) cannot be empty.', 'error');
            setIsJoining(false);
            return;
        }

        if (!selectedServiceId) {
            addNotification('Please select a service.', 'error');
            setIsJoining(false);
            return;
        }

        try {
            const response = await fetch('http://localhost:3000/api/queues', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name: nameToUse, description: joinDescription, service_id: selectedServiceId }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
            }

            const newEntry = await response.json();
            addNotification(`You have joined the queue for '${services.find(s => s.id === newEntry.service_id)?.name || 'Unknown Service'}'! Your name: '${newEntry.name}'`, 'success');

            setStudentName(user?.email || '');
            setJoinDescription('');
        } catch (error) {
            console.error('StudentDashboard: Error joining queue:', error);
            addNotification(`Failed to join queue: ${error.message}`, 'error');
        } finally {
            setIsJoining(false);
        }
    };

    const handleExitQueue = async (queueIdToExit) => {
        try {
            const response = await fetch(`http://localhost:3000/api/queues/${queueIdToExit}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
            }

            addNotification("You have successfully exited the queue.", "success");
        } catch (error) {
            console.error('StudentDashboard: Error exiting queue:', error);
            addNotification(`Failed to exit queue: ${error.message}`, 'error');
        }
    };

    return (
        <div className="dashboard-panel-container">
            {/* Queue Statistics Panel */}
            <div className="panel panel-full-width student-dashboard-stats-panel">
                <div className="panel-header">
                    <h2 className="panel-title"><i className="fas fa-chart-line"></i> Queue Statistics</h2>
                </div>
                <div className="stats-grid">
                    <div className="stat-card blue">
                        <h3>{customersToday}</h3>
                        <p>Customers Waiting/Serving</p>
                    </div>
                    <div className="stat-card green">
                        <h3>{avgWaitTime}</h3>
                        <p>Avg. Wait Time</p>
                    </div>
                    <div className="stat-card red">
                        <h3>{countersActive}</h3>
                        <p>Counters Active</p>
                    </div>
                </div>
            </div>

            {/* Join the Queue Panel */}
            <div className="panel student-dashboard-join-panel">
                <div className="panel-header">
                    <h2 className="panel-title"><i className="fas fa-door-open"></i> Join the Queue</h2>
                </div>
                <form onSubmit={handleJoinQueue} className="join-queue-form">
                    <div className="form-group">
                        <label htmlFor="studentName">Your Name:</label>
                        <input
                            type="text"
                            id="studentName"
                            value={user?.email || studentName}
                            onChange={(e) => setStudentName(e.target.value)}
                            placeholder="e.g., John Doe"
                            required
                            className="form-input"
                            readOnly={!!user?.email}
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="serviceSelect">Select Service:</label>
                        {servicesLoading ? (
                            <p>Loading services...</p>
                        ) : servicesError ? (
                            <p className="error-message">{servicesError}</p>
                        ) : services.length === 0 ? (
                            <p>No services available.</p>
                        ) : (
                            <select
                                id="serviceSelect"
                                value={selectedServiceId}
                                onChange={(e) => setSelectedServiceId(e.target.value)}
                                required
                                className="form-select"
                            >
                                <option value="">-- Select a Service --</option>
                                {services.map(service => (
                                    <option key={service.id} value={service.id}>
                                        {service.name}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                    <div className="form-group">
                        <label htmlFor="joinDescription">Purpose/Description (Optional):</label>
                        <textarea
                            id="joinDescription"
                            value={joinDescription}
                            onChange={(e) => setJoinDescription(e.target.value)}
                            placeholder="e.g., Course advising, IT support, General inquiry"
                            rows="2"
                            className="form-textarea"
                        ></textarea>
                    </div>
                    <button type="submit" className="submit-btn" disabled={isJoining || servicesLoading || services.length === 0}>
                        {isJoining ? 'Joining...' : 'Join Queue'}
                    </button>
                </form>
            </div>

            {/* Current Queue Panel */}
            <div className="panel student-dashboard-current-queue-panel">
                <div className="panel-header">
                    <h2 className="panel-title"><i className="fas fa-list-alt"></i> Current Queue</h2>
                </div>
                {queueLoading ? (
                    <p>Loading queues...</p>
                ) : queueError ? (
                    <p className="error-message">{queueError}</p>
                ) : activeQueues.length === 0 ? (
                    <p>No customers in the queue right now. Enjoy your day!</p>
                ) : (
                    <div className="queue-list-container">
                        {activeQueues.map((queue, index) => (
                            <QueueItem
                                key={queue.id}
                                queue={queue}
                                index={index}
                                isCurrentUserSpot={currentUserQueueEntry && currentUserQueueEntry.id === queue.id}
                                // --- THIS IS THE CRITICAL CHANGE ---
                                handleExitQueue={handleExitQueue}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Sidebar */}
            <div className="sidebar student-dashboard-sidebar">
                <div className="notification">
                    <h3><i className="fas fa-bell"></i> Notifications</h3>
                    <p>You are currently logged in as a {role}.</p>
                    <p>Welcome, {user ? user.email : 'Guest'}!</p>
                    {/* The old 'Exit Queue' button was here, but we removed it. */}
                    {currentUserQueueEntry && (
                        <p className="my-queue-status">
                            Your current status: <span className={`status-badge status-${currentUserQueueEntry.status}`}>{currentUserQueueEntry.status.toUpperCase()}</span>
                            {currentUserQueueEntry.status === 'waiting' && ` (Position: #${activeQueues.findIndex(q => q.id === currentUserQueueEntry.id) + 1})`}
                            {currentUserQueueEntry.status === 'serving' && ` (You are being served!)`}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default React.memo(StudentDashboard);