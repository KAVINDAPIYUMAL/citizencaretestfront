import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function UnauthorizedPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const goHome = () => {
    if (user?.role === 'Admin') navigate('/admin/dashboard');
    else if (user?.role === 'User') navigate('/user/dashboard');
    else navigate('/login');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>403 - Access Denied</h1>
        <p className="subtitle">You do not have permission to view this page.</p>
        <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
          <button onClick={goHome} className="btn-primary">
            Go to My Dashboard
          </button>
          <button onClick={logout} className="btn-secondary">
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
