// C:\Smart Queue Management System\smartqueue-frontend\src\components\Header.jsx

import { useEffect, useState } from 'react';

function Header() {
  const [currentDate, setCurrentDate] = useState('');
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const optionsDate = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      const optionsTime = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }; // Added second and hour12

      const dateStr = now.toLocaleDateString('en-US', optionsDate);
      const timeStr = now.toLocaleTimeString('en-US', optionsTime);

      setCurrentDate(dateStr);
      setCurrentTime(timeStr);
    };

    updateDateTime(); // Initial call
    const intervalId = setInterval(updateDateTime, 1000); // Update every second

    return () => clearInterval(intervalId); // Cleanup on unmount
  }, []);

  return (
    <header>
      <div className="logo">
        <i className="fas fa-people-arrows logo-icon"></i>
        <h1>Smart<span>Queue</span> System</h1>
      </div>
      <div className="date-time">
        <div>{currentDate}</div>
        <div>{currentTime}</div>
      </div>
    </header>
  );
}

export default Header;
