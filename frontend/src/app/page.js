'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  const services = [
    { name: 'Municipal Services', icon: '🏢', desc: 'Waste management, water supply, street lighting, and public parks.' },
    { name: 'Healthcare & Hospitals', icon: '🏥', desc: 'Queries, requests, and feedback on local clinics and public hospitals.' },
    { name: 'Education & Schools', icon: '📚', desc: 'Government schools infrastructure, teachers presence, and scholarship queries.' },
    { name: 'Revenue & Land Record', icon: '📜', desc: 'Assistance with land registration, fard verification, and tax queries.' },
    { name: 'Law & Order (Police)', icon: '👮', desc: 'Direct complaints or feedback regarding public safety and police conduct.' },
    { name: 'Infrastructure & Roads', icon: '🛣️', desc: 'Pothole repairs, bridge construction, and utility wiring complaints.' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-emerald-950 text-white border-b-4 border-amber-500 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <span className="text-3xl">🏛️</span>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-amber-400">
                PakhtunKhawa Citizen Portal
              </h1>
              <p className="text-xs text-emerald-200">Government of Khyber Pakhtunkhwa • Innovation Center</p>
            </div>
          </div>
          <nav className="flex space-x-4">
            {user ? (
              <Link 
                href={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold px-4 sm:px-5 py-2 rounded-md shadow-sm transition text-sm"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link 
                  href="/auth/login"
                  className="text-emerald-100 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  Sign In
                </Link>
                <Link 
                  href="/auth/register"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold px-4 sm:px-5 py-2 rounded-md shadow-sm transition text-sm"
                >
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-emerald-900 text-white py-16 sm:py-24 shadow-inner relative overflow-hidden bg-kp-gradient">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(5,150,105,0.2),transparent)]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <span className="inline-flex items-center rounded-full bg-emerald-800 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-inset ring-amber-500/20 mb-6">
            KPK Grievance & Service Resolution Portal
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
            Bridging the Gap Between <br className="hidden sm:inline" />
            <span className="text-amber-400">Citizens & Government</span>
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-emerald-100 mb-10 leading-relaxed">
            Submit service requests, register grievances, track resolution timelines, and access public facilities directly. Powered by the PakhtunKhawa Digital Innovation Center.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link
              href={user ? "/requests/new" : "/auth/login?redirect=/requests/new"}
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-8 py-4 rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 text-center text-base"
            >
              Submit a Service Request
            </Link>
            <Link
              href={user ? "/dashboard" : "/auth/login"}
              className="w-full sm:w-auto bg-emerald-800/80 hover:bg-emerald-800 border border-emerald-600 text-emerald-50 font-semibold px-8 py-4 rounded-lg shadow transition text-center text-base"
            >
              Track Request Status
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="bg-white py-12 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <p className="text-4xl font-extrabold text-emerald-800">45,210+</p>
              <p className="text-sm font-semibold text-slate-500 mt-2 uppercase tracking-wider">Total Complaints Filed</p>
            </div>
            <div className="p-6 md:border-x border-slate-200">
              <p className="text-4xl font-extrabold text-emerald-800">92.4%</p>
              <p className="text-sm font-semibold text-slate-500 mt-2 uppercase tracking-wider">Resolution Rate</p>
            </div>
            <div className="p-6">
              <p className="text-4xl font-extrabold text-emerald-800">&lt; 3 Days</p>
              <p className="text-sm font-semibold text-slate-500 mt-2 uppercase tracking-wider">Avg. Response Time</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h3 className="text-3xl font-bold text-slate-900">Departments & Categories</h3>
          <p className="text-slate-500 mt-3 text-base">
            Select the appropriate department to submit your requests. Your request is automatically routed to the relevant district officer.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((svc, i) => (
            <div 
              key={i} 
              className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200/80 hover-lift flex flex-col justify-between"
            >
              <div>
                <span className="text-4xl p-3 bg-slate-50 rounded-xl inline-block mb-6">{svc.icon}</span>
                <h4 className="text-lg font-bold text-slate-800 mb-2">{svc.name}</h4>
                <p className="text-sm text-slate-500 leading-relaxed mb-6">{svc.desc}</p>
              </div>
              <Link 
                href={user ? "/requests/new" : "/auth/login?redirect=/requests/new"}
                className="text-sm font-bold text-emerald-700 hover:text-emerald-900 inline-flex items-center space-x-1 hover:underline"
              >
                <span>Submit complaint</span>
                <span>→</span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Informational Callout */}
      <section className="bg-slate-100 py-16 border-t border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h3 className="text-2xl font-bold text-slate-900">How It Works</h3>
            <p className="text-slate-500 mt-3 text-sm leading-relaxed">
              Once you submit a request, it is assigned a tracking ID and routed to the corresponding department. The admin monitors progress, updating status badges. You will get clear timeline updates as the grievance moves from **Pending** to **In-Progress**, and finally to **Approved** or **Rejected**.
            </p>
          </div>
          <div className="flex-shrink-0 bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm max-w-sm">
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-sm">
                <span className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">1</span>
                <span className="font-semibold text-slate-800">Register with email</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <span className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">2</span>
                <span className="font-semibold text-slate-800">File your request description</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <span className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">3</span>
                <span className="font-semibold text-slate-800">Track resolution dashboard</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-emerald-950 text-white mt-auto py-10 border-t border-amber-500/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:flex md:justify-between md:items-center">
          <p className="text-xs text-emerald-200">
            &copy; {new Date().getFullYear()} Government of Khyber Pakhtunkhwa. All rights reserved.
          </p>
          <div className="mt-4 md:mt-0 flex justify-center space-x-6 text-xs text-emerald-200">
            <span className="hover:text-amber-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-amber-400 cursor-pointer">Terms of Use</span>
            <span className="hover:text-amber-400 cursor-pointer">Innovation Center Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
