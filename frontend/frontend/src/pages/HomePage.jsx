import React, { useState } from 'react';
import { Link } from 'react-router-dom';

// Helper component for star ratings
const StarRating = ({ rating = 5 }) => (
  <div className="flex text-yellow-400">
    {[...Array(rating)].map((_, i) => (
      <svg key={i} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
);

function HomePage(){
const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(1);

  const testimonials = [
    {
      name: "Priya Sharma",
      company: "Software Engineer at TechCorp",
      review: "CampusCore was a game-changer. The streamlined application process and direct access to top companies made my job search incredibly efficient. I landed my dream job before graduation!",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1288&auto=format&fit=crop"
    },
    {
      name: "Rohan Verma",
      company: "Data Analyst at FinSolutions",
      review: "The TPO was able to manage everything seamlessly through the portal. I got timely notifications, interview schedules, and could track my application status easily. Highly recommended!",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1287&auto=format&fit=crop"
    }
  ];

  const faqData = [
    { id: 1, question: "How do I create a student profile?", answer: "Simply click the 'Sign Up' button, choose the 'Student' role, and fill in your academic details, skills, and upload your resume. Your profile will be ready in minutes!" },
    { id: 2, question: "Is CampusCore free for students?", answer: "Yes! CampusCore is completely free for all students. Our goal is to empower you to find the best career opportunities without any cost." },
    { id: 3, question: "How can our company start recruiting?", answer: "Recruiters can sign up by choosing the 'Recruiter' role. After a quick verification by the college TPO, you can post jobs and search for candidates immediately." },
    { id: 4, question: "What analytics does the TPO dashboard provide?", answer: "The TPO dashboard offers comprehensive analytics, including placement percentages, company engagement rates, average salary packages, and detailed reports." },
    { id: 5, question: "How is my personal data protected?", answer: "We take data privacy very seriously. All personal data is encrypted and stored securely. We comply with modern data protection regulations to ensure your information is safe." }
  ];

  const toggleFaq = (id) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  return (
    <div className="relative">
      {/* Background and Glass Effect Layer - More visible effect */}
      <div className="fixed inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center" 
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1554147090-e1221a04a025?q=80&w=1470&auto=format&fit=crop)' }}
        ></div>
        <div className="absolute inset-0 bg-white/50 backdrop-blur-3xl"></div>
      </div>

      {/* Content Layer */}
      <div className="relative z-10">

        <main>
          <section id="home" className="min-h-[calc(100vh-80px)] flex items-center">
            <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
              <div className="md:w-1/2 text-center md:text-left">
                <h1 className="text-4xl md:text-6xl font-bold text-slate-900 leading-tight">
                  Your Bridge to a <span className="text-blue-600">Bright Career</span>
                </h1>
                <p className="mt-4 text-lg text-slate-700">
                  CampusCore streamlines the entire placement process, connecting talented students with top-tier companies. Your future starts here.
                </p>
                <div className="mt-8">
                  <Link to="/signup" className="inline-block px-8 py-3 text-white font-semibold bg-blue-600 rounded-full hover:bg-blue-700 transition-transform hover:scale-105 shadow-lg shadow-blue-500/20">Get Started Now</Link>
                </div>
              </div>
              <div className="md:w-1/2 w-full mt-10 md:mt-0">
                <div className="relative p-4 rounded-2xl bg-white/30 backdrop-blur-xl border border-white/40 shadow-2xl">
                  <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1470&auto=format&fit=crop" alt="Students collaborating" className="rounded-xl w-full" />
                  <div className="absolute -bottom-8 -left-8 w-48 h-auto bg-white/80 backdrop-blur-lg p-3 rounded-xl shadow-2xl border border-gray-200/50">
                      <p className="font-bold text-xs text-slate-800">New Opportunity</p>
                      <div className="flex items-center mt-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-full"></div>
                          <div className="ml-2">
                              <p className="font-semibold text-xs text-slate-700">TechCorp</p>
                              <p className="text-gray-500 text-xs">Software Engineer</p>
                          </div>
                      </div>
                       <div className="w-full h-1.5 bg-gray-200 rounded-full mt-2"><div className="w-3/4 h-1.5 bg-blue-500 rounded-full"></div></div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* New About Section */}
          <section id="about" className="py-20">
            <div className="container mx-auto px-6 text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Why CampusCore?</h2>
              <p className="mt-4 max-w-3xl mx-auto text-slate-700">
                CampusCore is an all-in-one platform designed to bridge the gap between academic institutions and the corporate world. We replace cumbersome manual processes with an intelligent, streamlined system that benefits students, placement officers, and recruiters alike. Our mission is to make campus recruitment more efficient, transparent, and successful for everyone involved.
              </p>
              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="p-8 rounded-xl bg-white/40 backdrop-blur-xl border border-white/20 shadow-lg">
                  <p className="text-5xl font-bold text-blue-600">300+</p>
                  <p className="mt-2 font-semibold text-slate-800">Placement Drives Supported</p>
                  <p className="mt-1 text-sm text-slate-600">Successfully managed over 300 placement drives, reducing administrative overhead.</p>
                </div>
                <div className="p-8 rounded-xl bg-white/40 backdrop-blur-xl border border-white/20 shadow-lg">
                  <p className="text-5xl font-bold text-blue-600">25%</p>
                  <p className="mt-2 font-semibold text-slate-800">Increase in Placements</p>
                   <p className="mt-1 text-sm text-slate-600">Colleges using our portal see an average 25% rise in successful student placements.</p>
                </div>
                <div className="p-8 rounded-xl bg-white/40 backdrop-blur-xl border border-white/20 shadow-lg">
                  <p className="text-5xl font-bold text-blue-600">80%</p>
                  <p className="mt-2 font-semibold text-slate-800">Reduction in Manual Work</p>
                  <p className="mt-1 text-sm text-slate-600">Automating tasks saves TPOs hundreds of hours, freeing them to focus on strategy.</p>
                </div>
              </div>
            </div>
          </section>

          <section id="features" className="py-20">
            <div className="container mx-auto px-6 text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900">A Platform for Everyone</h2>
              <p className="mt-2 text-slate-700">Tailored tools for every role in the placement ecosystem.</p>
              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="p-8 rounded-xl bg-white/40 backdrop-blur-xl border border-white/20 text-left shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 transform-gpu">
                  <div className="bg-blue-100 text-blue-600 rounded-full h-16 w-16 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor"><path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.342.117l8.688 4.344a1 1 0 001.146-.397l1-2A1 1 0 0015.153 9l-4.759-2.379a1 1 0 00-.998.052L4 9.252V13a1 1 0 001 1h8a1 1 0 001-1v-2.318a1 1 0 00-.5-1.84l-5.658-2.425a.998.998 0 01-.342-.117L2.344 3.92 9 1.152v2.742a1 1 0 001.05.996 1 1 0 00.95-.996V2.08z" /></svg></div>
                  <h3 className="text-xl font-bold mt-6 text-slate-900">For Students</h3>
                  <p className="mt-2 text-slate-700">Build a dynamic profile, discover exclusive job openings, and land your dream job with a single click.</p>
                </div>
                <div className="p-8 rounded-xl bg-white/40 backdrop-blur-xl border border-white/20 text-left shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 transform-gpu">
                  <div className="bg-indigo-100 text-indigo-600 rounded-full h-16 w-16 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg></div>
                  <h3 className="text-xl font-bold mt-6 text-slate-900">For TPOs</h3>
                  <p className="mt-2 text-slate-700">Manage student data, coordinate with companies, and view powerful placement analytics from one central dashboard.</p>
                </div>
                <div className="p-8 rounded-xl bg-white/40 backdrop-blur-xl border border-white/20 text-left shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 transform-gpu">
                  <div className="bg-emerald-100 text-emerald-600 rounded-full h-16 w-16 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg></div>
                  <h3 className="text-xl font-bold mt-6 text-slate-900">For Recruiters</h3>
                  <p className="mt-2 text-slate-700">Access a pool of skilled candidates, post job listings, and streamline your entire campus hiring process.</p>
                </div>
              </div>
            </div>
          </section>

          <section id="testimonials" className="py-20">
            <div className="container mx-auto px-6 text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Success Stories from Our Alumni</h2>
              <p className="mt-2 text-slate-700">See how CampusCore has impacted careers.</p>
              <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="p-8 rounded-xl bg-white/40 backdrop-blur-xl border border-white/20 text-left shadow-lg">
                    <StarRating />
                    <p className="mt-4 text-slate-800 italic">"{testimonial.review}"</p>
                    <div className="mt-6 flex items-center">
                      <img src={testimonial.image} alt={testimonial.name} className="w-12 h-12 rounded-full object-cover" />
                      <div className="ml-4">
                        <p className="font-bold text-slate-900">{testimonial.name}</p>
                        <p className="text-sm text-slate-600">{testimonial.company}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="faq" className="py-20">
            <div className="container mx-auto px-6">
              <h2 className="text-3xl md:text-4xl font-bold text-center text-slate-900">Frequently Asked Questions</h2>
              <div className="max-w-3xl mx-auto mt-12 space-y-4">
                {faqData.map((faq) => (
                  <div key={faq.id} className="bg-white/40 backdrop-blur-xl border border-white/20 rounded-lg shadow-md overflow-hidden">
                    <button onClick={() => toggleFaq(faq.id)} className="w-full flex justify-between items-center text-left p-5 font-semibold text-lg focus:outline-none text-slate-800">
                      <span>{faq.question}</span>
                      <svg className={`w-5 h-5 transition-transform transform ${openFaq === faq.id ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </button>
                    <div className={`transition-max-height duration-500 ease-in-out ${openFaq === faq.id ? 'max-h-96' : 'max-h-0'}`}>
                      <div className="p-5 pt-0 text-slate-700">{faq.answer}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>


      </div>
    </div>
  );
}
export default HomePage;