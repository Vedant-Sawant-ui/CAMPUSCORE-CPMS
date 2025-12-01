import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// --- MODIFICATION: All 'mockData' has been removed ---

// --- SVG Icons ---
// ... (icons remain the same)
const icons = {
    dashboard: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect></svg>,
    postJob: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path><path d="M12 18v-6"></path><path d="M9 15h6"></path></svg>,
    applicants: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
    upload: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>,
    logout: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>,
    bell: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>,
    menu: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>,
};
// --- Components ---

const Header = ({ recruiter, notifications, toggleSidebar, onLogout }) => {
    const [panelOpen, setPanelOpen] = useState(false);
    const notificationRef = useRef(null);
    const unreadCount = notifications.filter(n => !n.read).length;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setPanelOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <header className="sticky top-0 z-20">
            <div className="flex items-center justify-between p-4 h-16 glass-navbar">
                <button onClick={toggleSidebar} className="md:hidden text-slate-600 hover:text-blue-600">{icons.menu}</button>
                <div className="hidden md:block"><h1 className="text-xl font-semibold text-slate-700">{recruiter?.company || 'Company'}</h1></div>
                <div className="flex items-center space-x-5">
                    <div className="relative" ref={notificationRef}>
                        <button onClick={() => setPanelOpen(!panelOpen)} className="text-slate-500 hover:text-blue-600 relative">
                            {icons.bell}
                            {unreadCount > 0 && <span className="absolute top-0 right-0 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
                        </button>
                        {panelOpen && (
                            <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl overflow-hidden z-10">
                                <div className="py-2 px-4 border-b font-semibold">Notifications</div>
                                <div className="divide-y max-h-80 overflow-y-auto">
                                    {notifications.length > 0 ? notifications.map(n => <div key={n.id} className={`p-4 text-sm text-slate-600 ${!n.read ? 'bg-blue-50' : ''}`}>{n.message}</div>) : <div className="p-4 text-sm text-slate-500 text-center">No notifications</div>}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center font-bold text-lg">{recruiter?.logo || 'CO'}</div>
                        <div className="hidden md:block">
                            <div className="font-semibold text-slate-900">{recruiter?.name || 'Recruiter'}</div>
                            <div className="text-sm text-slate-500">Recruiter</div>
                        </div>
                    </div>
                    <button onClick={onLogout} className="text-slate-500 hover:text-blue-600">{icons.logout}</button>
                </div>
            </div>
        </header>
    );
};

const Sidebar = ({ currentView, setView, isSidebarOpen }) => (
    <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-800 text-white flex flex-col transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-center p-6 border-b border-slate-700">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-blue-400"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            <span className="ml-3 text-2xl font-bold">CampusCore</span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
            {[
                { key: 'dashboard', label: 'Dashboard', icon: icons.dashboard },
                { key: 'postJob', label: 'Post Job Openings', icon: icons.postJob },
                { key: 'applicants', label: 'View Applicants', icon: icons.applicants },
                { key: 'upload', label: 'Upload Results', icon: icons.upload },
            ].map(item => (
                <a key={item.key} href="#" onClick={(e) => { e.preventDefault(); setView(item.key); }} className={`sidebar-link flex items-center px-4 py-2.5 rounded-lg transition-colors duration-200 hover:bg-blue-600 ${currentView === item.key ? 'active' : ''}`}>
                    {item.icon}
                    <span className="ml-4 font-medium capitalize">{item.label}</span>
                </a>
            ))}
        </nav>
    </aside>
);

const DashboardView = ({ jobs }) => {
    // --- MODIFICATION: These stats are now calculated from the live 'jobs' prop ---
    const activeJobs = jobs.filter(j => j.status === 'active' || j.status === 'open').length;
    const totalApplicants = jobs.reduce((sum, job) => sum + (job.applicantCount || 0), 0);
    // Note: "Total Shortlisted" stat is not provided by the backend /dashboard route.
    // To add it, the backend controller and query would need to be modified.

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold text-slate-900">Recruiter Overview</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-md"><p className="text-slate-500">Active Job Drives</p><p className="text-3xl font-bold text-slate-800">{activeJobs}</p></div>
                <div className="bg-white p-6 rounded-xl shadow-md"><p className="text-slate-500">Total Applicants (All Drives)</p><p className="text-3xl font-bold text-slate-800">{totalApplicants}</p></div>
            </div>
            {/* --- MODIFICATION: Removed "Recent Applications" card ---
              This data is now dynamically fetched in the 'ApplicantsView' component per-job,
              as it's more logical to see applicants for a specific job.
            */}
        </div>
    );
};

const JobPostingsView = ({ jobs, onCreateJob, onConclude }) => {
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleConclude = async (jobId) => {
        // --- MODIFICATION: Use handler prop ---
        if (window.confirm('Are you sure you want to conclude this job drive?')) {
            await onConclude(jobId);
        }
    };

    const handleCreateJob = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.target);
        const newJob = {
            title: formData.get('title'),
            package: formData.get('package'),
            deadline: formData.get('deadline'),
            description: formData.get('description'), // This field is in your backend
            requirements: formData.get('requirements').split(',').map(r => r.trim()),
        };

        // --- MODIFICATION: Use handler prop ---
        const success = await onCreateJob(newJob);
        if (success) {
            e.target.reset();
            setShowForm(false);
        }
        setLoading(false);
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Manage Job Postings</h1>
                    <p className="text-slate-500">Create new drives and manage existing ones.</p>
                </div>
                <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition">{showForm ? 'Cancel' : 'Create New Job'}</button>
            </div>
            {showForm && (
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <h2 className="text-lg font-semibold mb-4 text-slate-900">New Job Drive Form</h2>
                    <form onSubmit={handleCreateJob} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input name="title" type="text" placeholder="Job Title" required className="w-full px-4 py-2 bg-slate-50 border rounded-lg" />
                            <input name="package" type="text" placeholder="Package (e.g., 5.0 LPA)" required className="w-full px-4 py-2 bg-slate-50 border rounded-lg" />
                        </div>
                        <input name="deadline" type="date" required className="w-full px-4 py-2 bg-slate-50 border rounded-lg" />
                        {/* --- MODIFICATION: Added Description field to match backend --- */}
                        <textarea name="description" placeholder="Job Description" required className="w-full px-4 py-2 bg-slate-50 border rounded-lg h-24"></textarea>
                        <textarea name="requirements" placeholder="Requirements (comma-separated)" required className="w-full px-4 py-2 bg-slate-50 border rounded-lg h-24"></textarea>
                        <button type="submit" disabled={loading} className="bg-green-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50">
                            {loading ? 'Submitting...' : 'Submit Posting for Approval'}
                        </button>
                    </form>
                </div>
            )}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h2 className="text-lg font-semibold mb-4 text-slate-900">Existing Postings</h2>
                <div className="space-y-4">
                    {/* --- MODIFICATION: Use live 'jobs' prop --- */}
                    {jobs.length > 0 ? jobs.map(job => (
                        <div key={job.id} className="p-4 rounded-lg border flex flex-col md:flex-row justify-between items-start gap-4">
                            <div>
                                <h3 className="text-lg font-bold text-blue-700">{job.title}</h3>
                                <p className="text-slate-600 font-medium">{job.package} • Deadline: {new Date(job.deadline).toLocaleDateString()}</p>
                                <p className="text-sm text-slate-500 mt-1">{job.applicantCount} Applicants</p>
                            </div>
                            <div className="flex items-center gap-2">
                                {/* --- MODIFICATION: Show real backend status --- */}
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${job.status === 'active' || job.status === 'open' ? 'bg-green-100 text-green-700' : job.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'}`}>{job.status.replace('_', ' ')}</span>
                                <button onClick={() => handleConclude(job.id)} disabled={job.status === 'closed'} className={`bg-red-500 text-white px-4 py-1.5 text-sm rounded-lg font-semibold hover:bg-red-600 transition ${job.status === 'closed' ? 'opacity-50 cursor-not-allowed' : ''}`}>Conclude</button>
                            </div>
                        </div>
                    )) : <p className="text-slate-500 text-center">No job postings found.</p>}
                </div>
            </div>
        </div>
    );
};

// --- MODIFICATION: This component now fetches its own data ---
const ApplicantsView = ({ jobs }) => {
    // --- MODIFICATION: Get first available job ID ---
    const [selectedJobId, setSelectedJobId] = useState(jobs.find(j => j.status !== 'pending_approval')?.id || "");
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // --- MODIFICATION: Fetch applicants when job selection changes ---
    useEffect(() => {
        if (!selectedJobId) {
            setApplicants([]);
            return;
        }

        const fetchApplicants = async () => {
            setLoading(true);
            setError('');
            try {
                // This matches your 'recruiter.routes.js'
                const res = await fetch(`/api/recruiter/jobs/${selectedJobId}/applicants`, {
                    credentials: 'include'
                });
                if (!res.ok) {
                    const data = await res.json();
                    throw new Error(data.message || 'Failed to fetch applicants');
                }
                const data = await res.json();
                setApplicants(data.applicants);
            } catch (err) {
                setError(err.message);
                setApplicants([]);
            } finally {
                setLoading(false);
            }
        };

        fetchApplicants();
    }, [selectedJobId]); // Re-run this effect when selectedJobId changes

    // --- MODIFICATION: Handle status change with API call ---
    const handleStatusChange = async (applicationId, newStatus) => {
        try {
            // This matches your 'recruiter.routes.js'
            const res = await fetch(`/api/recruiter/applicants/${applicationId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ status: newStatus })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Failed to update status');
            }

            // Update state locally for instant feedback
            setApplicants(prevApplicants =>
                prevApplicants.map(app =>
                    app.id === applicationId ? { ...app, status: newStatus } : app
                )
            );
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">View Applicants</h1>
                <p className="text-slate-500">Review profiles and shortlist candidates for your job drives.</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
                <label htmlFor="job-select" className="block font-semibold text-slate-800 mb-2">Select a Job Posting:</label>
                <select id="job-select" value={selectedJobId} onChange={e => setSelectedJobId(e.target.value)} className="w-full p-2.5 border rounded-lg bg-slate-50">
                    <option value="" disabled>-- Select a Job --</option>
                    {/* --- MODIFICATION: Filter out pending jobs --- */}
                    {jobs.filter(j => j.status !== 'pending_approval').map(job => <option key={job.id} value={job.id}>{job.title}</option>)}
                </select>
            </div>
            <div className="space-y-4">
                {/* --- MODIFICATION: Show loading/error/data states --- */}
                {loading && <p className="text-slate-500 text-center p-4">Loading applicants...</p>}
                {error && <p className="text-red-500 text-center p-4">{error}</p>}
                {!loading && !error && applicants.length > 0 ? applicants.map(app => (
                    <div key={app.id} className="bg-white p-6 rounded-xl shadow-md border">
                        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">{app.name}</h3>
                                <p className="text-sm text-slate-500">{app.grId} • CGPA: {app.cgpa}</p>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {(app.skills || []).map(s => <span key={s} className="bg-slate-100 text-slate-700 text-xs font-medium px-2 py-1 rounded">{s}</span>)}
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${app.status === 'Shortlisted' ? 'bg-green-100 text-green-700' : app.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{app.status}</span>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {/* --- MODIFICATION: Make resumeUrl functional --- */}
                                    <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer" className="bg-slate-100 text-slate-700 px-4 py-1.5 text-sm rounded-lg font-semibold hover:bg-slate-200">View Resume</a>
                                    <button onClick={() => handleStatusChange(app.id, 'Shortlisted')} disabled={app.status === 'Shortlisted'} className="bg-blue-600 text-white px-4 py-1.5 text-sm rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">Shortlist</button>
                                    {/* --- MODIFICATION: Added Reject Button --- */}
                                    <button onClick={() => handleStatusChange(app.id, 'Rejected')} disabled={app.status === 'Rejected'} className="bg-red-100 text-red-700 px-4 py-1.5 text-sm rounded-lg font-semibold hover:bg-red-200 disabled:opacity-50">Reject</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )) : !loading && !error && <div className="bg-white p-6 rounded-xl shadow-md text-slate-500 text-center">No applicants for this job yet.</div>}
            </div>
        </div>
    );
};

const UploadResultsView = ({ jobs, onUpload }) => {
    const [file, setFile] = useState(null);
    // --- MODIFICATION: Set default state correctly ---
    const [jobId, setJobId] = useState(jobs.find(j => j.status === 'closed')?.id || "");
    const [loading, setLoading] = useState(false);

    // --- MODIFICATION: Handle file upload ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file || !jobId) {
            alert("Please select a concluded job drive and a file to upload.");
            return;
        }
        setLoading(true);

        const formData = new FormData();
        formData.append('jobId', jobId);
        formData.append('resultsFile', file); // 'resultsFile' matches recruiter.routes.js

        const success = await onUpload(formData);

        if (success) {
            setFile(null);
            e.target.reset(); // Reset the form
        }
        setLoading(false);
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Upload Placement Results</h1>
                <p className="text-slate-500">Submit final results for TPO approval. Students will be notified once approved.</p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-md">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="job-drive-select" className="block font-semibold text-slate-800 mb-2 text-lg">Select Job Drive</label>
                        <select id="job-drive-select" value={jobId} onChange={e => setJobId(e.target.value)} required className="w-full p-3 border rounded-lg bg-slate-50 text-base">
                            <option value="" disabled>-- Select a concluded drive --</option>
                            {/* --- MODIFICATION: Filter for 'closed' jobs --- */}
                            {jobs.filter(j => j.status === 'closed').map(job => <option key={job.id} value={job.id}>{job.title}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="results-file" className="block font-semibold text-slate-800 mb-2 text-lg">Upload Results File</label>
                        <p className="text-sm text-slate-500 mb-2">Please upload results in Excel (.xlsx) or PDF (.pdf) format.</p>
                        <input id="results-file" type="file" onChange={e => setFile(e.target.files[0])} accept=".xlsx, .xls, .pdf, .doc, .docx, .csv" required className="w-full text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200" />
                    </div>
                    <div className="border-t pt-6">
                        <button type="submit" disabled={loading} className="w-full md:w-auto bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition text-base disabled:opacity-50">
                            {loading ? 'Submitting...' : 'Submit to TPO'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


// --- Main App Component ---
function RecruiterDashboard() {
    const [currentView, setCurrentView] = useState('dashboard');
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    // --- MODIFICATION: Add states for API data, loading, and errors ---
    const [recruiterInfo, setRecruiterInfo] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const navigate = useNavigate();

    // --- MODIFICATION: Function to fetch all dashboard data ---
    const fetchDashboardData = useCallback(async () => {
        console.log("Fetching dashboard data...");
        setLoading(true);
        setError(null);
        try {
            // This API route is defined in 'recruiter.routes.js'
            const res = await fetch('/api/recruiter/dashboard', { credentials: 'include' });
            if (res.status === 401 || res.status === 403) {
                navigate('/login');
                return;
            }
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Failed to fetch dashboard data');
            }
            const data = await res.json();
            setRecruiterInfo(data.recruiter);
            setJobs(data.jobPostings || []);
            setNotifications(data.notifications || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    // --- MODIFICATION: Fetch data on mount ---
    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // --- MODIFICATION: Logout Handler ---
    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
        } catch (error) {
            console.error("Logout error", error);
        } finally {
            navigate('/login');
        }
    };

    // --- MODIFICATION: API Handlers to pass to children ---

    const handleCreateJob = async (jobData) => {
        try {
            // This API route is defined in 'recruiter.routes.js'
            const res = await fetch('/api/recruiter/jobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(jobData)
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to create job');

            alert('Job posting submitted for approval!');
            // Add new job to state (it will have 'pending_approval' status)
            setJobs(prevJobs => [data.job, ...prevJobs]);
            return true; // Signal success
        } catch (err) {
            alert(`Error: ${err.message}`);
            return false; // Signal failure
        }
    };

    const handleConclude = async (jobId) => {
        try {
            // This API route is defined in 'recruiter.routes.js'
            const res = await fetch(`/api/recruiter/jobs/${jobId}/conclude`, {
                method: 'PUT',
                credentials: 'include'
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to conclude job');

            // Update job status in state
            setJobs(prevJobs => prevJobs.map(j => j.id === jobId ? data.job : j));
            alert('Job drive concluded!');
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    const handleUpload = async (formData) => {
        try {
            // This API route is defined in 'recruiter.routes.js'
            const res = await fetch('/api/recruiter/results/upload', {
                method: 'POST',
                credentials: 'include',
                body: formData // No 'Content-Type' header, browser sets it for FormData
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to upload results');

            alert('Results submitted to TPO for approval!');
            return true; // Signal success
        } catch (err) {
            alert(`Error: ${err.message}`);
            return false; // Signal failure
        }
    };

    // --- MODIFICATION: Render correct view based on state ---
    const renderView = () => {
        if (loading) {
            return <div className="p-8 text-center text-slate-500">Loading Dashboard...</div>;
        }
        if (error) {
            return <div className="p-8 text-center text-red-600">Error: {error}</div>;
        }

        switch (currentView) {
            case 'postJob':
                return <JobPostingsView
                            jobs={jobs}
                            onCreateJob={handleCreateJob}
                            onConclude={handleConclude}
                        />;
            case 'applicants':
                return <ApplicantsView jobs={jobs} />;
            case 'upload':
                return <UploadResultsView jobs={jobs} onUpload={handleUpload} />;
            case 'dashboard':
            default:
                return <DashboardView jobs={jobs} />;
        }
    };

    return (
        <>
            <style>{`
                body { font-family: 'Inter', sans-serif; background-color: #f8fafc; overflow-x: hidden; }
                body::before, body::after { content: ''; position: fixed; filter: blur(100px); z-index: -1; }
                body::before { top: -20%; left: -20%; width: 60vw; height: 60vw; background: radial-gradient(circle, rgba(59, 130, 246, 0.1), transparent 70%); }
                body::after { bottom: -20%; right: -20%; width: 50vw; height: 50vw; background: radial-gradient(circle, rgba(30, 64, 175, 0.1), transparent 70%); }
                .glass-navbar { background: rgba(255, 255, 255, 0.5); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border-bottom: 1px solid rgba(255, 255, 255, 0.2); }
                .sidebar-link.active { background-color: #2563eb; color: white; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); }
            `}</style>

            <div className="flex h-screen bg-gray-50/50">
                <Sidebar currentView={currentView} setView={setCurrentView} isSidebarOpen={isSidebarOpen} />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <Header
                        recruiter={recruiterInfo}
                        notifications={notifications}
                        toggleSidebar={() => setSidebarOpen(!isSidebarOpen)}
                        onLogout={handleLogout}
                    />
                    <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8">
                        {renderView()}
                    </main>
                </div>
            </div>
        </>
    );
}

export default RecruiterDashboard;

