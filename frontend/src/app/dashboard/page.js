'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';

export default function CitizenDashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  // Routing guards
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role === 'admin') {
        router.push('/admin/dashboard');
      }
    }
  }, [user, authLoading, router]);

  // Fetch citizen requests
  useEffect(() => {
    const fetchMyRequests = async () => {
      if (user && user.role === 'citizen') {
        try {
          const res = await API.get('/requests/my');
          if (res.data.success) {
            setRequests(res.data.data.requests);
          }
        } catch (err) {
          console.error('Failed to fetch requests:', err);
          setError('Could not retrieve your requests. Please try refreshing.');
        } finally {
          setLoading(false);
        }
      }
    };
    fetchMyRequests();
  }, [user]);

  if (authLoading || !user || user.role !== 'citizen') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-800 mx-auto"></div>
          <p className="mt-4 text-slate-600 font-semibold">Loading portal secure session...</p>
        </div>
      </div>
    );
  }

  // Calculate status counts
  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === 'pending').length,
    inProgress: requests.filter((r) => r.status === 'in-progress').length,
    approved: requests.filter((r) => r.status === 'approved').length,
    rejected: requests.filter((r) => r.status === 'rejected').length,
  };

  // Filter requests by search term
  const filteredRequests = requests.filter((r) =>
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center rounded-md bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-600/20">
            ⏳ Pending
          </span>
        );
      case 'in-progress':
        return (
          <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-600/20">
            ⚙️ In-Progress
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
            ✅ Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center rounded-md bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 ring-1 ring-inset ring-red-600/20">
            ❌ Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-md bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-100">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-emerald-950 text-white flex flex-col justify-between border-r-4 border-amber-500 shadow-md">
        <div className="p-6">
          <div className="flex items-center space-x-2 mb-8">
            <span className="text-3xl">🏛️</span>
            <div>
              <h2 className="text-md font-bold text-amber-400">KP Citizen Portal</h2>
              <span className="text-[10px] text-emerald-300">Citizen Service Center</span>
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
            <Link 
              href="/dashboard" 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-emerald-900 font-semibold text-amber-400 border-l-4 border-amber-400 transition-colors text-sm"
            >
              <span>📊</span>
              <span>My Dashboard</span>
            </Link>
            <Link 
              href="/requests/new" 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-emerald-100 hover:bg-emerald-900 transition-colors text-sm"
            >
              <span>📝</span>
              <span>Submit Request</span>
            </Link>
          </nav>
        </div>

        <div className="p-6 border-t border-emerald-900/60 bg-emerald-950">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-9 w-9 rounded-full bg-amber-500 text-slate-900 flex items-center justify-center font-bold text-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold truncate text-emerald-50">{user.name}</p>
              <p className="text-[10px] text-emerald-300 truncate">{user.email}</p>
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

      {/* Main Body */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome, {user.name}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Submit new requests or check status progress on current grievances.
            </p>
          </div>
          <Link
            href="/requests/new"
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 py-3 rounded-lg shadow-md hover:shadow-lg transition-all text-sm flex items-center space-x-2"
          >
            <span>➕</span>
            <span>New Service Request</span>
          </Link>
        </header>

        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4 border-l-4 border-red-500">
            <div className="text-sm font-medium text-red-800">{error}</div>
          </div>
        )}

        {/* Stats Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">All Requests</span>
            <span className="text-2xl font-bold text-slate-800 mt-2">{stats.total}</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Pending</span>
            <span className="text-2xl font-bold text-amber-600 mt-2">{stats.pending}</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">In-Progress</span>
            <span className="text-2xl font-bold text-blue-600 mt-2">{stats.inProgress}</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Approved</span>
            <span className="text-2xl font-bold text-emerald-600 mt-2">{stats.approved}</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Rejected</span>
            <span className="text-2xl font-bold text-red-600 mt-2">{stats.rejected}</span>
          </div>
        </section>

        {/* Search bar & List Table */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h3 className="text-lg font-bold text-slate-800 self-start sm:self-center">Service History</h3>
            <div className="w-full sm:max-w-xs relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="🔍 Search requests..."
              />
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-500">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-800 mx-auto mb-4"></div>
              <span>Fetching requests...</span>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="p-16 text-center">
              <span className="text-4xl block mb-4">📁</span>
              <h4 className="text-base font-bold text-slate-800">No requests found</h4>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                {searchTerm 
                  ? "No results matching your keyword. Try entering a different search term." 
                  : "You haven't submitted any service requests yet. Click the submit button to file your first request."}
              </p>
              {!searchTerm && (
                <Link
                  href="/requests/new"
                  className="inline-block mt-6 bg-emerald-800 hover:bg-emerald-950 text-white font-semibold text-xs py-3 px-5 rounded-lg transition-colors"
                >
                  File a Request Now
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm text-slate-700">
                <thead className="bg-slate-50 font-semibold text-slate-500 uppercase tracking-wider text-xs">
                  <tr>
                    <th className="px-6 py-4">Title</th>
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4">Submitted Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800 max-w-[200px] truncate">
                        {req.title}
                      </td>
                      <td className="px-6 py-4 max-w-[300px] truncate text-slate-500">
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
                        {getStatusBadge(req.status)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/requests/${req.id}`}
                          className="inline-flex items-center text-xs font-bold text-emerald-800 hover:text-emerald-950 border border-emerald-200 bg-emerald-50 px-3 py-1.5 rounded-md hover:bg-emerald-100 transition-colors"
                        >
                          🔍 Track Detail
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
