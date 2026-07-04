'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import API from '../../../utils/api';

export default function AdminDashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);

  const [activeTab, setActiveTab] = useState('requests'); // 'requests' or 'users'
  const [searchTerm, setSearchTerm] = useState('');
  const [userSearchTerm, setUserSearchTerm] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Guard routing
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'admin') {
        router.push('/dashboard');
      }
    }
  }, [user, authLoading, router]);

  // Fetch admin stats
  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/stats');
      if (res.data.success) {
        setStats(res.data.data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch all service requests
  const fetchRequests = async () => {
    try {
      const res = await API.get('/admin/requests');
      if (res.data.success) {
        setRequests(res.data.data.requests);
      }
    } catch (err) {
      console.error('Failed to fetch requests:', err);
      setError('Could not retrieve service requests.');
    } finally {
      setLoadingRequests(false);
    }
  };

  // Fetch all users
  const fetchUsers = async () => {
    try {
      const res = await API.get('/admin/users');
      if (res.data.success) {
        setUsers(res.data.data.users);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchStats();
      fetchRequests();
      fetchUsers();
    }
  }, [user]);

  // Update request status API trigger
  const handleStatusChange = async (requestId, newStatus) => {
    setUpdatingId(requestId);
    setError('');
    setSuccess('');
    
    try {
      const res = await API.put(`/admin/requests/${requestId}`, { status: newStatus });
      if (res.data.success) {
        setSuccess(`Request #${requestId} status updated to '${newStatus}'`);
        
        // Update requests state locally
        setRequests((prev) =>
          prev.map((r) => (r.id === parseInt(requestId, 10) ? { ...r, status: newStatus, updated_at: new Date() } : r))
        );
        
        // Refresh Stats
        fetchStats();
      }
    } catch (err) {
      console.error('Failed to update status:', err);
      setError('Failed to update service request status. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (authLoading || !user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-800 mx-auto"></div>
          <p className="mt-4 text-slate-600 font-semibold">Loading portal secure session...</p>
        </div>
      </div>
    );
  }

  // Filter requests
  const filteredRequests = requests.filter((r) =>
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.requester_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.requester_email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter users
  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-100">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-emerald-950 text-white flex flex-col justify-between border-r-4 border-amber-500 shadow-md">
        <div className="p-6">
          <div className="flex items-center space-x-2 mb-8">
            <span className="text-3xl">🏛️</span>
            <div>
              <h2 className="text-md font-bold text-amber-400">KP Citizen Portal</h2>
              <span className="text-[10px] text-emerald-300">Administration Console</span>
            </div>
          </div>
          
          <nav className="space-y-2">
            <Link 
              href="/" 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-emerald-100 hover:bg-emerald-900 transition-colors text-sm"
            >
              <span>🏠</span>
              <span>Home Page</span>
            </Link>
            <button 
              onClick={() => setActiveTab('requests')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors text-sm ${activeTab === 'requests' ? 'bg-emerald-900 font-semibold text-amber-400 border-l-4 border-amber-400' : 'text-emerald-100 hover:bg-emerald-900'}`}
            >
              <span>📊</span>
              <span>Request Manager</span>
            </button>
            <button 
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors text-sm ${activeTab === 'users' ? 'bg-emerald-900 font-semibold text-amber-400 border-l-4 border-amber-400' : 'text-emerald-100 hover:bg-emerald-900'}`}
            >
              <span>👥</span>
              <span>User Directory</span>
            </button>
          </nav>
        </div>

        <div className="p-6 border-t border-emerald-900/60 bg-emerald-950">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-9 w-9 rounded-full bg-amber-500 text-slate-900 flex items-center justify-center font-bold text-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold truncate text-emerald-50">{user.name}</p>
              <p className="text-[10px] text-emerald-300 truncate">Administrator</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full bg-emerald-800 hover:bg-emerald-700 text-emerald-50 font-semibold text-xs py-2 px-4 rounded-md border border-emerald-600 transition-colors flex items-center justify-center space-x-2"
          >
            <span>🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <header className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Administrative Control Panel
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Review grievances, verify status pipelines, and manage system user scopes.
          </p>
        </header>

        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4 border-l-4 border-red-500">
            <div className="text-sm font-medium text-red-800">{error}</div>
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-md bg-emerald-50 p-4 border-l-4 border-emerald-500">
            <div className="text-sm font-medium text-emerald-800">{success}</div>
          </div>
        )}

        {/* Global Statistics Grid */}
        {!loadingStats && stats && (
          <section className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Total Requests</span>
              <span className="text-2xl font-extrabold text-slate-800 mt-2">{stats.requests.total}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Pending Review</span>
              <span className="text-2xl font-extrabold text-amber-600 mt-2">{stats.requests.pending}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">In-Progress</span>
              <span className="text-2xl font-extrabold text-blue-600 mt-2">{stats.requests.inProgress}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Resolved</span>
              <span className="text-2xl font-extrabold text-emerald-600 mt-2">{stats.requests.approved}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Rejected</span>
              <span className="text-2xl font-extrabold text-red-600 mt-2">{stats.requests.rejected}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">System Users</span>
              <span className="text-2xl font-extrabold text-slate-800 mt-2">
                {stats.users.total} <span className="text-xs font-semibold text-slate-400">({stats.users.citizens}C / {stats.users.admins}A)</span>
              </span>
            </div>
          </section>
        )}

        {/* Tab Pages */}
        {activeTab === 'requests' ? (
          /* REQUEST MANAGER TAB */
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
              <h3 className="text-lg font-bold text-slate-800 self-start sm:self-center">Grievance Service Requests</h3>
              <div className="w-full sm:max-w-xs relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="🔍 Search requests or citizens..."
                />
              </div>
            </div>

            {loadingRequests ? (
              <div className="p-12 text-center text-slate-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-800 mx-auto mb-4"></div>
                <span>Loading system requests...</span>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="p-16 text-center text-slate-500">
                <span className="text-4xl block mb-4">📁</span>
                <h4 className="text-base font-bold text-slate-800">No matching requests found</h4>
                <p className="text-sm text-slate-400 mt-1">Try adapting your search parameters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm text-slate-700">
                  <thead className="bg-slate-50 font-semibold text-slate-500 uppercase tracking-wider text-xs">
                    <tr>
                      <th className="px-6 py-4">Title & Requester</th>
                      <th className="px-6 py-4">Details</th>
                      <th className="px-6 py-4">Submitted Date</th>
                      <th className="px-6 py-4">Current Status</th>
                      <th className="px-6 py-4">Administrative Action</th>
                      <th className="px-6 py-4 text-right">Track</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 max-w-[220px]">
                          <p className="font-bold text-slate-800 truncate">{req.title}</p>
                          <div className="mt-1 flex flex-col text-[11px] text-slate-500">
                            <span className="font-semibold text-emerald-800">👤 {req.requester_name}</span>
                            <span className="truncate">✉️ {req.requester_email}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 max-w-[250px] truncate text-slate-500">
                          {req.description}
                        </td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-500">
                          {new Date(req.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
                            req.status === 'pending' ? 'bg-amber-50 text-amber-700 ring-amber-600/20' :
                            req.status === 'in-progress' ? 'bg-blue-50 text-blue-700 ring-blue-600/20' :
                            req.status === 'approved' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                            'bg-red-50 text-red-700 ring-red-600/20'
                          }`}>
                            {req.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            disabled={updatingId === req.id}
                            value={req.status}
                            onChange={(e) => handleStatusChange(req.id, e.target.value)}
                            className="text-xs font-semibold px-2 py-1.5 border border-slate-350 rounded-md bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In-Progress</option>
                            <option value="approved">Approved / Resolved</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            href={`/requests/${req.id}`}
                            className="inline-flex items-center text-xs font-bold text-emerald-800 hover:text-emerald-950 border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 rounded-md hover:bg-emerald-100 transition-colors"
                          >
                            🔍 Tracking Page
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          /* USER DIRECTORY TAB */
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
              <h3 className="text-lg font-bold text-slate-800 self-start sm:self-center">System Registered Users</h3>
              <div className="w-full sm:max-w-xs relative">
                <input
                  type="text"
                  value={userSearchTerm}
                  onChange={(e) => setUserSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="🔍 Search users..."
                />
              </div>
            </div>

            {loadingUsers ? (
              <div className="p-12 text-center text-slate-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-800 mx-auto mb-4"></div>
                <span>Loading users...</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-16 text-center text-slate-500">
                <span className="text-4xl block mb-4">👥</span>
                <h4 className="text-base font-bold text-slate-800">No users found</h4>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm text-slate-700">
                  <thead className="bg-slate-50 font-semibold text-slate-500 uppercase tracking-wider text-xs">
                    <tr>
                      <th className="px-6 py-4">User Name</th>
                      <th className="px-6 py-4">Email Address</th>
                      <th className="px-6 py-4">Assigned Role</th>
                      <th className="px-6 py-4">Registered Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-800 flex items-center space-x-3">
                          <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <span>{u.name}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 font-semibold">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset ${
                            u.role === 'admin' ? 'bg-amber-100 text-amber-900 ring-amber-500/20' : 'bg-slate-100 text-slate-800 ring-slate-500/10'
                          }`}>
                            {u.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-400 font-semibold">
                          {new Date(u.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
