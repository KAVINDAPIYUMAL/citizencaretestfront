import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated, user, logout } = useAuth();

  const dashboardPath = user?.role === 'Admin' ? '/admin/dashboard' : '/user/dashboard';

  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <div className="nav-brand">Citizen Care</div>
        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="btn-nav-primary">
                Go to Dashboard
              </Link>
              <button onClick={logout} className="btn-nav-secondary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-nav-secondary">
                Sign In
              </Link>
              <Link to="/register" className="btn-nav-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>

      <main className="landing-main">
        <div className="landing-left">
          <span className="landing-tag">Public Service Portal</span>
          <h1>Citizen Care Portal</h1>
          <p>
            Report community issues, submit public service requests, and track
            resolution progress in one place.
          </p>

          <div className="hero-cta-left">
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn-hero-primary">
                Open {user?.role} Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-hero-primary">
                  Sign In
                </Link>
                <Link to="/register" className="btn-hero-secondary">
                  Create Citizen Account
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="landing-right">
          <div className="steps-panel">
            <h2>How It Works</h2>
            <div className="step-item">
              <span className="step-num">01</span>
              <div>
                <h3>Submit a Request</h3>
                <p>Report street, water, sanitation, or public facility issues directly.</p>
              </div>
            </div>
            <div className="step-item">
              <span className="step-num">02</span>
              <div>
                <h3>Track Progress</h3>
                <p>Follow every request from Pending to In Progress and Resolved.</p>
              </div>
            </div>
            <div className="step-item">
              <span className="step-num">03</span>
              <div>
                <h3>Quick Resolution</h3>
                <p>Administrators review and update service requests efficiently.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
