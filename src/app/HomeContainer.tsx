'use client';

import React, { useState, useEffect, useRef } from 'react';
import LandingPage from './LandingPage';
import { 
  LayoutDashboard, 
  MessageSquare, 
  AlertOctagon, 
  Wrench, 
  Home, 
  Building2, 
  History, 
  Bell, 
  Settings, 
  LogOut, 
  ChevronRight, 
  Send, 
  User, 
  Clock, 
  CheckCircle, 
  ChevronDown, 
  Search, 
  FileText,
  AlertTriangle
} from 'lucide-react';

export default function HomeContainer() {
  const [view, setView] = useState<'landing' | 'student' | 'staff'>('landing');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'complaints' | 'maintenance' | 'room' | 'facilities' | 'history'>('dashboard');

  // Name prompt state
  const [userName, setUserName] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  
  // Data State
  const [student, setStudent] = useState<any>(null);
  const [roommates, setRoommates] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [facilities, setFacilities] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Chat State — initialised after name is known
  const [messages, setMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Forms State
  const [complaintForm, setComplaintForm] = useState({ category: 'Cleanliness', description: '', location: '', priority: 'Medium' });
  const [maintenanceForm, setMaintenanceForm] = useState({ category: 'Plumbing', description: '', priority: 'Medium' });
  const [roomChangeForm, setRoomChangeForm] = useState({ requestedType: 'Single Occupancy', reason: '' });
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Admin Dashboard State
  const [adminRequests, setAdminRequests] = useState<any>({ complaints: [], maintenance: [], roomChanges: [], staffNotes: [] });
  const [adminSearch, setAdminSearch] = useState('');
  const [selectedAdminRequest, setSelectedAdminRequest] = useState<any>(null);
  const [adminActionState, setAdminActionState] = useState({ status: '', priority: '', assignedStaff: '', note: '' });

  // Notifications drawer
  const [showNotifications, setShowNotifications] = useState(false);

  // When view switches to student, show name prompt if no name yet
  const enterStudentView = () => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('hostelOS_name') : '';
    if (saved) {
      setUserName(saved);
      setMessages([{ role: 'assistant', content: `Hello ${saved}! I am HostelOS AI. How can I help you with your room B-204, facilities, or maintenance requests today?` }]);
      setView('student');
    } else {
      setShowNamePrompt(true);
      setTimeout(() => nameInputRef.current?.focus(), 100);
    }
  };

  const submitName = (e: React.FormEvent) => {
    e.preventDefault();
    const n = nameInput.trim();
    if (!n) return;
    setUserName(n);
    if (typeof window !== 'undefined') localStorage.setItem('hostelOS_name', n);
    setMessages([{ role: 'assistant', content: `Hello ${n}! I am HostelOS AI. How can I help you with your room, facilities, or maintenance requests today?` }]);
    setShowNamePrompt(false);
    setView('student');
  };

  // Load Initial Student Data
  const loadStudentData = async () => {
    try {
      const res = await fetch('/api/student');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStudent(data.student);
      setRoommates(data.roommates);
      setNotifications(data.notifications);
    } catch (e) {
      console.error(e);
    }
  };

  const loadRequests = async () => {
    try {
      const res = await fetch('/api/requests');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRequests(data.all || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadFacilities = async () => {
    try {
      const res = await fetch('/api/facilities');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFacilities(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadAdminData = async () => {
    try {
      const res = await fetch('/api/admin');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAdminRequests(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (view === 'student') {
      loadStudentData();
      loadRequests();
      loadFacilities();
    } else if (view === 'staff') {
      loadAdminData();
    }
  }, [view]);

  // Handle Chat Submit
  const handleChatSubmit = async (e: React.FormEvent | null, customMsg?: string) => {
    e?.preventDefault();
    const textToSend = customMsg || chatInput;
    if (!textToSend.trim()) return;

    const userMsg = { role: 'user', content: textToSend };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    if (!customMsg) setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages, userName })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      
      // If AI automatically executed a ticket, reload requests and student notifications
      if (data.action) {
        setTimeout(() => {
          loadRequests();
          loadStudentData();
        }, 1000);
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err.message || 'Server timeout'}` }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Submit Complaint Form
  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSuccess(null);
    setFormError(null);
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(complaintForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFormSuccess(`Complaint submitted successfully! ID: ${data.id}`);
      setComplaintForm({ category: 'Cleanliness', description: '', location: '', priority: 'Medium' });
      loadRequests();
      loadStudentData();
    } catch (e: any) {
      setFormError(e.message || 'Submission failed');
    }
  };

  // Submit Maintenance Form
  const handleMaintenanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSuccess(null);
    setFormError(null);
    try {
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(maintenanceForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFormSuccess(`Maintenance request submitted! ID: ${data.id}`);
      setMaintenanceForm({ category: 'Plumbing', description: '', priority: 'Medium' });
      loadRequests();
      loadStudentData();
    } catch (e: any) {
      setFormError(e.message || 'Submission failed');
    }
  };

  // Submit Room Change Form
  const handleRoomChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSuccess(null);
    setFormError(null);
    try {
      const res = await fetch('/api/room-change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requested_type: roomChangeForm.requestedType,
          reason: roomChangeForm.reason
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFormSuccess(`Room change request submitted! ID: ${data.id}`);
      setRoomChangeForm({ requestedType: 'Single Occupancy', reason: '' });
      loadRequests();
      loadStudentData();
    } catch (e: any) {
      setFormError(e.message || 'Submission failed');
    }
  };

  // Admin Actions
  const handleAdminUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdminRequest) return;
    try {
      const res = await fetch('/api/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedAdminRequest.id,
          type: selectedAdminRequest.type,
          status: adminActionState.status || undefined,
          priority: adminActionState.priority || undefined,
          assigned_staff: adminActionState.assignedStaff || undefined,
          note: adminActionState.note || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Reset & Reload
      setSelectedAdminRequest(null);
      setAdminActionState({ status: '', priority: '', assignedStaff: '', note: '' });
      loadAdminData();
    } catch (err: any) {
      alert(`Error updating ticket: ${err.message}`);
    }
  };

  if (showNamePrompt) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 w-full max-w-md shadow-2xl">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-white">H</div>
            <div>
              <span className="font-bold text-white text-lg">HostelOS</span>
              <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded ml-1 border border-indigo-500/20">AI</span>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">Welcome to Nova Residency</h2>
          <p className="text-slate-400 text-sm mb-6">Please enter your name to personalise your experience.</p>
          <form onSubmit={submitName} className="space-y-4">
            <input
              ref={nameInputRef}
              type="text"
              placeholder="Your full name (e.g. Alex Morgan)"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-colors text-sm"
            >
              Enter Student Portal →
            </button>
            <button
              type="button"
              onClick={() => setShowNamePrompt(false)}
              className="w-full text-slate-500 hover:text-slate-300 text-xs py-1 transition-colors"
            >
              Back to Landing Page
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (view === 'landing') {
    return (
      <LandingPage 
        onEnterStudent={enterStudentView} 
        onEnterStaff={() => setView('staff')} 
      />
    );
  }

  // Dashboard calculations
  const activeRequestsCount = requests.filter(r => r.status !== 'RESOLVED' && r.status !== 'CLOSED').length;
  const resolvedRequestsCount = requests.filter(r => r.status === 'RESOLVED' || r.status === 'CLOSED').length;
  const unreadNotifCount = notifications.filter(n => n.read === 0).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans">
      {/* Role Indicator Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 z-50"></div>

      {/* LEFT SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between p-5 sticky top-0 h-screen select-none">
        <div>
          {/* Logo */}
          <div className="flex items-center space-x-3 mb-8 cursor-pointer" onClick={() => setView('landing')}>
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
              H
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-lg">HostelOS</span>
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1 py-0.5 rounded ml-1">AI</span>
            </div>
          </div>

          {/* Navigation Links */}
          {view === 'student' ? (
            <nav className="space-y-1">
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
              <button 
                onClick={() => setActiveTab('chat')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${activeTab === 'chat' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>AI Help Desk</span>
                <span className="ml-auto w-2 h-2 rounded-full bg-indigo-600 animate-ping"></span>
              </button>
              <button 
                onClick={() => setActiveTab('complaints')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${activeTab === 'complaints' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}
              >
                <AlertOctagon className="w-4 h-4" />
                <span>Complaints</span>
              </button>
              <button 
                onClick={() => setActiveTab('maintenance')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${activeTab === 'maintenance' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}
              >
                <Wrench className="w-4 h-4" />
                <span>Maintenance</span>
              </button>
              <button 
                onClick={() => setActiveTab('room')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${activeTab === 'room' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}
              >
                <Home className="w-4 h-4" />
                <span>My Room</span>
              </button>
              <button 
                onClick={() => setActiveTab('facilities')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${activeTab === 'facilities' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}
              >
                <Building2 className="w-4 h-4" />
                <span>Facilities</span>
              </button>
              <button 
                onClick={() => setActiveTab('history')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${activeTab === 'history' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}
              >
                <History className="w-4 h-4" />
                <span>My Requests</span>
              </button>
            </nav>
          ) : (
            <div className="space-y-4">
              <div className="px-3 py-2 rounded-lg bg-orange-50 border border-orange-200/50 text-orange-800 text-xs font-bold uppercase tracking-wider">
                Staff Administration
              </div>
              <nav className="space-y-1">
                <button className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-semibold bg-indigo-50 text-indigo-700">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Operations</span>
                </button>
              </nav>
            </div>
          )}
        </div>

        {/* Profile / Bottom Details */}
        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center space-x-3 p-2 bg-slate-50 rounded-xl mb-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
              {view === 'student'
                ? (userName || student?.name || 'S').split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
                : 'ST'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate text-slate-800">
              {view === 'student' ? (userName || student?.name || 'Student') : 'Staff Admin'}
            </p>
              <p className="text-xs text-slate-500 truncate">
                {view === 'student' ? (student?.email || `${(userName || 'student').toLowerCase().replace(' ', '.')}@university.edu`) : 'Admin Portal'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button 
              onClick={() => view === 'student' ? setView('staff') : enterStudentView()}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-2.5 rounded-lg transition-colors duration-150"
            >
              Switch to {view === 'student' ? 'Staff' : 'Student'}
            </button>
            <button 
              onClick={() => setView('landing')}
              title="Sign Out" 
              className="p-2.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors text-slate-500"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 min-w-0 flex flex-col bg-slate-50 relative">
        {/* TOP BAR */}
        <header className="h-16 bg-white border-b border-slate-200/80 flex items-center justify-between px-8 sticky top-0 z-40">
          <div>
            <span className="text-sm font-semibold text-slate-500">HostelOS Nova Residency</span>
          </div>

          {/* Top Actions */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative w-64">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search requests, rooms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50"
              />
            </div>

            {/* Notification Center Trigger */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 relative transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-white"></span>
                )}
              </button>

              {/* Notification Center Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200/80 overflow-hidden z-50">
                  <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <span className="font-semibold text-sm">Notifications</span>
                    <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-medium">{unreadNotifCount} unread</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">No notifications</div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className={`p-4 text-xs transition-colors ${n.read === 0 ? 'bg-indigo-50/30' : ''}`}>
                          <p className="text-slate-700 font-medium">{n.message}</p>
                          <span className="text-[10px] text-slate-400 block mt-1">{new Date(n.created_at).toLocaleTimeString()}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* CONTENT ZONE */}
        <div className="flex-1 p-8 overflow-y-auto">
          {/* STUDENT DASHBOARD TAB */}
          {view === 'student' && activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Greetings */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Good afternoon, {userName || 'there'}.</h2>
              <p className="text-slate-500 text-sm mt-1">How can HostelOS help you today?</p>
              </div>

              {/* STATS ROW */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Requests</p>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{activeRequestsCount}</h3>
                  </div>
                  <span className="text-indigo-600 bg-indigo-50 p-3 rounded-xl font-semibold">⚡</span>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Resolved</p>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{resolvedRequestsCount}</h3>
                  </div>
                  <span className="text-emerald-600 bg-emerald-50 p-3 rounded-xl font-semibold">✓</span>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">My Room</p>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{student?.room_number || 'B-204'}</h3>
                  </div>
                  <span className="text-blue-600 bg-blue-50 p-3 rounded-xl font-semibold">🏠</span>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Response</p>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">&lt; 24h</h3>
                  </div>
                  <span className="text-purple-600 bg-purple-50 p-3 rounded-xl font-semibold">⏱</span>
                </div>
              </div>

              {/* SEARCH / CHAT HERO BAR */}
              <div className="bg-gradient-to-r from-indigo-900 to-indigo-950 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl shadow-indigo-900/10">
                <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-400 to-slate-900 pointer-events-none"></div>
                <div className="relative z-10 max-w-2xl">
                  <span className="text-xs font-bold bg-indigo-500/30 text-indigo-300 px-3 py-1 rounded-full border border-indigo-500/20 uppercase tracking-wider">AI Operations Active</span>
                  <h3 className="text-2xl font-bold mt-4">Ask anything about your hostel...</h3>
                  <p className="text-slate-300 text-sm mt-1 mb-6">"Report a leaking tap", "When does the mess close?", or "Show my room details".</p>
                  
                  <div className="flex bg-white rounded-xl shadow-md p-1.5 items-center">
                    <Search className="w-5 h-5 text-slate-400 ml-3 mr-2" />
                    <input 
                      type="text" 
                      placeholder="Type a query and press AI Help Desk..." 
                      className="flex-1 bg-transparent border-none outline-none text-slate-800 text-sm px-1 py-2"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          setActiveTab('chat');
                          handleChatSubmit(e);
                        }
                      }}
                    />
                    <button 
                      onClick={(e) => {
                        setActiveTab('chat');
                        handleChatSubmit(e);
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors flex items-center space-x-1"
                    >
                      <span>Ask AI</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* QUICK ACTION CARDS */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Quick Actions</h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
                  <button 
                    onClick={() => setActiveTab('complaints')}
                    className="bg-white p-5 rounded-xl border border-slate-200 hover:border-indigo-500/50 hover:shadow-md transition-all text-left group"
                  >
                    <span className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-lg mb-4">🚨</span>
                    <h5 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">Report an Issue</h5>
                    <p className="text-slate-500 text-xs mt-1">Noise, Wi-Fi errors or cleanliness</p>
                  </button>

                  <button 
                    onClick={() => setActiveTab('maintenance')}
                    className="bg-white p-5 rounded-xl border border-slate-200 hover:border-indigo-500/50 hover:shadow-md transition-all text-left group"
                  >
                    <span className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg mb-4">🔧</span>
                    <h5 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">Request Maintenance</h5>
                    <p className="text-slate-500 text-xs mt-1">Plumbing, lighting, or furniture repairs</p>
                  </button>

                  <button 
                    onClick={() => setActiveTab('room')}
                    className="bg-white p-5 rounded-xl border border-slate-200 hover:border-indigo-500/50 hover:shadow-md transition-all text-left group"
                  >
                    <span className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg mb-4">🏠</span>
                    <h5 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">Check My Room</h5>
                    <p className="text-slate-500 text-xs mt-1">View floor mates, check roommate detail</p>
                  </button>

                  <button 
                    onClick={() => setActiveTab('facilities')}
                    className="bg-white p-5 rounded-xl border border-slate-200 hover:border-indigo-500/50 hover:shadow-md transition-all text-left group"
                  >
                    <span className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg mb-4">🏢</span>
                    <h5 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">Explore Facilities</h5>
                    <p className="text-slate-500 text-xs mt-1">Gym, Mess schedule & Laundry info</p>
                  </button>
                </div>
              </div>

              {/* RECENT REQUESTS LIST */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="font-bold text-slate-800">Recent Requests</h4>
                  <button 
                    onClick={() => setActiveTab('history')}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
                  >
                    View All My Requests
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {requests.slice(0, 3).map((r) => (
                    <div key={r.id} className="py-4 flex items-center justify-between hover:bg-slate-50/55 transition-all px-2 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          r.priority === 'High' || r.priority === 'URGENT' ? 'bg-red-500' :
                          r.priority === 'Medium' ? 'bg-amber-500' : 'bg-blue-500'
                        }`}></span>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{r.description || r.reason}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono font-bold">{r.id}</span>
                            <span className="text-[10px] text-slate-400">{r.type || 'Request'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          r.status === 'OPEN' ? 'bg-blue-50 text-blue-700' :
                          r.status === 'IN_PROGRESS' ? 'bg-amber-50 text-amber-700' :
                          'bg-emerald-50 text-emerald-700'
                        }`}>{r.status}</span>
                      </div>
                    </div>
                  ))}
                  {requests.length === 0 && (
                    <p className="text-center py-6 text-sm text-slate-400">No requests filed yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* AI HELP DESK CHAT TAB */}
          {view === 'student' && activeTab === 'chat' && (
            <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
              {/* Header */}
              <div className="bg-indigo-900 text-white p-5 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-xl">
                    🤖
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">HostelOS Intelligent Agent</h3>
                    <p className="text-xs text-indigo-300">Nova Residency Policy & Help Desk Desk</p>
                  </div>
                </div>
                <div className="bg-indigo-950 px-3 py-1.5 rounded-lg border border-indigo-800 text-[10px] font-bold text-indigo-300">
                  ⚡ Groq Model Active / Demo Fallback
                </div>
              </div>

              {/* Chat Log */}
              <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-50/50">
                {messages.map((m, idx) => (
                  <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xl flex items-start space-x-3 ${m.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shadow ${
                        m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
                      }`}>
                        {m.role === 'user' ? 'ME' : 'AI'}
                      </div>
                      
                      <div className={`p-4 rounded-2xl text-sm ${
                        m.role === 'user' 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-white border border-slate-200 text-slate-800 shadow-sm'
                      }`}>
                        <p className="whitespace-pre-line leading-relaxed">{m.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold">
                        AI
                      </div>
                      <div className="bg-white border border-slate-200 text-slate-500 text-xs px-4 py-3 rounded-2xl shadow-sm flex items-center space-x-1.5">
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Suggestions Panel */}
              <div className="px-6 py-3 border-t border-slate-100 bg-white flex flex-wrap gap-2">
                <button 
                  onClick={() => handleChatSubmit(null as any, 'Show my room details')}
                  className="text-xs bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 px-3 py-1.5 rounded-lg border border-slate-200 transition-all"
                >
                  Room details
                </button>
                <button 
                  onClick={() => handleChatSubmit(null as any, 'When does the mess open?')}
                  className="text-xs bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 px-3 py-1.5 rounded-lg border border-slate-200 transition-all"
                >
                  Mess schedule
                </button>
                <button 
                  onClick={() => handleChatSubmit(null as any, 'My bathroom tap is leaking')}
                  className="text-xs bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 px-3 py-1.5 rounded-lg border border-slate-200 transition-all"
                >
                  Report leak
                </button>
                <button 
                  onClick={() => handleChatSubmit(null as any, 'Where is the gym?')}
                  className="text-xs bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 px-3 py-1.5 rounded-lg border border-slate-200 transition-all"
                >
                  Gym details
                </button>
              </div>

              {/* Input */}
              <form onSubmit={handleChatSubmit} className="p-4 border-t border-slate-100 bg-white flex space-x-3">
                <input 
                  type="text" 
                  placeholder="Ask anything about policies or file complaints..." 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
                <button 
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-3 rounded-xl text-sm flex items-center space-x-1 transition-colors"
                >
                  <span>Send</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* COMPLAINTS TAB */}
          {view === 'student' && activeTab === 'complaints' && (
            <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-md p-8">
              <h3 className="text-xl font-bold text-slate-800 mb-2">Submit a Complaint</h3>
              <p className="text-xs text-slate-500 mb-6">File issues regarding noise, internet connectivity, or hostal staff.</p>

              {formSuccess && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs font-semibold mb-6">{formSuccess}</div>}
              {formError && <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-lg text-xs font-semibold mb-6">{formError}</div>}

              <form onSubmit={handleComplaintSubmit} className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Category</label>
                  <select 
                    value={complaintForm.category}
                    onChange={(e) => setComplaintForm(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none bg-slate-50"
                  >
                    <option>Cleanliness</option>
                    <option>Noise</option>
                    <option>Security</option>
                    <option>Food</option>
                    <option>Wi-Fi</option>
                    <option>Room</option>
                    <option>Staff</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Description</label>
                  <textarea 
                    placeholder="Give context or detailed description of the complaint"
                    rows={4}
                    value={complaintForm.description}
                    onChange={(e) => setComplaintForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-1 focus:ring-indigo-500 outline-none bg-slate-50"
                    required
                  ></textarea>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Location</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Block B, 2nd floor corridor or Room B-204"
                    value={complaintForm.location}
                    onChange={(e) => setComplaintForm(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-1 focus:ring-indigo-500 outline-none bg-slate-50"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Priority</label>
                  <select 
                    value={complaintForm.priority}
                    onChange={(e) => setComplaintForm(prev => ({ ...prev, priority: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none bg-slate-50"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>URGENT</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-indigo-600/10 text-sm"
                >
                  File Complaint
                </button>
              </form>
            </div>
          )}

          {/* MAINTENANCE TAB */}
          {view === 'student' && activeTab === 'maintenance' && (
            <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-md p-8">
              <h3 className="text-xl font-bold text-slate-800 mb-2">Request Maintenance Repair</h3>
              <p className="text-xs text-slate-500 mb-6">File tickets for repairs, lighting, plumbing or electricity problems.</p>

              {formSuccess && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs font-semibold mb-6">{formSuccess}</div>}
              {formError && <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-lg text-xs font-semibold mb-6">{formError}</div>}

              <form onSubmit={handleMaintenanceSubmit} className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Category</label>
                  <select 
                    value={maintenanceForm.category}
                    onChange={(e) => setMaintenanceForm(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none bg-slate-50"
                  >
                    <option>Plumbing</option>
                    <option>Electrical</option>
                    <option>Furniture</option>
                    <option>AC</option>
                    <option>Wi-Fi</option>
                    <option>Cleaning</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Issue Description</label>
                  <textarea 
                    placeholder="Provide details about the issue (e.g. leaking sink under vanity, ceiling fan rattle)"
                    rows={4}
                    value={maintenanceForm.description}
                    onChange={(e) => setMaintenanceForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-1 focus:ring-indigo-500 outline-none bg-slate-50"
                    required
                  ></textarea>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Priority</label>
                  <select 
                    value={maintenanceForm.priority}
                    onChange={(e) => setMaintenanceForm(prev => ({ ...prev, priority: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none bg-slate-50"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>URGENT</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-indigo-600/10 text-sm"
                >
                  Submit Repair Ticket
                </button>
              </form>
            </div>
          )}

          {/* ROOM TAB */}
          {view === 'student' && activeTab === 'room' && (
            <div className="max-w-4xl mx-auto space-y-8">
              {/* Room Cards Info */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="font-bold text-lg text-slate-800 mb-6">Room Allocation Details</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Room Code</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{student?.room_number || 'B-204'}</p>
                  </div>
                  <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Room Type</span>
                    <p className="text-sm font-bold text-slate-700 mt-1.5">{student?.room_type || 'Double Occupancy'}</p>
                    <span className="text-xs text-slate-500">{student?.floor || '2nd Floor'}</span>
                  </div>
                  <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Check-in date</span>
                    <p className="text-sm font-bold text-slate-700 mt-2">{student?.check_in_date || '2026-08-01'}</p>
                  </div>
                </div>

                <div className="border-t border-slate-100 mt-6 pt-6">
                  <h4 className="font-semibold text-slate-700 mb-3 text-sm">Roommates</h4>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded bg-indigo-50 border border-indigo-100 flex items-center justify-center text-xs text-indigo-700 font-bold">
                      RM
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {roommates.map(rm => rm.name).join(', ') || 'Rahul Mehta'}
                      </p>
                      <span className="text-xs text-slate-400 block">Co-occupant</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Room Change Request Form */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="font-bold text-lg text-slate-800 mb-2">Request Room Change</h3>
                <p className="text-xs text-slate-500 mb-6">Preference changes are evaluated based on availability and academic needs.</p>

                {formSuccess && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs font-semibold mb-6">{formSuccess}</div>}
                {formError && <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-lg text-xs font-semibold mb-6">{formError}</div>}

                <form onSubmit={handleRoomChangeSubmit} className="space-y-4 max-w-xl">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Requested Room Type</label>
                    <select 
                      value={roomChangeForm.requestedType}
                      onChange={(e) => setRoomChangeForm(prev => ({ ...prev, requestedType: e.target.value }))}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none bg-slate-50"
                    >
                      <option>Single Occupancy</option>
                      <option>Double Occupancy</option>
                      <option>Triple Occupancy</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Reason for room change</label>
                    <textarea 
                      placeholder="Explain details..."
                      rows={3}
                      value={roomChangeForm.reason}
                      onChange={(e) => setRoomChangeForm(prev => ({ ...prev, reason: e.target.value }))}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none bg-slate-50"
                      required
                    ></textarea>
                  </div>

                  <button 
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-2.5 rounded-xl transition-colors shadow shadow-indigo-600/10 text-xs"
                  >
                    Submit Transfer Request
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* FACILITIES TAB */}
          {view === 'student' && activeTab === 'facilities' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Hostel Facilities</h3>
                <p className="text-slate-500 text-sm mt-1">Discover amenities and opening timings across the campus.</p>
              </div>

              {/* Mess Schedule Highlight */}
              <div className="bg-amber-50 border border-amber-200/60 p-5 rounded-2xl">
                <h4 className="font-bold text-amber-800 text-sm flex items-center space-x-2">
                  <span>🍽</span>
                  <span>Daily Dining Hall / Mess Schedule</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                  <div className="bg-white/80 p-3 rounded-xl border border-amber-200/20 text-xs">
                    <span className="font-semibold text-slate-500">Breakfast</span>
                    <p className="text-slate-800 font-bold mt-0.5">7:30 AM – 9:30 AM</p>
                  </div>
                  <div className="bg-white/80 p-3 rounded-xl border border-amber-200/20 text-xs">
                    <span className="font-semibold text-slate-500">Lunch</span>
                    <p className="text-slate-800 font-bold mt-0.5">12:30 PM – 2:30 PM</p>
                  </div>
                  <div className="bg-white/80 p-3 rounded-xl border border-amber-200/20 text-xs">
                    <span className="font-semibold text-slate-500">Dinner</span>
                    <p className="text-slate-800 font-bold mt-0.5">7:30 PM – 9:30 PM</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {facilities.map((fac) => (
                  <div key={fac.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-lg text-indigo-600">
                        🏢
                      </div>
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        {fac.status}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-800">{fac.name}</h4>
                    <p className="text-slate-500 text-xs mt-2 leading-relaxed">{fac.description}</p>

                    <div className="border-t border-slate-100 mt-4 pt-4 space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Hours</span>
                        <span className="font-semibold text-slate-700">{fac.opening_hours}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Location</span>
                        <span className="font-semibold text-slate-700">{fac.location}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MY REQUESTS HISTORY TAB */}
          {view === 'student' && activeTab === 'history' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Request Archives</h3>
                <p className="text-slate-500 text-sm mt-1">Review active and previous request statuses.</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="px-6 py-4">Request ID</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4">Description</th>
                        <th className="px-6 py-4">Priority</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Created Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                      {requests.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-mono font-bold text-slate-500 text-xs">{r.id}</td>
                          <td className="px-6 py-4 font-medium text-slate-800">{r.type}</td>
                          <td className="px-6 py-4 max-w-xs truncate">{r.description || r.reason}</td>
                          <td className="px-6 py-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              r.priority === 'High' || r.priority === 'URGENT' ? 'bg-red-50 text-red-700' :
                              r.priority === 'Medium' ? 'bg-amber-50 text-amber-700' :
                              'bg-blue-50 text-blue-700'
                            }`}>{r.priority}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              r.status === 'OPEN' ? 'bg-blue-50 text-blue-700' :
                              r.status === 'IN_PROGRESS' ? 'bg-amber-50 text-amber-700' :
                              'bg-emerald-50 text-emerald-700'
                            }`}>{r.status}</span>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-400">{new Date(r.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                      {requests.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-slate-400">No requests filed.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* STAFF / ADMIN VIEW */}
          {view === 'staff' && (
            <div className="space-y-8">
              {/* Analytics row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Total Requests</span>
                  <p className="text-3xl font-black text-slate-800 mt-2">
                    {adminRequests.complaints.length + adminRequests.maintenance.length + adminRequests.roomChanges.length}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Open Complaints</span>
                  <p className="text-3xl font-black text-slate-800 mt-2">
                    {adminRequests.complaints.filter((c: any) => c.status === 'OPEN').length}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Active Repairs</span>
                  <p className="text-3xl font-black text-slate-800 mt-2">
                    {adminRequests.maintenance.filter((m: any) => m.status === 'OPEN' || m.status === 'IN_PROGRESS').length}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Room Transfers</span>
                  <p className="text-3xl font-black text-slate-800 mt-2">
                    {adminRequests.roomChanges.filter((rc: any) => rc.status === 'OPEN').length}
                  </p>
                </div>
              </div>

              {/* Main Ticket Queue */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Queue list */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-lg text-slate-800">Support Operations Queue</h3>
                    <input 
                      type="text" 
                      placeholder="Filter requests..."
                      className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none bg-slate-50"
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                    />
                  </div>

                  {/* Combined queue */}
                  <div className="divide-y divide-slate-100">
                    {[
                      ...adminRequests.complaints.map((c: any) => ({ ...c, type: 'Complaint' })),
                      ...adminRequests.maintenance.map((m: any) => ({ ...m, type: 'Maintenance' })),
                      ...adminRequests.roomChanges.map((rc: any) => ({ ...rc, type: 'Room Change', description: rc.reason }))
                    ].filter((item) => {
                      if (!adminSearch) return true;
                      return item.id.toLowerCase().includes(adminSearch.toLowerCase()) || 
                             (item.description || '').toLowerCase().includes(adminSearch.toLowerCase()) || 
                             item.type.toLowerCase().includes(adminSearch.toLowerCase());
                    }).map((req) => (
                      <div 
                        key={req.id} 
                        onClick={() => {
                          setSelectedAdminRequest(req);
                          setAdminActionState({
                            status: req.status,
                            priority: req.priority,
                            assignedStaff: req.assigned_staff || '',
                            note: ''
                          });
                        }}
                        className={`p-4 hover:bg-indigo-50/20 cursor-pointer rounded-xl transition-all flex justify-between items-start ${selectedAdminRequest?.id === req.id ? 'bg-indigo-50/40 border-l-4 border-indigo-600' : ''}`}
                      >
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-bold text-xs text-slate-500">{req.id}</span>
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold">{req.type}</span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                              req.priority === 'High' || req.priority === 'URGENT' ? 'bg-red-50 text-red-700' :
                              req.priority === 'Medium' ? 'bg-amber-50 text-amber-700' :
                              'bg-blue-50 text-blue-700'
                            }`}>{req.priority}</span>
                          </div>
                          <p className="text-sm font-semibold text-slate-700 mt-2">{req.description || req.reason}</p>
                          <span className="text-xs text-slate-400 mt-1 block">Student: {req.student_name}</span>
                        </div>

                        <div>
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                            req.status === 'OPEN' ? 'bg-blue-50 text-blue-700' :
                            req.status === 'IN_PROGRESS' ? 'bg-amber-50 text-amber-700' :
                            'bg-emerald-50 text-emerald-700'
                          }`}>{req.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ticket Details Panel */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 h-fit">
                  {selectedAdminRequest ? (
                    <div>
                      <h4 className="font-bold text-lg text-slate-800">Resolve Ticket</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Review and apply status changes.</p>

                      <div className="border-t border-slate-100 mt-5 pt-5 space-y-4">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 block uppercase">Ticket Id</span>
                          <span className="font-mono font-bold text-sm text-slate-800">{selectedAdminRequest.id}</span>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-400 block uppercase">Description</span>
                          <p className="text-xs text-slate-700 leading-relaxed mt-1">{selectedAdminRequest.description || selectedAdminRequest.reason}</p>
                        </div>

                        {/* Edit fields form */}
                        <form onSubmit={handleAdminUpdate} className="space-y-4 border-t border-slate-100 pt-4">
                          <div>
                            <label className="text-[10px] font-bold text-slate-400 block uppercase mb-1">Status</label>
                            <select 
                              value={adminActionState.status}
                              onChange={(e) => setAdminActionState(prev => ({ ...prev, status: e.target.value }))}
                              className="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none bg-slate-50"
                            >
                              <option>OPEN</option>
                              <option>IN_PROGRESS</option>
                              <option>RESOLVED</option>
                              <option>CLOSED</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-slate-400 block uppercase mb-1">Priority</label>
                            <select 
                              value={adminActionState.priority}
                              onChange={(e) => setAdminActionState(prev => ({ ...prev, priority: e.target.value }))}
                              className="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none bg-slate-50"
                            >
                              <option>Low</option>
                              <option>Medium</option>
                              <option>High</option>
                              <option>URGENT</option>
                            </select>
                          </div>

                          {selectedAdminRequest.type === 'Maintenance' && (
                            <div>
                              <label className="text-[10px] font-bold text-slate-400 block uppercase mb-1">Assigned Staff</label>
                              <input 
                                type="text"
                                placeholder="e.g. Mike Smith (Electrician)"
                                value={adminActionState.assignedStaff}
                                onChange={(e) => setAdminActionState(prev => ({ ...prev, assignedStaff: e.target.value }))}
                                className="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none bg-slate-50"
                              />
                            </div>
                          )}

                          <div>
                            <label className="text-[10px] font-bold text-slate-400 block uppercase mb-1">Staff Note</label>
                            <textarea 
                              placeholder="Add log or remarks details..."
                              rows={3}
                              value={adminActionState.note}
                              onChange={(e) => setAdminActionState(prev => ({ ...prev, note: e.target.value }))}
                              className="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none bg-slate-50"
                            ></textarea>
                          </div>

                          <button 
                            type="submit"
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-lg text-xs transition-colors"
                          >
                            Save Updates
                          </button>
                        </form>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-400 text-xs">
                      Select a ticket from the operations queue to view and resolve.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
