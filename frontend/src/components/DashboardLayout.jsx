import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ title, navItems, activeNav, onNavSelect, children }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-title">Citizen Care</span>
          <span className="badge badge-admin">{user?.role} Portal</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`sidebar-link ${activeNav === item.key ? 'active' : ''}`}
              onClick={() => onNavSelect(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <strong>{user?.fullName}</strong>
            <small>{user?.email}</small>
          </div>
          <button onClick={logout} className="btn-logout">
            Logout
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <h1>{title}</h1>
          <span className="topbar-user">
            Signed in as <strong>{user?.fullName}</strong>
          </span>
        </header>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
