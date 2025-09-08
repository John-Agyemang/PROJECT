import { useContext } from 'react';
import Layout from './components/Layout';
import { AuthContext } from './context/AuthContext';

// Import dashboards for different user roles
import AdminDashboard from './components/admin/AdminDashboard';
import Login from './components/auth/Login';
import StaffDashboard from './components/staff/StaffDashboard';
import StudentDashboard from './components/student/StudentDashboard';

function App() {
  const { user, role } = useContext(AuthContext);

  // Determine which component to render based on authentication and role
  let content;

  if (!user) {
    content = <Login />;
  } else if (role === 'student') {
    content = <StudentDashboard />;
  } else if (role === 'staff') {
    content = <StaffDashboard />;
  } else if (role === 'admin') {
    content = <AdminDashboard />;
  } else {
    content = <p>Loading...</p>;
  }

  return (
    <Layout>
      {content}
    </Layout>
  );
}

export default App;