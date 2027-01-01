import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState('User');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const handleRoleSwitch = (role) => {
    setSelectedRole(role);
    setEmail('');
    setPassword('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);

      if (loggedInUser.role !== selectedRole) {
        await logout();
        setError(
          `This account has the "${loggedInUser.role}" role. Please switch to the ${loggedInUser.role} login option.`
        );
        return;
      }

      if (loggedInUser.role === 'Admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/user/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Citizen Care</h1>
        <p className="subtitle">Choose your portal and sign in</p>

        <div className="role-selector" role="tablist" aria-label="Login role selector">
          <button
            type="button"
            className={`role-option ${selectedRole === 'User' ? 'active' : ''}`}
            onClick={() => handleRoleSwitch('User')}
          >
            User
          </button>
          <button
            type="button"
            className={`role-option ${selectedRole === 'Admin' ? 'active' : ''}`}
            onClick={() => handleRoleSwitch('Admin')}
          >
            Admin
          </button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label htmlFor={`email-${selectedRole}`}>
              {selectedRole === 'Admin' ? 'Admin Email' : 'User Email'}
            </label>
            <input
              id={`email-${selectedRole}`}
              name={`email-${selectedRole}`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                selectedRole === 'Admin' ? 'admin@citizencare.lk' : 'user@citizencare.lk'
              }
              autoComplete="off"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor={`password-${selectedRole}`}>Password</label>
            <PasswordInput
              id={`password-${selectedRole}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : `Sign In as ${selectedRole}`}
          </button>
        </form>

        {selectedRole === 'User' && (
          <p className="auth-footer">
            Don&apos;t have an account? <Link to="/register">Register here</Link>
          </p>
        )}
        <p className="auth-footer" style={{ marginTop: '0.5rem' }}>
          <Link to="/">&larr; Back to Home</Link>
        </p>
      </div>
    </div>
  );
}
