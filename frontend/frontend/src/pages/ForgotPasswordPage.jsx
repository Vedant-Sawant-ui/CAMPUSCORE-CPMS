import React from 'react';
import { Link } from 'react-router-dom';

export const AuthIcon = () => (
    <div className="inline-block bg-blue-100 p-3 rounded-full mb-4">
        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 14l9-5-9-5-9 5 9 5z"></path><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222 4 2.222V20M1 12l4 2 4-2-4-2-4 2z"></path></svg>
    </div>
);
function ForgotPasswordPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1554147090-e1221a04a025?q=80&w=1470&auto=format&fit=crop)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
            <div className="w-full max-w-md bg-white/20 backdrop-blur-3xl rounded-2xl shadow-2xl p-8 border border-white/40">
                <div className="text-center mb-8">
                     <div className="inline-block bg-blue-100 p-3 rounded-full mb-4">
                        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800">Reset Password</h1>
                    <p className="text-slate-600 mt-2">No worries, we'll send you reset instructions.</p>
                </div>
                <form className="space-y-6">
                    <div>
                        <label className="block text-slate-700 font-medium mb-2">Email Address</label>
                        <input type="email" placeholder="you@example.com" className="w-full px-4 py-3 bg-white/50 border border-gray-300/50 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition" />
                    </div>
                    <div>
                        <button type="submit" className="w-full py-3 px-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-transform hover:scale-105">Send Reset Link</button>
                    </div>
                </form>
                <p className="text-center text-sm text-slate-600 mt-8">
                    <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">← Back to Login</Link>
                </p>
            </div>
        </div>
    );
}

export default ForgotPasswordPage;