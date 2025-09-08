// C:\Smart Queue Management System\smartqueue-frontend\src\components\Login.jsx

import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [overlayClass, setOverlayClass] = useState('login-overlay-container'); // For animation
  const { login, authError } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setOverlayClass('login-overlay-container login-overlay-hidden'); // Start fade out animation

    try {
      await login(email, password);
      // AuthContext will handle redirection on success.
      // If login fails, the error will be set in AuthContext, and we reset state.
    } catch (error) {
      console.error("Login component caught error:", error);
      setLoading(false);
      setOverlayClass('login-overlay-container'); // Reset for next attempt
    }
  };

  // Reset overlay class if authError appears after a failed attempt
  useEffect(() => {
    if (authError) {
      setLoading(false);
      setOverlayClass('login-overlay-container');
    }
  }, [authError]);

  return (
    // Replicating .login-overlay and .login-container with React structure
    <div className={overlayClass}>
      <div className="login-container">
        <div className="login-logo">
          <i className="fas fa-people-arrows"></i>
          <h2>Smart<span>Queue</span> Login</h2>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-with-icon">
              <i className="fas fa-envelope"></i>
              <input
                type="email"
                id="email"
                className="form-control"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-with-icon">
              <i className="fas fa-lock"></i>
              <input
                type="password"
                id="password"
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? (
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
            ) : (
              <i className="fas fa-sign-in-alt"></i>
            )}
            {loading ? 'Logging in...' : 'Login to Dashboard'}
          </button>

          {authError && (
            <p className="text-red-500 text-sm mt-2">{authError}</p> // You'll need to add specific CSS for this error message
          )}
        </form>

        <div className="login-footer">
          <p>Need help? <a href="#">Contact Support</a> | <a href="#">Forgot Password?</a></p>
        </div>
      </div>
    </div>
  );
}

export default Login;
