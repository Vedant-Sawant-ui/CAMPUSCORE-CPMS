import React from "react";
import { useState } from "react";
import { Link } from 'react-router-dom';

function Navbar() {
    const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
    return(
    <div>
    <header className="sticky top-0 z-50 border-b border-white/20 bg-white/60 backdrop-blur-lg">
          <div className="container mx-auto px-6 py-4 flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold text-blue-600">CampusCore</Link>
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#home" className="text-slate-700 hover:text-blue-600 transition-colors font-medium">Home</a>
              <a href="#about" className="text-slate-700 hover:text-blue-600 transition-colors font-medium">About</a>
              <a href="#features" className="text-slate-700 hover:text-blue-600 transition-colors font-medium">Features</a>
              <a href="#testimonials" className="text-slate-700 hover:text-blue-600 transition-colors font-medium">Testimonials</a>
              <a href="#faq" className="text-slate-700 hover:text-blue-600 transition-colors font-medium">FAQ</a>
            </nav>
            <div className="hidden md:flex items-center space-x-2">
              <Link to="/login" className="px-4 py-2 text-blue-600 font-semibold bg-white/70 border border-blue-200 rounded-full hover:bg-blue-600 hover:text-white transition-colors">Login</Link>
             <Link to="/signup" className="px-4 py-2 text-white font-semibold bg-blue-600 rounded-full border border-blue-600 hover:bg-white hover:text-blue-600 transition-colors">Sign Up</Link>
            </div>
            <button id="mobile-menu-btn" className="md:hidden" onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" /></svg>
            </button>
          </div>
          <div className={`${isMobileMenuOpen ? 'block' : 'hidden'} md:hidden px-6 pb-4 space-y-2`}>
              <a href="#home" className="block text-slate-700 hover:text-blue-600">Home</a>
              <a href="#about" className="block text-slate-700 hover:text-blue-600">About</a>
              <a href="#features" className="block text-slate-700 hover:text-blue-600">Features</a>
              <a href="#testimonials" className="block text-slate-700 hover:text-blue-600">Testimonials</a>
              <a href="#faq" className="block text-slate-700 hover:text-blue-600">FAQ</a>
              <div className="flex flex-col space-y-2 pt-2">
                 <Link to="/login" className="w-full py-2 text-blue-600 font-semibold bg-white/70 border border-blue-200 rounded-full hover:bg-white">Login</Link>
                 <Link to="/signuo" className="w-full py-2 text-white font-semibold bg-blue-600 rounded-full hover:bg-blue-700">Sign Up</Link>
              </div>
          </div>
        </header>
        </div>
        );
}
export default Navbar;