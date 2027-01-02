import { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusLabel } from '../../components/RequestStatus';

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState('requests');
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchUserData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, reqRes] = await Promise.all([
        api.get('/user/dashboard'),
        api.get('/user/requests'),
      ]);
      setStats(statsRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await api.post('/user/requests', { title, description });
      setTitle('');
      setDescription('');
      setSuccessMsg('Your request has been submitted!');
      setActiveTab('requests');
      await fetchUserData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  const navItems = [
    { key: 'requests', label: `My Requests (${requests.length})` },
    { key: 'submit', label: 'Submit New Request' },
  ];

  return (
    <DashboardLayout
      title="User Dashboard"
      navItems={navItems}
      activeNav={activeTab}
      onNavSelect={setActiveTab}
    >
      {error && <div className="error-banner">{error}</div>}
      {successMsg && <div className="success-banner">{successMsg}</div>}

      {stats && (
        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">My Total Requests</span>
            <span className="stat-value">{stats.totalRequests}</span>
          </div>
          <div className="stat-card stat-pending">
            <span className="stat-label"><StatusLabel status="Pending" /></span>
            <span className="stat-value">{stats.pendingRequests}</span>
          </div>
          <div className="stat-card stat-progress">
            <span className="stat-label"><StatusLabel status="InProgress" /></span>
            <span className="stat-value">{stats.inProgressRequests}</span>
          </div>
          <div className="stat-card stat-resolved">
            <span className="stat-label"><StatusLabel status="Resolved" /></span>
            <span className="stat-value">{stats.resolvedRequests}</span>
          </div>
        </section>
      )}

      {activeTab === 'submit' ? (
        <section className="card" style={{ maxWidth: '620px' }}>
          <h2>Submit a Citizen Request</h2>
          <p className="subtitle" style={{ marginBottom: '1rem' }}>
            Report an issue or request assistance
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reqTitle">Title</label>
              <input
                id="reqTitle"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Street light not working"
                maxLength={150}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reqDesc">Description</label>
              <textarea
                id="reqDesc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the location and details..."
                maxLength={1000}
                required
              />
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </section>
      ) : (
        <section className="card">
          <div className="card-header-row">
            <h2>My Submitted Requests ({requests.length})</h2>
            <button
              type="button"
              onClick={() => setActiveTab('submit')}
              className="btn-nav-primary"
            >
              + New Request
            </button>
          </div>

          {loading ? (
            <p className="empty-text">Loading requests...</p>
          ) : requests.length === 0 ? (
            <p className="empty-text">You haven&apos;t submitted any requests yet.</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id}>
                      <td>#{req.id}</td>
                      <td><strong>{req.title}</strong></td>
                      <td className="desc-cell">{req.description}</td>
                      <td>
                        <span className={`badge badge-${req.status.toLowerCase()}`}>
                          <StatusLabel status={req.status} />
                        </span>
                      </td>
                      <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </DashboardLayout>
  );
}
