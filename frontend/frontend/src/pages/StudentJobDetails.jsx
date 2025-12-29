import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const StudentJobDetails = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    
    const [jobData, setJobData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

    // Fetch Job Data
    useEffect(() => {
        const fetchJobDetails = async () => {
            try {
                const res = await fetch(`/api/student/job/${jobId}`, { credentials: 'include' });
                if (!res.ok) throw new Error("Failed to load job details");
                const data = await res.json();
                setJobData(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchJobDetails();
    }, [jobId]);

    // Handle Accept/Reject
    const handleOfferResponse = async (decision) => {
        if (!window.confirm(`Are you sure you want to ${decision} this offer? This cannot be undone.`)) return;
        
        setActionLoading(true);
        try {
            const res = await fetch('/api/student/offer/respond', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    applicationId: jobData.application.id,
                    decision: decision // 'ACCEPT' or 'REJECT'
                })
            });

            if (!res.ok) throw new Error("Action failed");
            
            // Refresh data to show new status
            const updatedRes = await fetch(`/api/student/job/${jobId}`, { credentials: 'include' });
            const updatedData = await updatedRes.json();
            setJobData(updatedData);
            
            alert(`Offer ${decision === 'ACCEPT' ? 'Accepted' : 'Rejected'} successfully!`);
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div className="p-10 text-center text-slate-500">Loading Job Details...</div>;
    if (error) return <div className="p-10 text-center text-red-500">{error}</div>;
    if (!jobData) return <div className="p-10 text-center">Job not found</div>;

    const { job, timeline, application } = jobData;

    return (
        <div className="min-h-screen bg-slate-50 p-6 font-sans">
            <div className="max-w-6xl mx-auto">
                <button onClick={() => navigate('/student/dashboard')} className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2 font-medium">
                    &larr; Back to Dashboard
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* LEFT COLUMN: Job Info */}
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* 1. Job Header Card */}
                        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-2 h-full bg-blue-600"></div>
                            <div className="flex justify-between items-start">
                                <div>
                                    <h1 className="text-3xl font-bold text-slate-900">{job.title}</h1>
                                    <p className="text-xl text-slate-600 mt-1 font-medium">{job.company_name}</p>
                                </div>
                                <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide ${job.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {job.status === 'open' ? 'ACTIVE' : 'CLOSED'}
                                </span>
                            </div>

                            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-6 border-t pt-6">
                                <div>
                                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Package</span>
                                    <span className="block text-lg font-semibold text-slate-800">{job.package}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Location</span>
                                    <span className="block text-lg font-semibold text-slate-800">{job.location || 'N/A'}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Deadline</span>
                                    <span className="block text-lg font-semibold text-slate-800">{new Date(job.deadline).toLocaleDateString()}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Links</span>
                                    {job.website_url && <a href={job.website_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline font-medium">Company Website ↗</a>}
                                </div>
                            </div>
                        </div>

                        {/* 2. Offer Action Card (CONDITIONAL) */}
                        {application?.status === 'OFFER_RECEIVED' && (
                            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-8 shadow-sm">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="p-3 bg-green-100 text-green-700 rounded-full">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-green-900">Congratulations! You have an Offer.</h3>
                                        <p className="text-green-700">You have been selected for the role of <strong>{job.title}</strong>.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4 mt-6">
                                    <button 
                                        onClick={() => handleOfferResponse('ACCEPT')}
                                        disabled={actionLoading}
                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition shadow-sm disabled:opacity-50"
                                    >
                                        {actionLoading ? 'Processing...' : 'Accept Offer'}
                                    </button>
                                    <button 
                                        onClick={() => handleOfferResponse('REJECT')}
                                        disabled={actionLoading}
                                        className="flex-1 bg-white border border-red-200 text-red-600 hover:bg-red-50 font-bold py-3 px-6 rounded-lg transition shadow-sm disabled:opacity-50"
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        )}

                        {application?.status === 'OFFER_ACCEPTED' && (
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 flex items-center gap-4">
                                <div className="text-4xl">🎉</div>
                                <div>
                                    <h3 className="text-lg font-bold text-blue-900">Offer Accepted!</h3>
                                    <p className="text-blue-700">You have successfully accepted this offer. The recruiter has been notified.</p>
                                </div>
                            </div>
                        )}

                         {application?.status === 'OFFER_REJECTED' && (
                            <div className="bg-slate-100 border border-slate-200 rounded-xl p-6 text-center text-slate-600">
                                <p>You have <strong>declined</strong> this offer.</p>
                            </div>
                        )}

                        {/* 3. Description & Requirements */}
                        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
                            <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">Job Description</h3>
                            <p className="text-slate-600 whitespace-pre-line leading-relaxed mb-8">{job.description}</p>
                            
                            <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">Requirements</h3>
                            <ul className="list-disc pl-5 text-slate-600 space-y-2">
                                {Array.isArray(job.requirements) 
                                    ? job.requirements.map((req, i) => <li key={i}>{req}</li>)
                                    : job.requirements?.split(',').map((req, i) => <li key={i}>{req.trim()}</li>)
                                }
                            </ul>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Timeline & Status */}
                    <div className="space-y-6">
                        
                        {/* Status Card (If Applied) */}
                        {application && (
                            <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">My Application Status</h4>
                                <div className="text-2xl font-bold text-blue-600 mb-1">{application.status}</div>
                                <p className="text-xs text-slate-500">Applied on {new Date(application.applied_on).toLocaleDateString()}</p>
                            </div>
                        )}

                        {/* Timeline Component */}
                        <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>
                                Recruitment Schedule
                            </h3>
                            
                            {timeline && timeline.length > 0 ? (
                                <div className="relative border-l-2 border-slate-100 ml-3 space-y-8 pb-2">
                                    {timeline.map((round, index) => (
                                        <div key={index} className="relative pl-8 group">
                                            {/* Timeline Dot */}
                                            <span className={`absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 border-white shadow-sm transition-colors 
                                                ${round.status === 'COMPLETED' ? 'bg-green-500' : 'bg-blue-500 group-hover:bg-blue-600'}`}>
                                            </span>

                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{round.round_name}</span>
                                                <span className="text-xs text-slate-500 font-medium mt-1">
                                                    {new Date(round.round_date).toLocaleDateString()} 
                                                    {round.round_time && ` • ${round.round_time}`}
                                                </span>
                                                
                                                {/* Venue */}
                                                {round.venue && (
                                                    <div className="mt-2 text-xs bg-slate-50 p-2 rounded text-slate-600 border border-slate-100 inline-block w-fit">
                                                       📍 {round.venue}
                                                    </div>
                                                )}
                                                
                                                {/* Round Status */}
                                                <div className="mt-2">
                                                    <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded font-bold
                                                        ${round.status === 'COMPLETED' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>
                                                        {round.status}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-slate-400 text-sm text-center italic py-4">No schedule uploaded yet.</p>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default StudentJobDetails;