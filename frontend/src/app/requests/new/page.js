'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import API from '../../../utils/api';

export default function NewRequestPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Basic Validation
    if (!title.trim() || !description.trim()) {
      setError('Both title and description are required.');
      return;
    }

    if (title.length > 150) {
      setError('Title cannot exceed 150 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post('/requests', { title, description });
      if (res.data.success) {
        setSuccess('Service request submitted successfully!');
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to submit request:', err);
      const message = err.response?.data?.message || 'Failed to submit request. Please try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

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
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-emerald-100 hover:bg-emerald-900 transition-colors text-sm"
            >
              <span>📊</span>
              <span>My Dashboard</span>
            </Link>
            <Link 
              href="/requests/new" 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-emerald-900 font-semibold text-amber-400 border-l-4 border-amber-400 transition-colors text-sm"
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
        <header className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 mb-2">
            <Link href="/dashboard" className="hover:text-emerald-800 transition-colors">My Dashboard</Link>
            <span>/</span>
            <span className="text-slate-700">Submit Request</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Submit New Service Request
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Fill in the details below. Our administrative team will review your request and begin processing.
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

        {/* Request Form */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 max-w-3xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-slate-700 mb-1">
                Grievance / Request Title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="block w-full px-4 py-3 border border-slate-300 rounded-lg text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="Brief title (e.g. Broken water mains on Sector G-3)"
                required
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Maximum 150 characters. Keep it clear and concise.
              </span>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-slate-700 mb-1">
                Detailed Description & Location
              </label>
              <textarea
                id="description"
                rows="6"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block w-full px-4 py-3 border border-slate-300 rounded-lg text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="Please describe your grievance in detail. Include specific street addresses, landmarks, and context to expedite department routing..."
                required
              ></textarea>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <Link
                href="/dashboard"
                className="w-full sm:w-auto text-center px-5 py-3 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50 transition-colors text-sm"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg shadow-md hover:shadow-lg transition-all text-sm disabled:bg-amber-300"
              >
                {submitting ? 'Submitting Request...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
