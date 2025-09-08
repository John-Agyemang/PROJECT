// C:\Smart Queue Management System\smartqueue-frontend\src\components\StaffDashboard.jsx

import React, { useContext, useMemo, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import QueueItem from './QueueItem'; // --- NEW: Import the new QueueItem component ---

function StaffDashboard() {
  const { allQueues, queueLoading, queueError, addNotification } = useContext(AuthContext);

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const activeQueues = useMemo(() => {
    // Filter out 'completed' queues as they should not be in the "Current Queue List"
    const filteredQueues = allQueues.filter(q => q.status === 'waiting' || q.status === 'serving');
    // Sort by created_at to maintain consistent order
    return filteredQueues.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  }, [allQueues]); // Dependency on allQueues is correct

  // These counts are derived from allQueues, so they will re-calculate when allQueues changes.
  const customersWaiting = activeQueues.filter(q => q.status === 'waiting').length; // Filter from activeQueues
  const customersServing = activeQueues.filter(q => q.status === 'serving').length; // Filter from activeQueues

  const customersCompletedToday = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize today to start of day
    return allQueues.filter(q =>
      q.status === 'completed' && new Date(q.created_at).toDateString() === today.toDateString()
    ).length;
  }, [allQueues]);


  const handleCallNext = async () => {
    setMessage('');
    setMessageType('');

    if (activeQueues.length === 0) {
      setMessage('The queue is empty. No one to call!');
      setMessageType('error');
      addNotification('The queue is empty. No one to call!', 'error');
      return;
    }

    const nextCustomer = activeQueues[0];
    console.log(`StaffDashboard: Attempting to call next customer (ID: ${nextCustomer.id})`);

    try {
      const response = await fetch(`http://localhost:3000/api/queues/${nextCustomer.id}/serve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
      }

      const updatedQueueItem = await response.json();
      setMessage(`Customer '${updatedQueueItem.name}' is now being served!`);
      setMessageType('success');
      addNotification(`Customer '${updatedQueueItem.name}' is now being served!`, 'success');
      console.log('StaffDashboard: Customer status updated to serving:', updatedQueueItem);

    } catch (err) {
      console.error('StaffDashboard: Error calling next customer:', err);
      setMessage(`Failed to call next customer: ${err.message}`);
      setMessageType('error');
      addNotification(`Failed to call next customer: ${err.message}`, 'error');
    }
  };

  const handleCompleteCurrent = async () => {
    setMessage('');
    setMessageType('');

    const servingCustomer = activeQueues.find(q => q.status === 'serving');

    if (!servingCustomer) {
      setMessage('No customer is currently being served to complete!');
      setMessageType('error');
      addNotification('No customer is currently being served to complete!', 'error');
      return;
    }

    const currentCustomerId = servingCustomer.id;
    console.log(`StaffDashboard: Attempting to complete current customer (ID: ${currentCustomerId})`);

    try {
      const response = await fetch(`http://localhost:3000/api/queues/${currentCustomerId}/complete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
      }

      const updatedQueueItem = await response.json();
      setMessage(`Customer '${updatedQueueItem.name}' has been completed!`);
      setMessageType('success');
      addNotification(`Customer '${updatedQueueItem.name}' has been completed!`, 'info');
      console.log('StaffDashboard: Customer status updated to completed:', updatedQueueItem);

    } catch (err) {
      console.error('StaffDashboard: Error completing current customer:', err);
      setMessage(`Failed to complete customer: ${err.message}`);
      setMessageType('error');
      addNotification(`Failed to complete customer: ${err.message}`, 'error');
    }
  };

  return (
    <div className="dashboard-panel-container">
      {/* Staff Specific Content - General Info Panel (can be removed if not needed) */}
      <div className="panel staff-dashboard-info-panel">
        <div className="panel-header">
          <h2 className="panel-title"><i className="fas fa-briefcase"></i> Staff Overview</h2>
        </div>
        <p>Manage your queues efficiently from here.</p>
      </div>

      {/* Queue Overview Panel - Now with panel-full-width and specific grid-area class */}
      <div className="panel panel-full-width staff-dashboard-overview-panel">
        <div className="panel-header">
          <h2 className="panel-title"><i className="fas fa-chart-pie"></i> Queue Overview</h2>
        </div>
        <div className="stats-grid">
          <div className="stat-card blue">
            <h3>{customersWaiting}</h3>
            <p>Customers Waiting</p>
          </div>
          <div className="stat-card orange">
            <h3>{customersServing}</h3>
            <p>Customers Serving</p>
          </div>
          <div className="stat-card green">
            <h3>{customersCompletedToday}</h3>
            <p>Completed Today</p>
          </div>
        </div>
      </div>

      {/* Queue Management Panel - Now with specific grid-area class */}
      <div className="panel staff-dashboard-manage-queue-panel">
        <div className="panel-header">
          <h2 className="panel-title"><i className="fas fa-users-cog"></i> Manage Queue</h2>
        </div>
        <div className="queue-management-controls">
          <button onClick={handleCallNext} className="action-btn blue-btn" disabled={queueLoading || customersWaiting === 0}>
            <i className="fas fa-phone-alt"></i> Call Next Customer
          </button>
          <button onClick={handleCompleteCurrent} className="action-btn green-btn" disabled={queueLoading || customersServing === 0}>
            <i className="fas fa-check-circle"></i> Complete Current Customer
          </button>
        </div>
        {message && (
          <div className={`message ${messageType === 'success' ? 'success-message' : 'error-message'}`}>
            {message}
          </div>
        )}

        {/* Current Queue List for Staff */}
        <h3 className="sub-panel-title">Current Queue List:</h3>
        {queueLoading ? (
          <p>Loading queues...</p>
        ) : queueError ? (
          <p className="error-message">{queueError}</p>
        ) : activeQueues.length === 0 ? (
          <p>The queue is currently empty.</p>
        ) : (
          <div className="queue-list-container">
            {/* --- MODIFIED: Use the new QueueItem component --- */}
            {activeQueues.map((queue, index) => (
              <QueueItem key={queue.id} queue={queue} index={index} />
            ))}
            {/* --- END MODIFIED --- */}
          </div>
        )}
      </div>

      {/* Sidebar - Now with specific grid-area class */}
      <div className="sidebar staff-dashboard-sidebar">
        <div className="notification">
          <h3><i className="fas fa-info-circle"></i> Staff Tools</h3>
          <ul className="staff-tools-list">
            <li>View Metrics</li>
            <li>Manage Availability</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// Keep React.memo here for StaffDashboard itself
export default React.memo(StaffDashboard);
