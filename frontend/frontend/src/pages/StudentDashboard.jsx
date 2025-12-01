import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// --- TEMPORARY MOCK DATA (Only for Notifications/TechTrends) ---
const mockData = {
    techTrends: [
        { id: 1, title: "The Rise of Generative AI", description: "LLMs are transforming industries..." },
        { id: 2, title: "Quantum Computing Milestones", description: "Breakthroughs are paving the way..." },
        { id: 3, title: "Hyper-Automation in Business", description: "Companies are increasingly adopting..." },
    ],
    notifications: [
        { id: 1, type: 'job', message: 'New Job Opening: Infosys on Oct 5th', read: false },
        { id: 2, type: 'result', message: 'You cleared the Aptitude Test for TCS', read: false },
        { id: 3, type: 'result', message: 'Not shortlisted for Wipro', read: true },
    ],
};

// --- SVG Icons ---
const icons = {
    dashboard: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect></svg>,
    profile: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>,
    jobs: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M12 6h.01"></path><path d="M12 10h.01"></path><path d="M12 14h.01"></path><path d="M16 10h.01"></path><path d="M8 10h.01"></path><path d="M8 14h.01"></path><path d="M16 14h.01"></path></svg>,
    applications: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path><path d="m10 12-2 2 2 2"></path><path d="m14 16 2-2-2-2"></path></svg>,
    announcements: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M3 11.612a4.5 4.5 0 0 1 0-7.224L5 2l10 4.588v7.824L5 19l-2-2.388Z"></path><path d="M15 8a4.5 4.5 0 0 1 0 9"></path><path d="M18 6a9 9 0 0 1 0 13"></path></svg>,
    logout: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>,
    bell: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>,
    menu: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>,
    save: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>,
    reset: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>,
    upload: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>,
    add: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>,
    trash: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
};

// --- Child Components ---

// Header
const Header = ({ studentName, notifications = [], unreadCount = 0, toggleSidebar, onLogout }) => {
    const [panelOpen, setPanelOpen] = useState(false);
    const notificationRef = useRef(null);
    const handleTogglePanel = () => setPanelOpen(!panelOpen);

    useEffect(() => {
        const handleClickOutside = (event) => { if (notificationRef.current && !notificationRef.current.contains(event.target)) setPanelOpen(false); };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [notificationRef]);

    const initials = studentName?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'S';

    return (<header className="sticky top-0 z-20"> <div className="flex items-center justify-between p-4 h-16 glass-navbar"> <button onClick={toggleSidebar} className="md:hidden text-slate-600 hover:text-blue-600">{icons.menu}</button> <div className="hidden md:block"><h1 className="text-xl font-semibold text-slate-700">Welcome back, {studentName}!</h1></div> <div className="flex items-center space-x-5"> <div className="relative" ref={notificationRef}> <button onClick={handleTogglePanel} className="text-slate-500 hover:text-blue-600 relative"> {icons.bell} {unreadCount > 0 && <span className="absolute top-0 right-0 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>} </button> {panelOpen && (<div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl overflow-hidden z-10 border border-slate-200"> <div className="py-2 px-4 border-b font-semibold text-slate-700">Notifications</div> <div className="divide-y max-h-80 overflow-y-auto"> {notifications.length > 0 ? notifications.map(notif => (<div key={notif.id} className={`flex items-start gap-3 p-3 hover:bg-slate-50 ${notif.read ? 'opacity-60' : ''}`}> <div className={`p-1.5 rounded-full mt-1 ${notif.type === 'job' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}> {notif.type === 'job' ? React.cloneElement(icons.jobs, { className: "w-4 h-4" }) : React.cloneElement(icons.applications, { className: "w-4 h-4" })} </div> <p className="text-sm text-slate-600 flex-1">{notif.message}</p> </div>)) : <div className="p-4 text-sm text-slate-500 text-center">No new notifications</div>} </div> </div>)} </div> <div className="flex items-center space-x-3"> <div className="w-10 h-10 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center font-bold text-lg border-2 border-white shadow-sm">{initials}</div> <div className="hidden md:block"> <div className="font-semibold text-slate-900">{studentName}</div> <div className="text-sm text-slate-500">Student</div> </div> </div> <button onClick={onLogout} className="text-slate-500 hover:text-red-600 transition-colors">{icons.logout}</button> </div> </div> </header>);
};

// Sidebar
const Sidebar = ({ currentView, setView, isSidebarOpen }) => (
    <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-800 text-white flex flex-col transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} shadow-lg`}> <div className="flex items-center justify-center p-6 border-b border-slate-700"> <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-blue-400"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg> <span className="ml-3 text-2xl font-bold">CampusCore</span> </div> <nav className="flex-1 p-4 space-y-2"> {['dashboard', 'profile', 'jobs', 'applications', 'announcements'].map(view => (<a key={view} href="#" onClick={(e) => { e.preventDefault(); setView(view); }} className={`sidebar-link flex items-center px-4 py-2.5 rounded-lg transition-colors duration-200 hover:bg-blue-700 hover:text-white ${currentView === view ? 'active bg-blue-600 text-white shadow-md' : 'text-slate-300'}`}> {React.cloneElement(icons[view], { className: "w-5 h-5 flex-shrink-0" })} <span className="ml-4 font-medium">{view === 'jobs' ? 'Job Openings' : view === 'applications' ? 'My Applications' : view.charAt(0).toUpperCase() + view.slice(1)}</span> </a>))} </nav> </aside>
);

// DashboardView
const DashboardView = ({ applications = [], jobs = [], profile }) => {
    const appliedCount = applications.length;
    const openJobsCount = jobs.filter(j => !j.applied).length;
    const interviewsCount = applications.filter(a => a.status === 'Interview Scheduled' || a.status === 'Interview').length;
    const selectedCount = applications.filter(a => a.status === 'Selected').length;
    const successRate = appliedCount > 0 ? ((selectedCount / appliedCount) * 100).toFixed(0) : 0;

    // Use company name from the 'companies' object nested in 'job_postings'
    const getCompanyName = (app) => app.job_postings?.companies?.name || 'Unknown Company';
    const getJobTitle = (app) => app.job_postings?.title || 'Unknown Role';
    const getCompanyInitials = (name) => name?.substring(0, 3).toUpperCase() || '??';

    return (<div id="dashboard-view" className="view"> <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"> <div className="bg-white p-6 rounded-xl shadow border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow"> <div> <div className="text-slate-500 text-sm font-medium">Applied Jobs</div> <div className="text-3xl font-bold text-slate-800">{appliedCount}</div> </div> <div className="bg-blue-100 text-blue-600 p-3 rounded-full">{icons.applications}</div> </div> <div className="bg-white p-6 rounded-xl shadow border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow"> <div> <div className="text-slate-500 text-sm font-medium">Active Openings</div> <div className="text-3xl font-bold text-slate-800">{openJobsCount}</div> </div> <div className="bg-green-100 text-green-600 p-3 rounded-full">{icons.jobs}</div> </div> <div className="bg-white p-6 rounded-xl shadow border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow"> <div> <div className="text-slate-500 text-sm font-medium">Interview Scheduled</div> <div className="text-3xl font-bold text-slate-800">{interviewsCount}</div> </div> <div className="bg-yellow-100 text-yellow-600 p-3 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg></div> </div> <div className="bg-white p-6 rounded-xl shadow border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow"> <div> <div className="text-slate-500 text-sm font-medium">Success Rate</div> <div className="text-3xl font-bold text-slate-800">{successRate}%</div> </div> <div className="bg-indigo-100 text-indigo-600 p-3 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg></div> </div> </div> <div className="grid grid-cols-1 lg:grid-cols-2 gap-8"> <div className="bg-white p-6 rounded-xl shadow border border-slate-200"> <h2 className="text-lg font-semibold mb-4 text-slate-900">Recent Applications</h2> <div className="space-y-3"> {applications.length > 0 ? applications.slice(0, 3).map(app => { const companyName = getCompanyName(app); return ( <div key={app.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border-b last:border-b-0"> <div className="flex items-center gap-3 overflow-hidden"> <div className="w-10 h-10 rounded-lg bg-slate-100 border text-slate-600 flex items-center justify-center font-bold flex-shrink-0">{getCompanyInitials(companyName)}</div> <div className="flex-grow overflow-hidden"> <p className="font-semibold text-slate-800 text-sm truncate">{companyName}</p> <p className="text-xs text-slate-600 truncate">{getJobTitle(app)}</p> </div> </div> <span className={`text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${app.status === 'Interview Scheduled' || app.status === 'Interview' ? 'bg-yellow-100 text-yellow-700' : app.status === 'Selected' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{app.status}</span> </div> ); }) : <p className="text-slate-500 text-sm text-center py-4">No recent applications.</p>} </div> </div> <div className="bg-white p-6 rounded-xl shadow border border-slate-200"> <h2 className="text-lg font-semibold mb-4 text-slate-900">Upcoming Job Drives</h2> <div className="space-y-3"> {jobs.filter(j => !j.applied).length > 0 ? jobs.filter(j => !j.applied).slice(0, 3).map(job => (<div key={job.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border-b last:border-b-0"> <div className="flex items-center gap-3 overflow-hidden"> <div className="w-10 h-10 rounded-lg bg-slate-100 border text-slate-600 flex items-center justify-center font-bold flex-shrink-0">{getCompanyInitials(job.companies?.name)}</div> <div className="flex-grow overflow-hidden"> <p className="font-semibold text-slate-800 text-sm truncate">{job.companies?.name || 'Unknown'}</p> <p className="text-xs text-slate-600 truncate">{job.title}</p> </div> </div> <button onClick={() => {/* TODO: Navigate to job details or modal */}} className="bg-blue-100 text-blue-700 px-3 py-1 text-xs font-semibold rounded-md hover:bg-blue-200 whitespace-nowrap">View</button> </div>)) : <p className="text-slate-500 text-sm text-center py-4">No new upcoming drives found.</p>} </div> </div> </div> </div>);
};

// AnnouncementsView
const AnnouncementsView = ({ announcements = [] }) => (
    <div id="announcements-view" className="view"> <h1 className="text-2xl font-bold mb-1 text-slate-900">News & Announcements</h1> <p className="text-slate-500 mb-6">Stay updated with the latest placement news and tech trends.</p> <div className="grid grid-cols-1 lg:grid-cols-2 gap-8"> <div className="bg-white p-6 rounded-xl shadow border border-slate-200"> <h2 className="text-lg font-semibold mb-4 text-slate-900">Placement Announcements</h2> <div className="space-y-4 max-h-96 overflow-y-auto pr-2"> {announcements.length > 0 ? announcements.map(item => (<div key={item.id} className="flex items-start gap-4 p-4 rounded-lg bg-blue-50 border border-blue-200"> <div className="text-2xl pt-1 flex-shrink-0 text-blue-600">{item.icon || '📢'}</div> <div className="flex-grow"> <p className="font-semibold text-slate-800">{item.title}</p> <p className="text-sm text-slate-600 mt-1">{item.description}</p> <p className="text-xs text-slate-500 mt-2">{new Date(item.announcement_date || item.created_at).toLocaleDateString()}</p> </div> </div>)) : <p className="text-slate-500 text-center py-4">No announcements available.</p>} </div> </div> {/* Tech Trends (Still Mock) */} <div className="bg-white p-6 rounded-xl shadow border border-slate-200"> <h2 className="text-lg font-semibold mb-4 text-slate-900">Latest Tech Trends 2025</h2> <div className="space-y-4"> {(mockData.techTrends || []).map(trend => (<div key={trend.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50"> <p className="font-semibold text-indigo-600">{trend.title}</p> <p className="text-sm text-slate-600 mt-1">{trend.description}</p> </div>))} </div> </div> </div> </div>
);

// --- Reusable Profile Field Component ---
const ProfileField = ({ label, name, value, isEditing, children, className = '', required = false, type = 'text', component = 'input', options = [], onChange }) => (
    <div className={className}>
        <label className="block text-sm font-medium text-slate-700 mb-1">{label}{required && '*'}</label>
        {isEditing ? (
            React.createElement(component, {
                type: type,
                name: name,
                value: value || '',
                onChange: onChange,
                className: component === 'textarea' ? 'form-textarea' : (component === 'select' ? 'form-select' : 'form-input'),
                required: required,
                rows: component === 'textarea' ? 4 : undefined,
                placeholder: component === 'textarea' ? `Write about yourself...` : (type === 'number' ? '0.0' : undefined),
                step: type === 'number' ? '0.01' : undefined,
                max: name === 'cgpa' ? '10' : undefined,
                children: component === 'select' ? (
                    <>
                        <option value="" disabled>{`Select ${label.replace('*', '')}`}</option>
                        {options.map(opt => <option key={opt.value} value={opt.value} disabled={opt.disabled}>{opt.label}</option>)}
                    </>
                ) : undefined
            })
        ) : (
            <p className={`form-display ${!value ? 'text-slate-400 italic' : ''}`}>
                {value || (required ? 'N/A' : '-')}
            </p>
        )}
    </div>
);

// --- Qualifications Section (Fully Functional) ---
const QualificationsSection = ({ qualifications, isEditing, onUpdate, setError }) => {
    const [localQuals, setLocalQuals] = useState(qualifications || []);
    const [newQual, setNewQual] = useState({ level: '', board_university: '', score_type: 'Percentage', score: '', year_of_passing: '', school_college_name: '' });

    useEffect(() => { setLocalQuals(qualifications || []); }, [qualifications]);

    const handleQualChange = (index, field, value) => {
        setLocalQuals(prev => prev.map((q, i) => i === index ? { ...q, [field]: value } : q));
    };

    const handleNewQualChange = (field, value) => {
        setNewQual(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveQual = async (index) => {
        const qualToSave = localQuals[index];
        try {
            const res = await fetch(`http://localhost:5000/api/student/qualifications/${qualToSave.id}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(qualToSave)
            });
            if (!res.ok) { const err = await res.json(); throw new Error(err.message || 'Failed to save qualification'); }
            onUpdate(); // Refetch all data
        } catch (err) { setError(err.message); }
    };

    const handleDeleteQual = async (qualId) => {
        if (!window.confirm("Are you sure you want to delete this qualification?")) return;
        try {
            const res = await fetch(`http://localhost:5000/api/student/qualifications/${qualId}`, { method: 'DELETE', credentials: 'include' });
            if (!res.ok) { const err = await res.json(); throw new Error(err.message || 'Failed to delete qualification'); }
            onUpdate(); // Refetch all data
        } catch (err) { setError(err.message); }
    };

    const handleAddQual = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`http://localhost:5000/api/student/qualifications`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(newQual)
            });
            if (!res.ok) { const err = await res.json(); throw new Error(err.message || 'Failed to add qualification'); }
            setNewQual({ level: '', board_university: '', score_type: 'Percentage', score: '', year_of_passing: '', school_college_name: '' });
            onUpdate(); // Refetch all data
        } catch (err) { setError(err.message); }
    };

    if (!isEditing) {
        return (
            <div>
                {(localQuals.length > 0) ? (
                    <ul className="space-y-4">
                        {localQuals.map(q => (
                            <li key={q.id} className="pb-4 border-b last:border-b-0">
                                <p className="font-bold text-slate-800">{q.level}</p>
                                <p className="text-blue-600 font-semibold">{q.school_college_name}</p>
                                <p className="text-sm text-slate-500">{q.board_university} • {q.year_of_passing}</p>
                                <p className="text-slate-700 text-sm">{q.score_type}: {q.score}</p>
                            </li>
                        ))}
                    </ul>
                ) : <p className="text-slate-500 italic">No qualification data added yet.</p>}
            </div>
        );
    }

    return (
        <div>
            {localQuals.map((q, index) => (
                <div key={q.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-4 border rounded-lg relative group">
                    <input type="text" placeholder="Level (e.g., 10th)" value={q.level} onChange={(e) => handleQualChange(index, 'level', e.target.value)} className="form-input text-sm" />
                    <input type="text" placeholder="Board/University" value={q.board_university} onChange={(e) => handleQualChange(index, 'board_university', e.target.value)} className="form-input text-sm" />
                    <input type="number" step="0.01" placeholder="Percentage/CGPA" value={q.score} onChange={(e) => handleQualChange(index, 'score', e.target.value)} className="form-input text-sm" />
                    <input type="number" placeholder="Year of Passing" value={q.year_of_passing} onChange={(e) => handleQualChange(index, 'year_of_passing', e.target.value)} className="form-input text-sm md:col-span-1" />
                    <input type="text" placeholder="School/College Name" value={q.school_college_name} onChange={(e) => handleQualChange(index, 'school_college_name', e.target.value)} className="form-input text-sm md:col-span-2" />
                    <div className="md:col-span-3 flex justify-end gap-2">
                        <button onClick={() => handleDeleteQual(q.id)} className="text-sm text-red-600 hover:text-red-800 font-medium px-3 py-1 rounded hover:bg-red-50">Delete</button>
                        <button onClick={() => handleSaveQual(index)} className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded hover:bg-green-200 font-medium">Save</button>
                    </div>
                </div>
            ))}
            <form onSubmit={handleAddQual} className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-4 border-t">
                <h4 className="md:col-span-3 text-md font-semibold text-slate-700">Add New Qualification</h4>
                <input type="text" placeholder="Level (e.g., 12th)" value={newQual.level} onChange={(e) => handleNewQualChange('level', e.target.value)} className="form-input text-sm" required />
                <input type="text" placeholder="Board/University" value={newQual.board_university} onChange={(e) => handleNewQualChange('board_university', e.target.value)} className="form-input text-sm" />
                <input type="number" step="0.01" placeholder="Percentage/CGPA" value={newQual.score} onChange={(e) => handleNewQualChange('score', e.target.value)} className="form-input text-sm" required />
                <input type="number" placeholder="Year of Passing" value={newQual.year_of_passing} onChange={(e) => handleNewQualChange('year_of_passing', e.target.value)} className="form-input text-sm md:col-span-1" required />
                <input type="text" placeholder="School/College Name" value={newQual.school_college_name} onChange={(e) => handleNewQualChange('school_college_name', e.target.value)} className="form-input text-sm md:col-span-2" />
                <div className="md:col-span-3">
                    <button type="submit" className="text-sm bg-blue-100 text-blue-700 px-3 py-1.5 rounded hover:bg-blue-200 flex items-center font-medium">
                        {icons.add} Add Qualification
                    </button>
                </div>
            </form>
        </div>
    );
};

// --- Work Experience Section (Fully Functional) ---
const ExperienceSection = ({ experiences, isEditing, onUpdate, setError }) => {
    const [localExps, setLocalExps] = useState(experiences || []);
    const [newExp, setNewExp] = useState({ job_title: '', company_name: '', duration: '', location: '', description: '', start_date: '', end_date: '', is_internship: false });

    useEffect(() => { setLocalExps(experiences || []); }, [experiences]);

    const handleExpChange = (index, field, value) => {
        setLocalExps(prev => prev.map((e, i) => i === index ? { ...e, [field]: value } : e));
    };

    const handleNewExpChange = (field, value) => {
        setNewExp(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveExp = async (index) => {
        const expToSave = localExps[index];
        try {
            const res = await fetch(`http://localhost:5000/api/student/experience/${expToSave.id}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(expToSave)
            });
            if (!res.ok) { const err = await res.json(); throw new Error(err.message || 'Failed to save experience'); }
            onUpdate();
        } catch (err) { setError(err.message); }
    };

    const handleDeleteExp = async (expId) => {
        if (!window.confirm("Are you sure you want to delete this experience?")) return;
        try {
            const res = await fetch(`http://localhost:5000/api/student/experience/${expId}`, { method: 'DELETE', credentials: 'include' });
            if (!res.ok) { const err = await res.json(); throw new Error(err.message || 'Failed to delete experience'); }
            onUpdate();
        } catch (err) { setError(err.message); }
    };

    const handleAddExp = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`http://localhost:5000/api/student/experience`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(newExp)
            });
            if (!res.ok) { const err = await res.json(); throw new Error(err.message || 'Failed to add experience'); }
            setNewExp({ job_title: '', company_name: '', duration: '', location: '', description: '', start_date: '', end_date: '', is_internship: false });
            onUpdate();
        } catch (err) { setError(err.message); }
    };

    if (!isEditing) {
        return (
            <div>
                {(localExps.length > 0) ? (
                    <ul className="space-y-4">
                        {localExps.map(exp => (
                            <li key={exp.id} className="mb-4 pb-4 border-b last:border-b-0 border-slate-200">
                                <p className="font-bold text-slate-800">{exp.job_title} {exp.is_internship && <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full ml-2">Internship</span>}</p>
                                <p className="text-blue-600 font-semibold">{exp.company_name}</p>
                                <p className="text-sm text-slate-500 mb-1">{exp.duration} • {exp.location}</p>
                                <p className="text-slate-700 text-sm">{exp.description}</p>
                            </li>
                        ))}
                    </ul>
                ) : <p className="text-slate-500 italic">No work experience added yet.</p>}
            </div>
        );
    }

    return (
        <div>
            {localExps.map((exp, index) => (
                <div key={exp.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 p-4 border rounded-lg relative">
                    <input type="text" placeholder="Role / Job Title" value={exp.job_title} onChange={(e) => handleExpChange(index, 'job_title', e.target.value)} className="form-input text-sm" />
                    <input type="text" placeholder="Company Name" value={exp.company_name} onChange={(e) => handleExpChange(index, 'company_name', e.target.value)} className="form-input text-sm" />
                    <input type="text" placeholder="Duration (e.g., 3 months)" value={exp.duration} onChange={(e) => handleExpChange(index, 'duration', e.target.value)} className="form-input text-sm" />
                    <input type="text" placeholder="Location (e.g., Remote)" value={exp.location} onChange={(e) => handleExpChange(index, 'location', e.target.value)} className="form-input text-sm" />
                    <textarea placeholder="Description..." rows="3" value={exp.description} onChange={(e) => handleExpChange(index, 'description', e.target.value)} className="form-textarea text-sm md:col-span-2" />
                    <div className="md:col-span-2 flex justify-between items-center">
                        <label className="flex items-center text-sm text-slate-700"><input type="checkbox" checked={exp.is_internship} onChange={(e) => handleExpChange(index, 'is_internship', e.target.checked)} className="mr-2" />Is this an Internship?</label>
                        <div className="flex gap-2">
                            <button onClick={() => handleDeleteExp(exp.id)} className="text-sm text-red-600 hover:text-red-800 font-medium px-3 py-1 rounded hover:bg-red-50">Delete</button>
                            <button onClick={() => handleSaveExp(index)} className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded hover:bg-green-200 font-medium">Save</button>
                        </div>
                    </div>
                </div>
            ))}
            <form onSubmit={handleAddExp} className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-4 border-t">
                <h4 className="md:col-span-2 text-md font-semibold text-slate-700">Add New Experience</h4>
                <input type="text" placeholder="Role / Job Title" value={newExp.job_title} onChange={(e) => handleNewExpChange('job_title', e.target.value)} className="form-input text-sm" required />
                <input type="text" placeholder="Company Name" value={newExp.company_name} onChange={(e) => handleNewExpChange('company_name', e.target.value)} className="form-input text-sm" required />
                <input type="text" placeholder="Duration (e.g., 3 months)" value={newExp.duration} onChange={(e) => handleNewExpChange('duration', e.target.value)} className="form-input text-sm" />
                <input type="text" placeholder="Location (e.g., Remote)" value={newExp.location} onChange={(e) => handleNewExpChange('location', e.target.value)} className="form-input text-sm" />
                <textarea placeholder="Description..." rows="3" value={newExp.description} onChange={(e) => handleNewExpChange('description', e.target.value)} className="form-textarea text-sm md:col-span-2" />
                <div className="md:col-span-2 flex justify-between items-center">
                    <label className="flex items-center text-sm text-slate-700"><input type="checkbox" checked={newExp.is_internship} onChange={(e) => handleNewExpChange('is_internship', e.target.checked)} className="mr-2" />Is this an Internship?</label>
                    <button type="submit" className="text-sm bg-blue-100 text-blue-700 px-3 py-1.5 rounded hover:bg-blue-200 flex items-center font-medium">
                        {icons.add} Add Experience
                    </button>
                </div>
            </form>
        </div>
    );
};


// --- ProfileView (With Editing Functionality and REAL data) ---
const ProfileView = ({ profile: initialProfile, onProfileUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});
    const [links, setLinks] = useState({ portfolio_url: '', linkedin_url: '', github_url: '', other_url: '' });

    const [profilePhotoFile, setProfilePhotoFile] = useState(null);
    const [resumeFile, setResumeFile] = useState(null);
    const [loadingSave, setLoadingSave] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [saveSuccess, setSaveSuccess] = useState('');
    const photoInputRef = useRef(null);
    const resumeInputRef = useRef(null);

    // Initialize/Reset form data
    const initializeFormData = useCallback((profileToUse) => {
        if (!profileToUse) return;
        setFormData({
            full_name: profileToUse.full_name || '', middle_name: profileToUse.middle_name || '', last_name: profileToUse.last_name || '',
            father_name: profileToUse.father_name || '', mother_name: profileToUse.mother_name || '',
            dob: profileToUse.dob ? new Date(profileToUse.dob).toISOString().split('T')[0] : '', phone: profileToUse.phone || '',
            gender: profileToUse.gender || '', nationality: profileToUse.nationality || 'Indian', differently_abled: profileToUse.differently_abled || 'NO',
            category: profileToUse.category || 'GENERAL', about_yourself: profileToUse.about_yourself || '', course: profileToUse.course || '',
            cgpa: profileToUse.cgpa || '', skills: profileToUse.skills || [],
        });
        setLinks(profileToUse.links || { portfolio_url: '', linkedin_url: '', github_url: '', other_url: '' });
    }, []);

    useEffect(() => { initializeFormData(initialProfile); }, [initialProfile, initializeFormData]);

    // Input Handlers
    const handleInputChange = (e) => { const { name, value } = e.target; setFormData(prev => ({ ...prev, [name]: value })); };
    const handleLinksChange = (e) => { const { name, value } = e.target; setLinks(prev => ({ ...prev, [name]: value })); };
    const handleSkillsChange = (e) => { const skillsArray = e.target.value.split(',').map(s => s.trim()).filter(s => s); setFormData(prev => ({ ...prev, skills: skillsArray })); };
    const handlePhotoChange = (e) => { if (e.target.files && e.target.files[0]) setProfilePhotoFile(e.target.files[0]); };
    const handleResumeChange = (e) => { if (e.target.files && e.target.files[0]) setResumeFile(e.target.files[0]); };

    // Save Profile
    const handleSaveProfile = async () => {
        setLoadingSave(true); setSaveError(''); setSaveSuccess(''); let successMessages = [];
        try {
            // 1. Save Text Fields + Links
            const profilePayload = { ...formData, links: links };
            const profileResponse = await fetch('http://localhost:5000/api/student/profile', {
                method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(profilePayload)
            });
            const profileData = await profileResponse.json();
            if (!profileResponse.ok) throw new Error(profileData.message || 'Failed to save details.');
            successMessages.push('Details saved!');

            // 2. Save Profile Photo (if changed)
            if (profilePhotoFile) {
                const photoFormData = new FormData();
                photoFormData.append('profilePhoto', profilePhotoFile);
                const photoResponse = await fetch('http://localhost:5000/api/student/profile/photo', { method: 'POST', credentials: 'include', body: photoFormData });
                const photoData = await photoResponse.json();
                if (!photoResponse.ok) throw new Error(photoData.message || 'Failed to upload photo.');
                successMessages.push('Photo updated!');
                setProfilePhotoFile(null);
                if (photoInputRef.current) photoInputRef.current.value = "";
            }

            // 3. Save Resume (if changed)
            if (resumeFile) {
                const resumeFormData = new FormData();
                resumeFormData.append('resume', resumeFile);
                const resumeResponse = await fetch('http://localhost:5000/api/student/profile/resume', { method: 'POST', credentials: 'include', body: resumeFormData });
                const resumeData = await resumeResponse.json();
                if (!resumeResponse.ok) throw new Error(resumeData.message || 'Failed to upload resume.');
                successMessages.push('Resume updated!');
                setResumeFile(null);
                if (resumeInputRef.current) resumeInputRef.current.value = "";
            }

            // 4. All saves for Quals/Exp are handled by their own components.
            
            setSaveSuccess(successMessages.join(' '));
            setIsEditing(false);
            onProfileUpdate(); // Trigger refetch

        } catch (error) {
            console.error("Save Profile Error:", error);
            setSaveError(error.message);
        } finally {
            setLoadingSave(false);
        }
    };

    // Reset Form
    const handleReset = () => {
        initializeFormData(initialProfile);
        setProfilePhotoFile(null); setResumeFile(null);
        if (photoInputRef.current) photoInputRef.current.value = "";
        if (resumeInputRef.current) resumeInputRef.current.value = "";
        setSaveError(''); setSaveSuccess('');
    };

    // Calculate initials and get image URL
    const initials = initialProfile?.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'S';
    const profileImageUrl = initialProfile?.profile_photo_url ? `http://localhost:3000${initialProfile.profile_photo_url}` : null;
    const resumeUrl = initialProfile?.resume_url ? `http://localhost:3000${initialProfile.resume_url}` : null;

    // Options for select fields
    const genderOptions = [{ value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }, { value: 'Other', label: 'Other' }];
    const nationalityOptions = [{ value: 'Indian', label: 'Indian' }];
    const differentlyAbledOptions = [{ value: 'NO', label: 'NO' }, { value: 'YES', label: 'YES' }];
    const categoryOptions = [{ value: 'GENERAL', label: 'GENERAL' }, { value: 'OBC', label: 'OBC' }, { value: 'SC', label: 'SC' }, { value: 'ST', label: 'ST' }, { value: 'EWS', label: 'EWS' }];
    const courseOptions = [
        { value: "", label: "Select Course", disabled: true },
        { value: "Computer Science Engineering", label: "Computer Science Engineering" },
        { value: "Information Technology", label: "Information Technology" },
        { value: "Electronics Engineering", label: "Electronics Engineering" },
        { value: "Mechanical Engineering", label: "Mechanical Engineering" },
        { value: "Civil Engineering", label: "Civil Engineering" }
    ];

    return (
        <div id="profile-view" className="view">
            {/* --- Header with Edit/Save/Cancel/Reset --- */}
            <div className="flex justify-between items-center mb-6">
                <div> <h1 className="text-2xl font-bold text-slate-900">Student Profile</h1> <p className="text-slate-500">Manage your personal information and career details</p> </div>
                {!isEditing ? (<button onClick={() => { setIsEditing(true); setSaveError(''); setSaveSuccess(''); }} className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition shadow-sm hover:shadow">Edit Profile</button>) : (<div className="flex flex-wrap gap-2"> <button onClick={handleSaveProfile} disabled={loadingSave} className="bg-green-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition flex items-center disabled:opacity-50 shadow-sm hover:shadow"> {icons.save} {loadingSave ? 'Saving...' : 'Save Changes'} </button> <button onClick={handleReset} disabled={loadingSave} className="bg-slate-200 text-slate-700 px-5 py-2.5 rounded-lg font-semibold hover:bg-slate-300 transition flex items-center disabled:opacity-50 shadow-sm hover:shadow"> {icons.reset} Reset </button> <button onClick={() => { setIsEditing(false); handleReset(); }} disabled={loadingSave} className="text-slate-500 hover:text-slate-700 px-3 py-2.5">Cancel</button> </div>)}
            </div>

            {saveError && <p className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm border border-red-200">{saveError}</p>}
            {saveSuccess && <p className="mb-4 p-3 bg-green-100 text-green-700 rounded text-sm border border-green-200">{saveSuccess}</p>}

            <div className="space-y-8">
                {/* Profile Photo Section */}
                <div className="bg-white p-6 rounded-xl shadow border border-slate-200 text-center">
                    <div className="inline-block relative mb-2">
                        {profilePhotoFile ? (<img src={URL.createObjectURL(profilePhotoFile)} alt="Preview" className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg mx-auto" />) : profileImageUrl ? (<img src={profileImageUrl} alt="Profile" className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg mx-auto" />) : (<div className="w-32 h-32 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center font-bold text-5xl border-4 border-white shadow-lg mx-auto">{initials}</div>)}
                        {isEditing && (<label htmlFor="profilePhotoInput" className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition shadow-md"> {React.cloneElement(icons.upload, { className: "w-4 h-4" })} <input id="profilePhotoInput" type="file" accept="image/png, image/jpeg, image/jpg" onChange={handlePhotoChange} className="hidden" ref={photoInputRef} /> </label>)}
                    </div>
                    {isEditing && (<> <p className="text-xs text-slate-500 mt-2">Upload a different photo (JPG, PNG)...</p> {profilePhotoFile && <p className="text-sm text-slate-600 mt-1">{profilePhotoFile.name} selected</p>} </>)}
                    {!isEditing && <h2 className="text-xl font-semibold mt-4">{initialProfile?.full_name}</h2>}
                    {!isEditing && <p className="text-slate-500">{initialProfile?.email}</p>}
                </div>

                {/* Personal Details Section */}
                <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
                    <h3 className="text-lg font-semibold mb-6 border-b pb-3 text-slate-800">PERSONAL DETAILS</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
                        <ProfileField label="First Name" name="full_name" value={formData.full_name} onChange={handleInputChange} isEditing={isEditing} required />
                        <ProfileField label="Middle Name" name="middle_name" value={formData.middle_name} onChange={handleInputChange} isEditing={isEditing} />
                        <ProfileField label="Last Name" name="last_name" value={formData.last_name} onChange={handleInputChange} isEditing={isEditing} />
                        <ProfileField label="Father Name" name="father_name" value={formData.father_name} onChange={handleInputChange} isEditing={isEditing} required />
                        <ProfileField label="Mother Name" name="mother_name" value={formData.mother_name} onChange={handleInputChange} isEditing={isEditing} required />
                        <ProfileField label="DOB" name="dob" value={formData.dob} type="date" onChange={handleInputChange} isEditing={isEditing} required />
                        <ProfileField label="Mobile Number" name="phone" value={formData.phone} type="tel" onChange={handleInputChange} isEditing={isEditing} required />
                        <ProfileField label="Gender" name="gender" value={formData.gender} component="select" options={genderOptions} onChange={handleInputChange} isEditing={isEditing} required />
                        <ProfileField label="Nationality" name="nationality" value={formData.nationality} component="select" options={nationalityOptions} onChange={handleInputChange} isEditing={isEditing} required />
                        <ProfileField label="Differently Abled" name="differently_abled" value={formData.differently_abled} component="select" options={differentlyAbledOptions} onChange={handleInputChange} isEditing={isEditing} required />
                        <div> <label className="block text-sm font-medium text-slate-700 mb-1">Student ID (GR-ID)*</label> <p className="form-display-locked">{initialProfile?.gr_id || 'N/A'}</p> </div>
                        <ProfileField label="Category" name="category" value={formData.category} component="select" options={categoryOptions} onChange={handleInputChange} isEditing={isEditing} required />
                    </div>
                    <ProfileField label="About Yourself" name="about_yourself" value={formData.about_yourself} component="textarea" onChange={handleInputChange} isEditing={isEditing} required className="mt-6 col-span-full" />
                </div>

                {/* Academics & Skills Section */}
                <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
                    <h3 className="text-lg font-semibold mb-6 border-b pb-3 text-slate-800">ACADEMICS & SKILLS</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <ProfileField label="Current Course" name="course" value={formData.course} component="select" options={courseOptions} onChange={handleInputChange} isEditing={isEditing} />
                        <ProfileField label="Current CGPA" name="cgpa" value={formData.cgpa} type="number" onChange={handleInputChange} isEditing={isEditing} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Technical Skills</label>
                        {isEditing ? (<textarea name="skills" placeholder="Comma-separated skills (e.g., React, Node.js, Python)" value={formData.skills?.join(', ') || ''} onChange={handleSkillsChange} rows="3" className="form-textarea" />) : (<div className="flex flex-wrap gap-2 mt-1 min-h-[2em]"> {(initialProfile?.skills && initialProfile.skills.length > 0) ? initialProfile.skills.map(skill => (<span key={skill} className="bg-blue-100 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full">{skill}</span>)) : <p className="text-slate-400 italic text-sm">No skills added yet.</p>} </div>)}
                    </div>
                </div>

                {/* Resume Section */}
                <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
                    <h3 className="text-lg font-semibold mb-4 text-slate-800">RESUME</h3>
                    <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-slate-50 rounded-lg border gap-4">
                        <p className="font-medium text-slate-700 truncate mr-4 flex-1 text-sm"> Current: {resumeUrl ? (<a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{resumeUrl.split(/[\\/]/).pop()}</a>) : ('No resume uploaded')} </p>
                        {isEditing ? (<label htmlFor="resumeInput" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer flex items-center text-sm w-full sm:w-auto justify-center shadow-sm hover:shadow"> {icons.upload} Upload New <input id="resumeInput" type="file" accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleResumeChange} className="hidden" ref={resumeInputRef} /> </label>) : (resumeUrl && <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="bg-blue-100 text-blue-600 px-4 py-1.5 rounded-lg font-semibold text-sm hover:bg-blue-200 transition no-underline w-full sm:w-auto text-center">Download</a>)}
                    </div>
                    {isEditing && resumeFile && <p className="text-sm text-slate-500 mt-2">{resumeFile.name} selected for upload</p>}
                </div>
                
                {/* --- Qualifications Section (Live) --- */}
                <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
                    <h3 className="text-lg font-semibold mb-4 text-slate-800">QUALIFICATIONS (10th/12th/Engg)</h3>
                    <QualificationsSection
                        qualifications={initialProfile?.qualifications}
                        isEditing={isEditing}
                        onUpdate={onProfileUpdate}
                        setError={setSaveError}
                    />
                </div>

                {/* --- Work Experience Section (Live) --- */}
                <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
                    <h3 className="text-lg font-semibold mb-4 text-slate-800">WORK EXPERIENCE / INTERNSHIPS</h3>
                    <ExperienceSection
                        experiences={initialProfile?.experiences}
                        isEditing={isEditing}
                        onUpdate={onProfileUpdate}
                        setError={setSaveError}
                    />
                </div>
                
                {/* --- Links Section (Live) --- */}
                <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
                    <h3 className="text-lg font-semibold mb-4 text-slate-800">LINKS (Portfolio/LinkedIn/GitHub)</h3>
                    {isEditing ? (
                        <div className="space-y-4">
                            <div><label className="block text-xs text-slate-500 mb-1">Portfolio URL</label><input type="url" name="portfolio_url" placeholder="https://yourportfolio.com" value={links.portfolio_url || ''} onChange={handleLinksChange} className="form-input text-sm" /></div>
                            <div><label className="block text-xs text-slate-500 mb-1">LinkedIn Profile URL</label><input type="url" name="linkedin_url" placeholder="https://linkedin.com/in/..." value={links.linkedin_url || ''} onChange={handleLinksChange} className="form-input text-sm" /></div>
                            <div><label className="block text-xs text-slate-500 mb-1">GitHub Profile URL</label><input type="url" name="github_url" placeholder="https://github.com/..." value={links.github_url || ''} onChange={handleLinksChange} className="form-input text-sm" /></div>
                            <div><label className="block text-xs text-slate-500 mb-1">Other URL</label><input type="url" name="other_url" placeholder="https://yourblog.com" value={links.other_url || ''} onChange={handleLinksChange} className="form-input text-sm" /></div>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <p className="text-sm"><strong className="text-slate-600 w-20 inline-block">Portfolio:</strong> {links.portfolio_url ? <a href={links.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-2 break-all">{links.portfolio_url}</a> : <span className="italic text-slate-400">Not provided</span>}</p>
                            <p className="text-sm"><strong className="text-slate-600 w-20 inline-block">LinkedIn:</strong> {links.linkedin_url ? <a href={links.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-2 break-all">{links.linkedin_url}</a> : <span className="italic text-slate-400">Not provided</span>}</p>
                            <p className="text-sm"><strong className="text-slate-600 w-20 inline-block">GitHub:</strong> {links.github_url ? <a href={links.github_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-2 break-all">{links.github_url}</a> : <span className="italic text-slate-400">Not provided</span>}</p>
                            <p className="text-sm"><strong className="text-slate-600 w-20 inline-block">Other:</strong> {links.other_url ? <a href={links.other_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-2 break-all">{links.other_url}</a> : <span className="italic text-slate-400">Not provided</span>}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- JobsView (Accepts real jobs prop, uses real apply) ---
const JobsView = ({ jobs = [], handleApply }) => (
    <div id="jobs-view" className="view">
        <h1 className="text-2xl font-bold mb-1 text-slate-900">Job Openings</h1>
        <p className="text-slate-500 mb-6">Explore current placement opportunities</p>
        <div className="bg-white p-4 rounded-xl shadow mb-8 flex flex-col md:flex-row gap-4 items-center border border-slate-200">
            <input type="text" placeholder="Search by company, title, skills..." className="form-input flex-grow text-sm" />
            <button className="bg-slate-100 text-slate-700 px-5 py-2 rounded-lg font-semibold hover:bg-slate-200 transition w-full md:w-auto text-sm">Filters</button>
        </div>
        <div className="space-y-6">
            {jobs.length > 0 ? jobs.map(job => {
                const companyName = job.companies?.name || 'Unknown Company';
                return (
                    <div key={job.id} className="bg-white p-6 rounded-xl shadow border border-slate-200 hover:shadow-lg transition-shadow">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                            <div className="flex items-start gap-4 flex-grow">
                                <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center text-lg font-bold flex-shrink-0">{companyName.substring(0, 3).toUpperCase()}</div>
                                <div className="flex-grow">
                                    <h3 className="text-lg font-bold text-blue-700 hover:text-blue-800">{job.title}</h3>
                                    <p className="font-medium text-slate-700">{companyName}</p>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 mt-1">
                                        {job.package && <span>💰 {job.package}</span>}
                                    </div>
                                </div>
                            </div>
                            <div className="text-right flex-shrink-0 mt-2 sm:mt-0">
                                <span className="bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full block mb-1 capitalize">{job.status}</span>
                                <p className="text-sm text-slate-500">Deadline: {job.deadline ? new Date(job.deadline).toLocaleDateString() : 'N/A'}</p>
                            </div>
                        </div>
                        {job.requirements && job.requirements.length > 0 && (
                            <div className="my-4 pt-4 border-t border-slate-200">
                                <h4 className="font-semibold text-slate-800 mb-2 text-sm">Requirements</h4>
                                <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                                    {job.requirements.map((req, index) => <li key={index}>{req}</li>)}
                                </ul>
                            </div>
                        )}
                        <div className="flex flex-col sm:flex-row gap-2 justify-end mt-4">
                            <button className="bg-slate-100 text-slate-700 px-5 py-2 rounded-lg font-semibold hover:bg-slate-200 transition text-sm">View Details</button>
                            <button onClick={() => handleApply(job.id)} disabled={job.applied} className={`apply-btn bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition text-sm ${job.applied ? 'opacity-50 cursor-not-allowed bg-blue-400 hover:bg-blue-400' : ''}`}>
                                {job.applied ? 'Applied ✔' : 'Apply Now'}
                            </button>
                        </div>
                    </div>
                );
            }) : <div className="text-center text-slate-500 py-10 bg-white rounded-xl shadow border border-slate-200"><p>No active job openings found.</p></div>}
        </div>
    </div>
);

// --- ApplicationsView (Accepts real applications prop) ---
const ApplicationsView = ({ applications = [] }) => (
    <div id="applications-view" className="view">
        <h1 className="text-2xl font-bold mb-1 text-slate-900">Application Status</h1>
        <p className="text-slate-500 mb-6">Track your job applications and interview progress</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow border border-slate-200"><p className="text-slate-500">Total Applied</p><p className="text-3xl font-bold text-slate-800">{applications.length}</p></div>
            <div className="bg-white p-6 rounded-xl shadow border border-slate-200"><p className="text-slate-500">In Progress</p><p className="text-3xl font-bold text-slate-800">{applications.filter(a => a.status === 'Applied' || a.status === 'Under Review' || a.status === 'Shortlisted').length}</p></div>
            <div className="bg-white p-6 rounded-xl shadow border border-slate-200"><p className="text-slate-500">Interview</p><p className="text-3xl font-bold text-slate-800">{applications.filter(a => a.status === 'Interview Scheduled' || a.status === 'Interview').length}</p></div>
            <div className="bg-white p-6 rounded-xl shadow border border-slate-200"><p className="text-slate-500">Selected</p><p className="text-3xl font-bold text-slate-800">{applications.filter(a => a.status === 'Selected').length}</p></div>
        </div>
        <div className="space-y-6">
            {applications.length > 0 ? applications.map(app => {
                const companyName = app.job_postings?.companies?.name || 'Company Missing';
                const jobTitle = app.job_postings?.title || 'Job Title Missing';
                return (
                    <div key={app.id} className="bg-white p-6 rounded-xl shadow border border-slate-200">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                            <div className="flex items-start gap-4 flex-grow">
                                <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center text-lg font-bold flex-shrink-0">{companyName.substring(0, 3).toUpperCase()}</div>
                                <div className="flex-grow">
                                    <h3 className="text-lg font-bold text-slate-900">{jobTitle}</h3>
                                    <p className="font-medium text-slate-700">{companyName}</p>
                                    <p className="text-sm text-slate-500 mt-1">Applied on {new Date(app.applied_on).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="text-right flex-shrink-0 mt-2 sm:mt-0">
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${app.status === 'Interview Scheduled' || app.status === 'Interview' ? 'bg-yellow-100 text-yellow-700' : app.status === 'Selected' ? 'bg-green-100 text-green-700' : app.status === 'Rejected' || app.status === 'Withdrawn' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{app.status}</span>
                            </div>
                        </div>
                        {/* <div className="flex flex-col sm:flex-row gap-2 justify-end mt-4">
                            <button className="bg-slate-100 text-slate-700 px-5 py-2 rounded-lg font-semibold hover:bg-slate-200 transition text-sm">View Details</button>
                        </div> */}
                    </div>
                );
            }) : <div className="text-center text-slate-500 py-10 bg-white rounded-xl shadow border border-slate-200"><p>You haven't applied to any jobs yet.</p></div>}
        </div>
    </div>
);

// --- Main StudentDashboard Component ---
function StudentDashboard() {
    const [currentView, setCurrentView] = useState('dashboard');
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();

    // States for REAL data
    const [userProfile, setUserProfile] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [notifications, setNotifications] = useState(mockData.notifications); // Still using mock notifications

    // Loading & Error States
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Combined Data Fetching Function
    const fetchAllData = useCallback(async (isRefresh = false) => {
        console.log("Fetching all dashboard data...");
        if (!isRefresh) setLoading(true);
        setError(null);

        try {
            const results = await Promise.allSettled([
                fetch('http://localhost:5000/api/auth/me', { credentials: 'include' }),   
                fetch('http://localhost:5000/api/student/dashboard',{credentials:'include'}),              // 0: Profile
                fetch('http://localhost:5000/api/jobs', { credentials: 'include' }),                  // 1: Jobs
                fetch('http://localhost:5000/api/student/applications', { credentials: 'include' }),  // 2: Applications
                fetch('http://localhost:5000/api/announcements', { credentials: 'include' })           // 3: Announcements
            ]);

            const [profileResult, jobsResult, appsResult, announceResult] = results;
            let fetchedAppsData = []; // Hold apps data for job cross-referencing

            // 1. Check Profile (Most important)
            if (profileResult.status === 'rejected' || (profileResult.status === 'fulfilled' && !profileResult.value.ok)) {
                if (profileResult.reason?.status === 401 || profileResult.value?.status === 401 || profileResult.value?.status === 403) {
                    console.log("Unauthorized, redirecting to login");
                    navigate('/login');
                    return;
                }
                console.error("Profile fetch failed:", profileResult.reason || profileResult.value.statusText);
                throw new Error(`Profile fetch failed`);
            } else {
                const profileData = await profileResult.value.json();
                setUserProfile(profileData);
            }

            // 2. Get Applications
            if (appsResult.status === 'fulfilled' && appsResult.value.ok) {
                const data = await appsResult.value.json();
                fetchedAppsData = Array.isArray(data) ? data : []; // Controller returns array directly
                setApplications(fetchedAppsData);
            } else {
                console.error("Applications fetch failed:", appsResult.reason || appsResult.value?.statusText);
            }

            // 3. Get Jobs (and cross-reference with apps)
            if (jobsResult.status === 'fulfilled' && jobsResult.value.ok) {
                const data = await jobsResult.value.json(); // Controller returns { jobs: [...] }
                const appJobIds = new Set(fetchedAppsData.map(app => app.job_id));
                setJobs((data.jobs || []).map(job => ({ ...job, applied: appJobIds.has(job.id) })));
            } else {
                console.error("Jobs fetch failed:", jobsResult.reason || jobsResult.value?.statusText);
            }

            // 4. Get Announcements
            if (announceResult.status === 'fulfilled' && announceResult.value.ok) {
                const data = await announceResult.value.json(); // Controller returns { announcements: [...] }
                setAnnouncements(data.announcements || []);
            } else {
                console.error("Announcements fetch failed:", announceResult.reason || announceResult.value?.statusText);
            }

            setNotifications(mockData.notifications); // Keep mock notifications
            console.log("Data fetch attempt complete.");

        } catch (err) {
            console.error("Critical error during data fetch:", err);
            setError(err.message);
            if (!userProfile) { // If it fails on first load
                if (err.message.includes('authorized') || err.message.includes('token') || err.message.includes('Failed to fetch')) {
                    navigate('/login');
                }
            }
        } finally {
            setLoading(false);
        }
    }, [navigate, userProfile]); // userProfile dependency to avoid re-login loops

    // Fetch data on initial mount
    useEffect(() => {
        fetchAllData(false);
    }, []); // Removed fetchAllData from dependency array, it's stable via useCallback

    // Logout Handler
    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
            navigate('/login'); // Go to login, not root
        } catch (error) {
            console.error("Logout failed:", error);
            navigate('/login');
        }
    };

    // handleApply function (Calls Backend + Optimistic Update)
    const handleApply = async (jobId) => {
        const jobDetails = jobs.find(j => j.id === jobId);
        if (!jobDetails) return;

        console.log("Applying to job:", jobId);
        const optimisticAppId = `optimistic-${Date.now()}`;
        
        // Optimistic UI update
        setJobs(prevJobs => prevJobs.map(j => j.id === jobId ? { ...j, applied: true } : j));
        const optimisticApp = {
            id: optimisticAppId,
            job_id: jobId,
            status: 'Applied',
            applied_on: new Date().toISOString(),
            job_postings: {
                title: jobDetails.title,
                companies: jobDetails.companies
            }
        };
        setApplications(prevApps => [optimisticApp, ...prevApps]);

        try {
            // API Call
            const response = await fetch(`http://localhost:5000/api/student/apply/${jobId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to apply.');
            
            alert('Application submitted successfully!');
            // Refresh data from server to get real application ID
            fetchAllData(true); 

        } catch (error) {
            console.error("Apply error:", error);
            alert(`Error applying: ${error.message}`);
            // Rollback optimistic update
            setJobs(prevJobs => prevJobs.map(j => j.id === jobId ? { ...j, applied: false } : j));
            setApplications(prevApps => prevApps.filter(app => app.id !== optimisticAppId));
        }
    };

    const unreadCount = notifications.filter(n => !n.read).length; // Still mock

    // Function to render the correct view
    const renderView = () => {
        if (loading && !userProfile) return <div className="p-8 text-center text-slate-500">Loading dashboard data...</div>;
        if (error && !userProfile) return <div className="p-8 text-center text-red-600">Error loading data: {error} <button onClick={() => fetchAllData(false)} className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">Retry</button></div>;
        if (!userProfile && !loading) return <div className="p-4 text-center">Could not load profile. Please try logging in again.</div>;

        switch (currentView) {
            case 'profile': return <ProfileView profile={userProfile} onProfileUpdate={() => fetchAllData(true)} />;
            case 'jobs': return <JobsView jobs={jobs} handleApply={handleApply} />;
            case 'applications': return <ApplicationsView applications={applications} />;
            case 'announcements': return <AnnouncementsView announcements={announcements} />;
            case 'dashboard':
            default: return <DashboardView applications={applications} jobs={jobs} profile={userProfile} />;
        }
    };

    // --- Add CSS for form elements ---
    const formInputStyles = `
        .form-input, .form-select, .form-textarea {
            display: block; width: 100%; padding: 0.5rem 0.75rem;
            font-size: 0.875rem; /* text-sm */ line-height: 1.25rem;
            color: #374151; /* gray-700 */ background-color: #ffffff;
            background-clip: padding-box; border: 1px solid #d1d5db; /* gray-300 */
            appearance: none; border-radius: 0.375rem; /* rounded-md */
            box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
            transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
        }
        .form-input:focus, .form-select:focus, .form-textarea:focus {
            outline: none; border-color: #3b82f6; /* blue-500 */
            box-shadow: 0 0 0 3px rgb(59 130 246 / 0.2);
        }
        .form-select {
            background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
            background-position: right 0.5rem center; background-repeat: no-repeat;
            background-size: 1.5em 1.5em; padding-right: 2.5rem;
        }
        .form-display {
            min-height: calc(1.25rem + 1rem + 2px); /* Match input height */
            padding: 0.5rem 0.75rem; font-size: 0.875rem; color: #1f2937; /* gray-800 */
            background-color: #f9fafb; /* gray-50 */ border: 1px solid #f9fafb; /* Match border */
            border-radius: 0.375rem; line-height: 1.25rem; word-break: break-word;
        }
        .form-display-locked {
            min-height: calc(1.25rem + 1rem + 2px); padding: 0.5rem 0.75rem;
            font-size: 0.875rem; color: #4b5563; /* gray-600 */
            background-color: #e5e7eb; /* gray-200 */ border: 1px solid transparent;
            border-radius: 0.375rem; line-height: 1.25rem;
        }
        .form-textarea { min-height: 80px; }
    `;

    // --- Main JSX ---
    return (
        <>
            <style>{`
                /* Original styles */
                body { font-family: 'Inter', sans-serif; background-color: #f8fafc; /* gray-50 */ overflow-x: hidden; }
                body::before, body::after { content: ''; position: fixed; filter: blur(100px); z-index: -1; }
                body::before { top: -20%; left: -20%; width: 60vw; height: 60vw; background: radial-gradient(circle, rgba(59, 130, 246, 0.1), transparent 70%); } /* blue-500 */
                body::after { bottom: -20%; right: -20%; width: 50vw; height: 50vw; background: radial-gradient(circle, rgba(79, 70, 229, 0.1), transparent 70%); } /* indigo-600 */
                .glass-navbar { background: rgba(255, 255, 255, 0.6); /* Slightly less transparent */ backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid rgba(209, 213, 219, 0.5); } /* gray-300 */
                .sidebar-link.active { background-color: #2563eb; /* blue-600 */ color: white; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); }
                /* Added Form Styles */
                ${formInputStyles}
            `}</style>

            <div className="flex h-screen bg-slate-50"> {/* Use slightly different bg */}
                <Sidebar currentView={currentView} setView={setCurrentView} isSidebarOpen={isSidebarOpen} />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <Header
                        studentName={userProfile?.full_name || '...'}
                        notifications={notifications}
                        unreadCount={unreadCount}
                        onLogout={handleLogout}
                        toggleSidebar={() => setSidebarOpen(!isSidebarOpen)}
                    />
                    <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8">
                        {renderView()}
                    </main>
                </div>
            </div>
        </>
    );
}
export default StudentDashboard;