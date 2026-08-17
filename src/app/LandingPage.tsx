import React from 'react';

export default function LandingPage({ onEnterStudent, onEnterStaff }: { onEnterStudent: () => void, onEnterStaff: () => void }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-800/80 px-6 py-4 flex justify-between items-center bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-indigo-500/20">
            H
          </div>
          <div>
            <span className="font-bold tracking-tight text-xl">HostelOS</span>
            <span className="text-indigo-400 font-medium text-xs ml-1 bg-indigo-500/10 px-1.5 py-0.5 rounded-md border border-indigo-500/20">AI</span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={onEnterStaff} 
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-200"
          >
            Staff Portal
          </button>
          <button 
            onClick={onEnterStudent} 
            className="bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white px-4 py-2 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/25 active:scale-95"
          >
            Student Login
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 md:py-24 text-center max-w-5xl mx-auto w-full">
        <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/20 px-3.5 py-1.5 rounded-full text-indigo-300 text-xs font-semibold tracking-wide uppercase mb-6 animate-pulse">
          ⚡ Hackathon Ready MVP
        </div>
        
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent leading-[1.15] mb-6">
          Hostel problems shouldn't <br className="hidden md:inline" />need five phone calls.
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          HostelOS AI turns complaints, maintenance requests, and complex hostel queries into one intelligent conversation. Built for Northbridge University.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md mx-auto mb-16">
          <button 
            onClick={onEnterStudent}
            className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold px-8 py-4 rounded-2xl shadow-xl shadow-indigo-500/20 transition-all duration-300 hover:scale-105 active:scale-95 text-base"
          >
            Open Student Portal
          </button>
          <button 
            onClick={onEnterStaff}
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold px-8 py-4 rounded-2xl transition-all duration-300 hover:text-white"
          >
            Staff Dashboard
          </button>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left mt-8">
          <div className="bg-slate-900/60 border border-slate-800/80 p-6 rounded-2xl hover:border-indigo-500/40 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-5 text-indigo-400 font-bold group-hover:scale-110 transition-transform">
              💬
            </div>
            <h3 className="text-lg font-bold text-white mb-2">AI Help Desk</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Ask about mess times, quiet hours, room details or hostel policies. Get instant, reliable answers backed by Nova Residency rules.
            </p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 p-6 rounded-2xl hover:border-indigo-500/40 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-5 text-indigo-400 font-bold group-hover:scale-110 transition-transform">
              🔧
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Smart Maintenance</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Report plumbing, electrical, or Wi-Fi bugs in 30 seconds. The AI structures and logs the request right into our tracking queue.
            </p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 p-6 rounded-2xl hover:border-indigo-500/40 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-5 text-indigo-400 font-bold group-hover:scale-110 transition-transform">
              📊
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Real-time Tracking</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              No more guessing if your complaint has been seen. Follow along with a progress timeline from submission to resolution.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 px-6 py-8 text-center text-xs text-slate-500">
        HostelOS AI • Northbridge University Hackathon MVP • 2026
      </footer>
    </div>
  );
}
