// C:\Smart Queue Management System\smartqueue-frontend\src\components\AdminDashboard.jsx

import React, { useContext, useMemo, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import QueueItem from './QueueItem';

function AdminDashboard() {
  const {
    user,
    allQueues,
    queueLoading,
    queueError,
    userProfiles,
    userProfileLoading,
    userProfileError,
    services,
    addNotification,
  } = useContext(AuthContext);

  const [editingUserId, setEditingUserId] = useState(null);
  const [newRole, setNewRole] = useState('');

  // Sort queues by creation time
  const sortedAllQueues = useMemo(() => {
    return [...allQueues].sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );
  }, [allQueues]);

  // Metrics
  const totalQueues = allQueues.length;
  const waitingQueues = allQueues.filter((q) => q.status === 'waiting').length;
  const servingQueues = allQueues.filter((q) => q.status === 'serving').length;

  const completedQueuesToday = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return allQueues.filter(
      (q) =>
        q.status === 'completed' &&
        new Date(q.created_at).toDateString() === today.toDateString()
    ).length;
  }, [allQueues]);

  const currentUserQueueEntry = useMemo(() => {
    return allQueues.find((q) => q.name === user?.email);
  }, [allQueues, user]);

  // Handle editing user role
  const handleEditRole = (userId, currentRole) => {
    setEditingUserId(userId);
    setNewRole(currentRole);
  };

  const handleSaveRole = async (userId) => {
    if (!newRole.trim()) {
      addNotification('New role cannot be empty.', 'error');
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:3000/api/user-profiles/${userId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: newRole }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || `HTTP error! Status: ${response.status}`
        );
      }

      const updatedUser = await response.json();
      addNotification(
        `Role for ${updatedUser.email} updated to ${updatedUser.role}!`,
        'success'
      );
      setEditingUserId(null);
    } catch (error) {
      console.error('AdminDashboard: Error updating user role:', error);
      addNotification(`Failed to update role: ${error.message}`, 'error');
    }
  };

  // Handle deleting user profile
  const handleDeleteUser = async (userId, userEmail) => {
    if (
      window.confirm(
        `Are you sure you want to delete the profile for ${userEmail}? This cannot be undone.`
      )
    ) {
      try {
        const response = await fetch(
          `http://localhost:3000/api/user-profiles/${userId}`,
          { method: 'DELETE' }
        );

        if (response.status === 204) {
          addNotification(
            `User profile for ${userEmail} deleted successfully!`,
            'info'
          );
        } else {
          const errorData = await response.json();
          throw new Error(
            errorData.error || `HTTP error! Status: ${response.status}`
          );
        }
      } catch (error) {
        console.error('AdminDashboard: Error deleting user profile:', error);
        addNotification(`Failed to delete user profile: ${error.message}`, 'error');
      }
    }
  };

  // Handle deleting queue entry
  const handleDeleteQueue = async (queueId, queueName) => {
    if (
      window.confirm(
        `Are you sure you want to delete the queue entry for '${queueName}'? This cannot be undone.`
      )
    ) {
      try {
        const response = await fetch(
          `http://localhost:3000/api/queues/${queueId}`,
          { method: 'DELETE' }
        );

        if (response.status === 204) {
          addNotification(
            `Queue entry for '${queueName}' deleted successfully!`,
            'info'
          );
          console.log(`AdminDashboard: Queue entry ${queueId} deleted.`);
        } else {
          const errorData = await response.json();
          throw new Error(
            errorData.error || `HTTP error! Status: ${response.status}`
          );
        }
      } catch (error) {
        console.error('AdminDashboard: Error deleting queue entry:', error);
        addNotification(`Failed to delete queue entry: ${error.message}`, 'error');
      }
    }
  };

  // Handle exporting reports as CSV
  const handleExportReports = async () => {
    try {
      const queuesToExport = sortedAllQueues;

      if (queuesToExport.length === 0) {
        addNotification('No queue data to export.', 'info');
        return;
      }

      const headers = [
        'ID',
        'Name',
        'Description',
        'Status',
        'Service',
        'Created At',
        'Completed At',
      ];

      const rows = queuesToExport.map((queue) => {
        const serviceName =
          services.find((s) => s.id === queue.service_id)?.name || 'N/A';
        const createdAt = new Date(queue.created_at).toLocaleString();
        const completedAt = queue.completed_at
          ? new Date(queue.completed_at).toLocaleString()
          : 'N/A';

        return [
          queue.id,
          queue.name,
          queue.description || 'N/A',
          queue.status,
          serviceName,
          createdAt,
          completedAt,
        ];
      });

      const csvContent = [
        headers.join(','),
        ...rows.map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        ),
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'queue_report.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      addNotification('Queue logs exported successfully!', 'success');
    } catch (error) {
      console.error('Error exporting reports:', error);
      addNotification(`Failed to export reports: ${error.message}`, 'error');
    }
  };

  return (
    <div className="dashboard-panel-container">
      {/* Overview Panel */}
      <div className="panel admin-dashboard-info-panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <i className="fas fa-user-shield"></i> Admin Overview
          </h2>
        </div>
        <p>Manage users, queues, and system settings.</p>
      </div>

      {/* Metrics Panel */}
      <div className="panel panel-full-width admin-dashboard-metrics-panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <i className="fas fa-chart-bar"></i> Overall Queue Metrics
          </h2>
          <button onClick={handleExportReports} className="export-btn">
            <i className="fas fa-file-export"></i> Export Logs
          </button>
        </div>
        <div className="stats-grid">
          <div className="stat-card purple">
            <h3>{totalQueues}</h3>
            <p>Total Queue Entries</p>
          </div>
          <div className="stat-card blue">
            <h3>{waitingQueues}</h3>
            <p>Customers Waiting</p>
          </div>
          <div className="stat-card orange">
            <h3>{servingQueues}</h3>
            <p>Customers Serving</p>
          </div>
          <div className="stat-card green">
            <h3>{completedQueuesToday}</h3>
            <p>Completed Today</p>
          </div>
        </div>
      </div>

      {/* User Management Panel */}
      <div className="panel admin-dashboard-user-management-panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <i className="fas fa-users"></i> User Management
          </h2>
        </div>

        {userProfileLoading ? (
          <p>Loading user profiles...</p>
        ) : userProfileError ? (
          <p className="error-message">{userProfileError}</p>
        ) : userProfiles.length === 0 ? (
          <p>No user profiles found.</p>
        ) : (
          <div className="user-list-container">
            <table className="user-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {userProfiles.map((profile) => (
                  <tr key={profile.id}>
                    <td>{profile.email}</td>
                    <td>
                      {editingUserId === profile.id ? (
                        <select
                          value={newRole}
                          onChange={(e) => setNewRole(e.target.value)}
                          className="form-select"
                        >
                          <option value="student">student</option>
                          <option value="staff">staff</option>
                          <option value="admin">admin</option>
                        </select>
                      ) : (
                        profile.role
                      )}
                    </td>
                    <td>
                      {editingUserId === profile.id ? (
                        <>
                          <button
                            onClick={() => handleSaveRole(profile.id)}
                            className="action-btn green-btn small-btn"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingUserId(null)}
                            className="action-btn red-btn small-btn ml-2"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() =>
                              handleEditRole(profile.id, profile.role)
                            }
                            className="action-btn blue-btn small-btn"
                          >
                            Edit Role
                          </button>
                          <button
                            onClick={() =>
                              handleDeleteUser(profile.id, profile.email)
                            }
                            className="action-btn red-btn small-btn ml-2"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Queue Entries Panel */}
      <div className="panel admin-dashboard-all-queues-panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <i className="fas fa-list-alt"></i> All Queue Entries (Real-time)
          </h2>
        </div>
        {queueLoading ? (
          <p>Loading queues...</p>
        ) : queueError ? (
          <p className="error-message">{queueError}</p>
        ) : sortedAllQueues.length === 0 ? (
          <p>No queue entries found.</p>
        ) : (
          <div className="queue-list-container">
            {sortedAllQueues.map((queue, index) => (
              <QueueItem
                key={queue.id}
                queue={queue}
                index={index}
                isCurrentUserSpot={
                  currentUserQueueEntry &&
                  currentUserQueueEntry.id === queue.id
                }
                onDelete={() => handleDeleteQueue(queue.id, queue.name)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div className="sidebar admin-dashboard-sidebar">
        <div className="notification">
          <h3>
            <i className="fas fa-info-circle"></i> Admin Tools
          </h3>
          <ul className="admin-tools-list">
            <li>User Management</li>
            <li>System Settings</li>
            <li>Reports & Analytics</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default React.memo(AdminDashboard);
