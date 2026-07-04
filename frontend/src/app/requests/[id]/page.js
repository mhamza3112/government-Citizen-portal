'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import API from '../../../utils/api';

export default function RequestTrackingPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const { id } = useParams();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Routing guards
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, authLoading, router]);

  // Fetch request by ID
  useEffect(() => {
    const fetchRequestDetails = async () => {
      if (user && id) {
        try {
          const res = await API.get(`/requests/${id}`);
          if (res.data.success) {
            setRequest(res.data.data.request);
          }
        } catch (err) {
          console.error('Failed to fetch request details:', err);
          const message = err.response?.data?.message || 'Failed to retrieve request details.';
          setError(message);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchRequestDetails();
  }, [user, id]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-800 mx-auto"></div>
          <p className="mt-4 text-slate-600 font-semibold">Loading portal secure session...</p>
        </div>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="min-h-screen flex flex-col md:flex-row bg-slate-100">
        <aside className="w-full md:w-64 bg-emerald-950 text-white flex flex-col justify-between border-r-4 border-amber-500 shadow-md">
          <div className="p-6">
            <h2 className="text-md font-bold text-amber-400 mb-8">KP Citizen Portal</h2>
            <Link href={user?.role === 'admin' ? '/admin/dashboard' : '/dashboard'} className="text-sm font-semibold hover:underline">
              ← Back to Dashboard
            </Link>
          </div>
        </aside>
        <main className="flex-1 p-10">
          <div className="max-w-2xl bg-white p-8 rounded-2xl border border-slate-200 shadow-md text-center">
            <span className="text-4xl block mb-4">⚠️</span>
            <h3 className="text-lg font-bold text-slate-800">Error Loading Details</h3>
            <p className="text-sm text-slate-500 mt-2">{error || 'Request detail could not be loaded.'}</p>
            <Link
              href={user?.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
              className="inline-block mt-6 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold py-3 px-5 rounded-lg"
            >
              Return to Dashboard
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // Define steps for visual timeline
  const getTimelineSteps = (status) => {
    const steps = [
      { key: 'pending', title: 'Submitted & Pending', desc: 'Your request was successfully filed and is currently awaiting admin verification.', icon: '📩' },
      { key: 'in-progress', title: 'Under Investigation', desc: 'The inquiry is routed to the department officer and field investigation has started.', icon: '⚙️' },
    ];

    if (status === 'rejected') {
      steps.push({ key: 'rejected', title: 'Rejected', desc: 'Your grievance has been closed / rejected by the administrator.', icon: '❌', isFinal: true });
    } else {
      steps.push({ key: 'approved', title: 'Approved & Resolved', desc: 'Action has been completed, resolving the issue.', icon: '✅', isFinal: true });
    }

    return steps;
  };

  const timelineSteps = getTimelineSteps(request.status);

  // Determine current active index on timeline
  const getActiveIndex = (status, steps) => {
    if (status === 'pending') return 0;
    if (status === 'in-progress') return 1;
    if (status === 'approved' || status === 'rejected') return 2;
    return 0;
  };

  const activeIndex = getActiveIndex(request.status, timelineSteps);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1.5 rounded-full">⏳ Pending</span>;
      case 'in-progress':
        return <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1.5 rounded-full">⚙️ In-Progress</span>;
      case 'approved':
        return <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-full">✅ Approved</span>;
      case 'rejected':
        return <span className="bg-red-100 text-red-800 text-xs font-bold px-3 py-1.5 rounded-full">❌ Rejected</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 text-xs font-bold px-3 py-1.5 rounded-full">{status}</span>;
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
              href={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} 
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-emerald-100 hover:bg-emerald-900 transition-colors text-sm"
            >
              <span>📊</span>
              <span>My Dashboard</span>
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
            <Link href={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} className="hover:text-emerald-800 transition-colors">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-slate-700">Request Tracking</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight truncate max-w-xl">
                Track: {request.title}
              </h2>
              <p className="text-xs text-slate-500 mt-1 font-semibold">
                REQUEST ID: #{request.id} • Filed on {new Date(request.created_at).toLocaleString()}
              </p>
            </div>
            <div>
              {getStatusBadge(request.status)}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Detailed Request Card */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <h3 className="text-base font-bold text-slate-800 mb-4 border-b border-slate-100 pb-3">Grievance Information</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Title</h4>
                  <p className="text-sm font-bold text-slate-800 mt-1">{request.title}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Detailed Description</h4>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 whitespace-pre-wrap">
                    {request.description}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Submission Date</h4>
                    <p className="text-xs font-bold text-slate-800 mt-1">{new Date(request.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Last Updated</h4>
                    <p className="text-xs font-bold text-slate-800 mt-1">{new Date(request.updated_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <h3 className="text-base font-bold text-slate-800 mb-4 border-b border-slate-100 pb-3">Submitter / Requester</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-semibold text-slate-400">Full Name</span>
                  <p className="text-sm font-bold text-slate-800">{request.requester_name}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400">Email Address</span>
                  <p className="text-sm font-bold text-slate-800">{request.requester_email}</p>
                </div>
              </div>
            </section>
          </div>

          {/* Timeline Tracking Card */}
          <div className="lg:col-span-1">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 h-full">
              <h3 className="text-base font-bold text-slate-800 mb-6 border-b border-slate-100 pb-3">Resolution Timeline</h3>
              
              <div className="relative pl-10 space-y-8">
                {/* Visual Line */}
                <div className="absolute left-[19px] top-3 bottom-3 w-0.5 bg-slate-200"></div>

                {timelineSteps.map((step, idx) => {
                  const isActive = idx === activeIndex;
                  const isDone = idx < activeIndex;
                  const isRejected = step.key === 'rejected';

                  let borderClass = 'border-slate-200 bg-white text-slate-400';
                  let bgHighlightClass = 'bg-slate-50 border-slate-200';
                  let iconColorClass = 'text-slate-400';

                  if (isActive) {
                    borderClass = isRejected 
                      ? 'border-red-500 bg-red-100 text-red-700 ring-4 ring-red-50' 
                      : 'border-emerald-600 bg-emerald-100 text-emerald-800 ring-4 ring-emerald-50';
                    bgHighlightClass = isRejected ? 'bg-red-50/50 border-red-100 shadow-sm' : 'bg-emerald-50/50 border-emerald-100 shadow-sm';
                    iconColorClass = isRejected ? 'text-red-700' : 'text-emerald-800';
                  } else if (isDone) {
                    borderClass = 'border-emerald-600 bg-emerald-600 text-white';
                    bgHighlightClass = 'bg-emerald-50/20 border-emerald-100/55';
                    iconColorClass = 'text-emerald-600';
                  }

                  return (
                    <div key={idx} className="relative">
                      {/* Step Bubble Icon */}
                      <span className={`absolute -left-[30px] top-0 h-7 w-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all z-10 ${borderClass}`}>
                        {isDone ? '✓' : step.icon}
                      </span>
                      
                      {/* Step Details */}
                      <div className={`p-4 rounded-xl border transition-all ${bgHighlightClass}`}>
                        <h4 className={`text-xs font-bold ${isActive ? (isRejected ? 'text-red-800' : 'text-emerald-900') : (isDone ? 'text-slate-800' : 'text-slate-400')}`}>
                          {step.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          {step.desc}
                        </p>
                        {isActive && (
                          <span className={`inline-block text-[9px] font-extrabold uppercase mt-2 px-2 py-0.5 rounded ${isRejected ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                            Current State
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
