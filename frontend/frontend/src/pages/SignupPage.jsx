import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export const AuthIcon = () => (
    <div className="inline-block bg-blue-100 p-3 rounded-full mb-4">
        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 14l9-5-9-5-9 5 9 5z"></path><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222 4 2.222V20M1 12l4 2 4-2-4-2-4 2z"></path></svg>
    </div>
);
export const EyeIcon = ({ isVisible }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-500">
        {isVisible ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.243 4.243l-4.242-4.242" />
        ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
        )}
         <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

function SignupPage() {
    const [activeRole, setActiveRole] = useState('Student');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Form state
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [grNo, setGrNo] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // --- THIS FUNCTION HAS BEEN CORRECTED ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            setLoading(false);
            return;
        }

        const body = {
            fullName,
            email,
            password,
            role: activeRole,
            grId: activeRole === 'Student' ? grNo : undefined,
            companyName: activeRole === 'Recruiter' ? companyName : undefined,
        };

        try {
            const res = await fetch('http://localhost:5000/api/auth/register', { // <-- 1. CHANGED
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
                credentials: 'include' // <-- 2. ADDED
            });

            // --- 3. CHANGED: Check for error *before* parsing JSON ---
            if (!res.ok) {
                // Try to get error message from server
                let errorData;
                try {
                    errorData = await res.json();
                } catch (e) {
                    // Server returned non-JSON error (like a 404 HTML page)
                    throw new Error(`Server error: ${res.status} ${res.statusText}`);
                }
                throw new Error(errorData.message || 'Registration failed.');
            }

            const data = await res.json(); // Now it's safe to parse JSON

            setSuccess(data.message + " Redirecting to login...");

            setTimeout(() => {
                navigate('/login');
            }, 2000);

        } catch (err) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };
    // ------------------------------------------

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1554147090-e1221a04a025?q=80&w=1470&auto=format&fit=crop)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
            <div className="w-full max-w-md bg-white/20 backdrop-blur-3xl rounded-2xl shadow-2xl p-8 border border-white/40">
                 <div className="text-center mb-8">
                    <AuthIcon />
                    <h1 className="text-3xl font-bold text-slate-800">Join CampusCore</h1>
                    <p className="text-slate-600 mt-2">Create your account to get started</p>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-slate-200/60 p-1 rounded-lg mb-6">
                    {['Student', 'TPO', 'Recruiter'].map(role => (
                        <button key={role} onClick={() => setActiveRole(role)} className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${activeRole === role ? 'bg-white text-blue-600 shadow' : 'text-slate-600 hover:bg-white/50'}`}>
                            {role}
                        </button>
                    ))}
                </div>

                <form className="space-y-4" onSubmit={handleSubmit}>
                    <div>
                        <label className="block text-slate-700 font-medium mb-1">Full Name</label>
                        <input
                            type="text"
                            placeholder="Enter your full name"
                            className="w-full px-4 py-2 bg-white/50 border border-gray-300/50 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                            value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                    </div>
                    <div>
                        <label className="block text-slate-700 font-medium mb-1">Email Address</label>
                        <input
                            type="email"
                            placeholder="you@example.com"
                            className="w-full px-4 py-2 bg-white/50 border border-gray-300/50 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                            value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>

                    {activeRole === 'Student' && (
                        <div>
                            <label className="block text-slate-700 font-medium mb-1">GR Number (#)</label>
                            <input
                                type="text"
                                placeholder="Enter your GR Number"
                                className="w-full px-4 py-2 bg-white/50 border border-gray-300/50 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                                value={grNo} onChange={(e) => setGrNo(e.target.value)} required />
                        </div>
                    )}
                    {activeRole === 'Recruiter' && (
                        <div>
                            <label className="block text-slate-700 font-medium mb-1">Company Name</label>
                            <input
                                type="text"
                                placeholder="Enter your company name"
                                className="w-full px-4 py-2 bg-white/50 border border-gray-300/50 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                                value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
                        </div>
                    )}
                     {activeRole === 'TPO' && (
                         <div>{/* No extra input needed for TPO currently */}</div>
                     )}

                    <div>
                        <label className="block text-slate-700 font-medium mb-1">Create Password</label>
                         <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                className="w-full px-4 py-2 bg-white/50 border border-gray-300/50 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                                value={password} onChange={(e) => setPassword(e.target.value)} required />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                <EyeIcon isVisible={showPassword} />
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-slate-700 font-medium mb-1">Confirm Password</label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                className="w-full px-4 py-2 bg-white/50 border border-gray-300/50 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                                value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                             <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                <EyeIcon isVisible={showConfirmPassword} />
                            </button>
                        </div>
                    </div>

                    {error && <p className="text-red-600 bg-red-100 p-3 rounded-lg text-center">{error}</p>}
                    {success && <p className="text-green-600 bg-green-100 p-3 rounded-lg text-center">{success}</p>}

                    <div className="pt-4">
                        <button
                            type="submit"
                            className="w-full py-3 px-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={loading}>
                             {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </div>
                </form>

                <p className="text-center text-sm text-slate-600 mt-6">
                    Already have an account?{' '}
                    <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">Sign in here</Link>
                </p>
                <p className="text-center text-xs text-slate-500 mt-4">
                    <Link to="/" className="hover:text-blue-500">← Back to Home</Link>
                </p>
            </div>
        </div>
    );
}

export default SignupPage;