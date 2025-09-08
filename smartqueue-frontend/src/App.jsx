// C:\Smart Queue Management System\smartqueue-frontend\src\App.jsx

// Removed: import '@fortawesome/fontawesome-free/css/all.min.css'; // Font Awesome is now loaded via CDN in index.html

import { useContext, useEffect, useState } from 'react'; // Ensure React and useState/useEffect are imported
import './App.css'; // Your main CSS file
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login'; // <--- IMPORTANT: Re-import Login directly
import StaffDashboard from './components/StaffDashboard';
import StudentDashboard from './components/StudentDashboard';
// Removed: import GuestDashboard from './components/GuestDashboard'; // --- REMOVED: GuestDashboard import ---
import { AuthContext } from './context/AuthContext';

// IMPORTANT: RealtimeTest is no longer needed and is commented out
// import RealtimeTest from './components/RealtimeTest';

function App() {
  const { user, role, isAuthReady, logout, notifications, removeNotification } = useContext(AuthContext);

  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  // Update date and time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000); // Update every second
    return () => clearInterval(timer); // Cleanup on unmount
  }, []);

  const formattedDate = currentDateTime.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const formattedTime = currentDateTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  // Conditional rendering based on authentication status and role
  const renderDashboard = () => {
    if (!isAuthReady) {
      return <div className="loading-container">Loading application...</div>;
    }

    if (!user) {
      return <Login />; // <--- MODIFIED: Render Login component directly again ---
    }

    switch (role) {
      case 'student':
        return <StudentDashboard />;
      case 'staff':
        return <StaffDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <div className="loading-container">Unknown Role. Please contact support.</div>;
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo-section">
          {/* Font Awesome icon, now loaded via CDN */}
          <i className="fas fa-users-line logo-icon"></i>
          <h1>SmartQueue System</h1>
        </div>
        <div className="header-info">
          {user && (
            <>
              <span className="user-info">{formattedDate}</span>
              <span className="user-info">{formattedTime}</span>
              <span className="user-info">Welcome, {user.email}!</span>
              <span className="user-info">Your role: {role}</span>
              <button onClick={logout} className="logout-btn">Logout</button>
            </>
          )}
        </div>
      </header>

      <main className="app-main">
        {renderDashboard()}
      </main>

      {/* RealtimeTest component removed as it was for debugging */}
      {/* <RealtimeTest /> */}

      {/* Notification Display Area */}
      <div className="notification-container">
        {notifications.map(notification => (
          <div key={notification.id} className={`notification-toast notification-toast-${notification.type}`}>
            <span>{notification.message}</span>
            <button onClick={() => removeNotification(notification.id)} className="close-notification-btn">
              &times;
            </button>
          </div>
        ))}
      </div>
      {/* End Notification Display Area */}

    </div>
  );
}

export default App;
