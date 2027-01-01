import { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import DashboardLayout from '../../components/DashboardLayout';

export default function AdminDashboard() {

  const [activeTab, setActiveTab] = useState('requests');
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchDashboardData = async (filter = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, reqRes, usersRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/requests', {
          params: filter !== 'All' ? { status: filter } : {},
        }),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data);
      setRequests(reqRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleFilterChange = async (newFilter) => {
    setStatusFilter(newFilter);
    try {
      const res = await api.get('/admin/requests', {
        params: newFilter !== 'All' ? { status: newFilter } : {},
      });
      setRequests(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to filter requests.');
    }
  };

  const handleStatusChange = async (requestId, newStatus) => {
    setError('');
    setSuccessMsg('');
    try {
      await api.put(`/admin/requests/${requestId}/status`, { status: newStatus });
      setSuccessMsg(`Request #${requestId} status updated to ${newStatus}.`);
      await fetchDashboardData(statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDeleteRequest = async (requestId) => {
    if (!window.confirm(`Delete request #${requestId}?`)) return;
    setError('');
    setSuccessMsg('');
    try {
      await api.delete(`/admin/requests/${requestId}`);
      setSuccessMsg(`Request #${requestId} deleted.`);
      await fetchDashboardData(statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete request.');
    }
  };

  const handleUserApproval = async (userId, newStatus) => {
    setError('');
    setSuccessMsg('');
    try {
      await api.put(`/admin/users/${userId}/status`, { status: newStatus });
      setSuccessMsg(`User #${userId} marked as ${newStatus}.`);
      await fetchDashboardData(statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user status.');
    }
  };

  const navItems = [
    { key: 'requests', label: `Citizen Requests (${requests.length})` },
    {
      key: 'users',
      label: stats?.pendingUsers
        ? `Manage Users (${users.length}) • ${stats.pendingUsers} Pending`
        : `Manage Users (${users.length})`,
    },
  ];

  return (
    <DashboardLayout
      title="Admin Dashboard"
      navItems={navItems}
      activeNav={activeTab}
      onNavSelect={setActiveTab}
    >
      {error && <div className="error-banner">{error}</div>}
      {successMsg && <div className="success-banner">{successMsg}</div>}

      {stats && (
        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Registered Users</span>
            <span className="stat-value">{stats.totalUsers}</span>
          </div>
          <div className="stat-card stat-pending">
            <span className="stat-label">Pending Users</span>
            <span className="stat-value">{stats.pendingUsers}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Requests</span>
            <span className="stat-value">{stats.totalRequests}</span>
          </div>
          <div className="stat-card stat-pending">
            <span className="stat-label">Pending</span>
            <span className="stat-value">{stats.pendingRequests}</span>
          </div>
          <div className="stat-card stat-progress">
            <span className="stat-label">In Progress</span>
            <span className="stat-value">{stats.inProgressRequests}</span>
          </div>
          <div className="stat-card stat-resolved">
            <span className="stat-label">Resolved</span>
            <span className="stat-value">{stats.resolvedRequests}</span>
          </div>
        </section>
      )}

      {loading ? (
        <div className="card">Loading dashboard data...</div>
      ) : activeTab === 'requests' ? (
        <section className="card">
          <div className="card-header-row">
            <h2>All Citizen Requests</h2>
            <div className="filter-group">
              <label htmlFor="statusFilter">Filter:</label>
              <select
                id="statusFilter"
                value={statusFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="select-input"
              >
                <option value="All">All</option>
                <option value="Pending">Pending</option>
                <option value="InProgress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>

          {requests.length === 0 ? (
            <p className="empty-text">No citizen requests found.</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Submitted By</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id}>
                      <td>#{req.id}</td>
                      <td><strong>{req.title}</strong></td>
                      <td className="desc-cell">{req.description}</td>
                      <td>
                        <div>{req.userFullName}</div>
                        <small className="muted-text">{req.userEmail}</small>
                      </td>
                      <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge badge-${req.status.toLowerCase()}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <select
                          value={req.status}
                          onChange={(e) => handleStatusChange(req.id, e.target.value)}
                          className="select-input"
                          aria-label={`Status for request ${req.id}`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="InProgress">InProgress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                        <button
                          onClick={() => handleDeleteRequest(req.id)}
                          className="btn-danger-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <section className="card">
          <div className="card-header-row">
            <h2>Registered Users</h2>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Requests</th>
                  <th>Joined</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Approval</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td><strong>{u.fullName}</strong></td>
                    <td>{u.email}</td>
                    <td>{u.requestCount}</td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span
                        className={`badge ${
                          u.role === 'Admin' ? 'badge-admin' : 'badge-user'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge badge-${(u.status || 'approved').toLowerCase()}`}
                      >
                        {u.status || 'Approved'}
                      </span>
                    </td>
                    <td className="actions-cell">
                      {u.role !== 'Admin' ? (
                        <>
                          {u.status !== 'Approved' && (
                            <button
                              type="button"
                              onClick={() => handleUserApproval(u.id, 'Approved')}
                              className="btn-accept-sm"
                            >
                              Accept
                            </button>
                          )}
                          {u.status !== 'Rejected' && (
                            <button
                              type="button"
                              onClick={() => handleUserApproval(u.id, 'Rejected')}
                              className="btn-danger-sm"
                            >
                              Reject
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="muted-text">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}
