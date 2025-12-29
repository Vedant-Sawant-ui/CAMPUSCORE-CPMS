import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

// --- MODIFICATION: All 'mockData' has been removed ---

// --- SVG Icons ---
// ... (icons remain the same)
const icons = {
  dashboard: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
    >
      <rect width="7" height="9" x="3" y="3" rx="1"></rect>
      <rect width="7" height="5" x="14" y="3" rx="1"></rect>
      <rect width="7" height="9" x="14" y="12" rx="1"></rect>
      <rect width="7" height="5" x="3" y="16" rx="1"></rect>
    </svg>
  ),
  postJob: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path>
      <path d="M14 2v4a2 2 0 0 0 2 2h4"></path>
      <path d="M12 18v-6"></path>
      <path d="M9 15h6"></path>
    </svg>
  ),
  applicants: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
      <circle cx="9" cy="7" r="4"></circle>
      <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
  ),
  upload: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="17 8 12 3 7 8"></polyline>
      <line x1="12" y1="3" x2="12" y2="15"></line>
    </svg>
  ),
  logout: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-6 h-6"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  ),
  bell: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-6 h-6"
    >
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
    </svg>
  ),
  menu: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-6 h-6"
    >
      <line x1="3" y1="12" x2="21" y2="12"></line>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
  ),
};
// --- Components ---

const Header = ({ recruiter, notifications, toggleSidebar, onLogout }) => {
  const [panelOpen, setPanelOpen] = useState(false);
  const notificationRef = useRef(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setPanelOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20">
      <div className="flex items-center justify-between p-4 h-16 glass-navbar">
        <button
          onClick={toggleSidebar}
          className="md:hidden text-slate-600 hover:text-blue-600"
        >
          {icons.menu}
        </button>
        <div className="hidden md:block">
          <h1 className="text-xl font-semibold text-slate-700">
            {recruiter?.company || "Company"}
          </h1>
        </div>
        <div className="flex items-center space-x-5">
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setPanelOpen(!panelOpen)}
              className="text-slate-500 hover:text-blue-600 relative"
            >
              {icons.bell}
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>
              )}
            </button>
            {panelOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl overflow-hidden z-10">
                <div className="py-2 px-4 border-b font-semibold">
                  Notifications
                </div>
                <div className="divide-y max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-4 text-sm text-slate-600 ${
                          !n.read ? "bg-blue-50" : ""
                        }`}
                      >
                        {n.message}
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-sm text-slate-500 text-center">
                      No notifications
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center font-bold text-lg">
              {recruiter?.logo || "CO"}
            </div>
            <div className="hidden md:block">
              <div className="font-semibold text-slate-900">
                {recruiter?.name || "Recruiter"}
              </div>
              <div className="text-sm text-slate-500">Recruiter</div>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="text-slate-500 hover:text-blue-600"
          >
            {icons.logout}
          </button>
        </div>
      </div>
    </header>
  );
};

const Sidebar = ({ currentView, setView, isSidebarOpen }) => (
  <aside
    className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-800 text-white flex flex-col transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
      isSidebarOpen ? "translate-x-0" : "-translate-x-full"
    }`}
  >
    <div className="flex items-center justify-center p-6 border-b border-slate-700">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-8 h-8 text-blue-400"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      </svg>
      <span className="ml-3 text-2xl font-bold">CampusCore</span>
    </div>
    <nav className="flex-1 p-4 space-y-2">
      {[
        { key: "dashboard", label: "Dashboard", icon: icons.dashboard },
        { key: "postJob", label: "Post Job Openings", icon: icons.postJob },
        { key: "applicants", label: "View Applicants", icon: icons.applicants },
        { key: "upload", label: "Upload Results", icon: icons.upload },
      ].map((item) => (
        <a
          key={item.key}
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setView(item.key);
          }}
          className={`sidebar-link flex items-center px-4 py-2.5 rounded-lg transition-colors duration-200 hover:bg-blue-600 ${
            currentView === item.key ? "active" : ""
          }`}
        >
          {item.icon}
          <span className="ml-4 font-medium capitalize">{item.label}</span>
        </a>
      ))}
    </nav>
  </aside>
);

const DashboardView = ({ jobs }) => {
  // --- 1. NEW: State for Announcement Form ---
  const [announcement, setAnnouncement] = useState({ title: '', message: '' });

  // --- 2. EXISTING: Calculate stats from props ---
  const activeJobs = jobs.filter(
    (j) => j.status === "active" || j.status === "open"
  ).length;
  const totalApplicants = jobs.reduce(
    (sum, job) => sum + (job.applicantCount || 0),
    0
  );

  // --- 3. NEW: Post Announcement Handler ---
  const postAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(announcement)
      });
      
      if (res.ok) {
        alert("Announcement Posted Successfully!");
        setAnnouncement({ title: '', message: '' }); // Clear form
      } else {
        alert("Failed to post announcement.");
      }
    } catch (err) { 
      console.error(err);
      alert("Server Error");
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Recruiter Overview</h1>
      
      {/* Existing Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
          <p className="text-slate-500 font-semibold">Active Job Drives</p>
          <p className="text-3xl font-bold text-slate-800 mt-2">{activeJobs}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
          <p className="text-slate-500 font-semibold">Total Applicants (All Drives)</p>
          <p className="text-3xl font-bold text-slate-800 mt-2">{totalApplicants}</p>
        </div>
      </div>

      {/* --- 4. NEW: ANNOUNCEMENT FORM SECTION --- */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-2">📢 Post Global Announcement</h3>
        <p className="text-sm text-slate-500 mb-4">Send updates to all students (e.g., Interview schedules, Delays).</p>
        
        <form onSubmit={postAnnouncement} className="flex flex-col gap-4">
          <input 
            type="text" 
            placeholder="Title (e.g., Interview Schedule Update)" 
            className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={announcement.title}
            onChange={e => setAnnouncement({...announcement, title: e.target.value})}
            required
          />
          <textarea 
            placeholder="Message to all students..." 
            className="p-3 border rounded-lg h-24 focus:ring-2 focus:ring-blue-500 outline-none"
            value={announcement.message}
            onChange={e => setAnnouncement({...announcement, message: e.target.value})}
            required
          ></textarea>
          <button type="submit" className="bg-slate-800 text-white py-2 px-6 rounded-lg font-semibold hover:bg-slate-900 w-fit shadow-sm">
            Post Update
          </button>
        </form>
      </div>

    </div>
  );
};

// ==========================================
// UPDATED JOB POSTINGS VIEW
// ==========================================
const JobPostingsView = ({ jobs, onCreateJob, onConclude }) => {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  // --- 1. COLLECTIVE SKILLS DATA (Unified List) ---
  // This includes Technical, Soft Skills, Ethics, etc. as requested.
  const COLLECTIVE_SKILLS = [
    // Soft Skills / Etiquette
    "Communication Skills",
    "Teamwork",
    "Problem Solving",
    "Time Management",
    "Work Ethics",
    "Networking",
    "Leadership",
    "Adaptability",
    "Critical Thinking",
    // Technical / Engineering
    "Java",
    "Python",
    "C++",
    "JavaScript",
    "React.js",
    "Node.js",
    "SQL",
    "MongoDB",
    "Data Structures",
    "Algorithms",
    "Machine Learning",
    "AWS",
    "Docker",
    "Git",
    // Business / Other
    "Project Management",
    "Public Speaking",
    "Digital Marketing",
    "Excel",
  ];

  // --- State for Form Fields ---
  const [rounds, setRounds] = useState([
    { name: "Aptitude Test", date: "", venue: "Online" },
  ]);

  // --- 2. NEW: Requirements State (Array of Strings) ---
  const [requirementsList, setRequirementsList] = useState([]);
  const [reqInput, setReqInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  // --- Round Handlers ---
  const handleRoundChange = (index, field, value) => {
    const newRounds = [...rounds];
    newRounds[index][field] = value;
    setRounds(newRounds);
  };
  const addRound = () =>
    setRounds([...rounds, { name: "", date: "", venue: "" }]);
  const removeRound = (index) => {
    if (rounds.length === 1) return;
    setRounds(rounds.filter((_, i) => i !== index));
  };

  // --- 3. NEW: Requirement Tag Handlers ---
  const handleReqInputChange = (e) => {
    const value = e.target.value;
    setReqInput(value);
    if (value.length > 0) {
      const filtered = COLLECTIVE_SKILLS.filter(
        (skill) =>
          skill.toLowerCase().includes(value.toLowerCase()) &&
          !requirementsList.includes(skill)
      );
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const addRequirement = (skill) => {
    if (skill && !requirementsList.includes(skill)) {
      setRequirementsList([...requirementsList, skill]);
      setReqInput("");
      setSuggestions([]);
    }
  };

  const handleReqKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // Allow adding custom skills not in the list
      if (reqInput.trim()) {
        addRequirement(reqInput.trim());
      }
    }
  };

  const removeRequirement = (skillToRemove) => {
    setRequirementsList(
      requirementsList.filter((skill) => skill !== skillToRemove)
    );
  };

  // --- Submit Handler ---
  const handleCreateJob = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);

    const newJob = {
      title: formData.get("title"),
      package: formData.get("package"),
      deadline: formData.get("deadline"),
      description: formData.get("description"),
      requirements: requirementsList, // <--- Send the Array directly
      rounds: rounds,
    };

    const success = await onCreateJob(newJob);
    if (success) {
      e.target.reset();
      setRounds([{ name: "Aptitude Test", date: "", venue: "Online" }]);
      setRequirementsList([]); // Reset tags
      setShowForm(false);
    }
    setLoading(false);
  };

  const handleConclude = async (jobId) => {
    if (window.confirm("Are you sure you want to conclude this job drive?")) {
      await onConclude(jobId);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Manage Job Postings
          </h1>
          <p className="text-slate-500">
            Create new drives and manage existing ones.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          {showForm ? "Cancel" : "Create New Job"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
          <h2 className="text-lg font-semibold mb-4 text-slate-900">
            New Job Drive Form
          </h2>
          <form onSubmit={handleCreateJob} className="space-y-6">
            {/* Basic Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                name="title"
                type="text"
                placeholder="Job Title"
                required
                className="w-full px-4 py-2 bg-slate-50 border rounded-lg"
              />
              <input
                name="package"
                type="text"
                placeholder="Package (e.g., 5.0 LPA)"
                required
                className="w-full px-4 py-2 bg-slate-50 border rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                name="deadline"
                type="date"
                required
                className="w-full px-4 py-2 bg-slate-50 border rounded-lg"
              />
            </div>

            <textarea
              name="description"
              placeholder="Job Description"
              required
              className="w-full px-4 py-2 bg-slate-50 border rounded-lg h-24"
            ></textarea>

            {/* --- 4. NEW: Requirements (Tag Input) --- */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Requirements & Skills
              </label>

              {/* Selected Tags */}
              <div className="flex flex-wrap gap-2 mb-3">
                {requirementsList.map((req, index) => (
                  <span
                    key={index}
                    className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2"
                  >
                    {req}
                    <button
                      type="button"
                      onClick={() => removeRequirement(req)}
                      className="hover:text-red-500 font-bold"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              {/* Input Field with Suggestions */}
              <div className="relative">
                <input
                  type="text"
                  value={reqInput}
                  onChange={handleReqInputChange}
                  onKeyDown={handleReqKeyDown}
                  placeholder="Type skill and press Enter (e.g., 'Communication', 'Java')"
                  className="w-full px-4 py-2 bg-slate-50 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                {/* Suggestions Dropdown */}
                {suggestions.length > 0 && (
                  <div className="absolute z-10 w-full bg-white border border-slate-200 mt-1 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                    {suggestions.map((skill, index) => (
                      <div
                        key={index}
                        onClick={() => addRequirement(skill)}
                        className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-slate-700"
                      >
                        {skill}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Timeline Section */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-slate-700">
                  Recruitment Schedule
                </h3>
                <button
                  type="button"
                  onClick={addRound}
                  className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-bold hover:bg-blue-200"
                >
                  + Add Round
                </button>
              </div>
              <div className="space-y-3">
                {rounds.map((round, index) => (
                  <div
                    key={index}
                    className="flex flex-col md:flex-row gap-2 items-end bg-white p-3 rounded border"
                  >
                    <div className="flex-1 w-full">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">
                        Round Name
                      </label>
                      <input
                        type="text"
                        value={round.name}
                        onChange={(e) =>
                          handleRoundChange(index, "name", e.target.value)
                        }
                        className="w-full p-2 border rounded text-sm"
                        placeholder="e.g. Aptitude"
                        required
                      />
                    </div>
                    <div className="flex-1 w-full">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">
                        Date
                      </label>
                      <input
                        type="date"
                        value={round.date}
                        onChange={(e) =>
                          handleRoundChange(index, "date", e.target.value)
                        }
                        className="w-full p-2 border rounded text-sm"
                        required
                      />
                    </div>
                    <div className="flex-1 w-full">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">
                        Venue
                      </label>
                      <input
                        type="text"
                        value={round.venue}
                        onChange={(e) =>
                          handleRoundChange(index, "venue", e.target.value)
                        }
                        className="w-full p-2 border rounded text-sm"
                        placeholder="e.g. Lab 2"
                      />
                    </div>
                    {rounds.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRound(index)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 w-full md:w-auto"
            >
              {loading ? "Submitting..." : "Post Job Drive"}
            </button>
          </form>
        </div>
      )}

      {/* List Existing Jobs */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-lg font-semibold mb-4 text-slate-900">
          Existing Postings
        </h2>
        <div className="space-y-4">
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <div
                key={job.id}
                className="p-4 rounded-lg border flex flex-col md:flex-row justify-between items-start gap-4 hover:bg-slate-50 transition"
              >
                <div>
                  <h3 className="text-lg font-bold text-blue-700">
                    {job.title}
                  </h3>
                  <p className="text-slate-600 font-medium">
                    {job.package} • Deadline:{" "}
                    {new Date(job.deadline).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    {job.applicantCount || 0} Applicants
                  </p>
                  {/* Display Requirements as tags in list view too */}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {/* Handle if requirements are string (old data) or array (new data) */}
                    {Array.isArray(job.requirements)
                      ? job.requirements.map((req, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded"
                          >
                            {req}
                          </span>
                        ))
                      : typeof job.requirements === "string" &&
                        job.requirements.split(",").map((req, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded"
                          >
                            {req.trim()}
                          </span>
                        ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                      job.status === "active" || job.status === "open"
                        ? "bg-green-100 text-green-700"
                        : job.status === "pending_approval"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {job.status.replace("_", " ")}
                  </span>
                  <button
                    onClick={() => handleConclude(job.id)}
                    disabled={job.status === "closed"}
                    className={`bg-red-500 text-white px-4 py-1.5 text-sm rounded-lg font-semibold hover:bg-red-600 transition ${
                      job.status === "closed"
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                    }`}
                  >
                    Conclude
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-500 text-center py-4">
              No job postings found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// --- MODIFICATION: This component now fetches its own data ---
const ApplicantsView = ({ jobs }) => {
  // 1. Get first available job ID safely
  const [selectedJobId, setSelectedJobId] = useState(
    jobs.find((j) => j.status !== "pending_approval")?.id || ""
  );
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 2. Fetch applicants when job selection changes
  useEffect(() => {
    if (!selectedJobId) {
      setApplicants([]);
      return;
    }

    const fetchApplicants = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `/api/recruiter/jobs/${selectedJobId}/applicants`,
          {
            credentials: "include",
          }
        );
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || "Failed to fetch applicants");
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
  }, [selectedJobId]);

  // 3. Handle Status Change (Fixed to use UPPERCASE Enums)
  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const res = await fetch(
        `/api/recruiter/applicants/${applicationId}/status`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status: newStatus }), // Sending 'SHORTLISTED' or 'REJECTED'
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to update status");
      }

      // Update state locally
      setApplicants((prevApplicants) =>
        prevApplicants.map((app) =>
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
        <p className="text-slate-500">
          Review profiles and shortlist candidates for your job drives.
        </p>
      </div>

      {/* Job Selector */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
        <label
          htmlFor="job-select"
          className="block font-semibold text-slate-800 mb-2"
        >
          Select a Job Posting:
        </label>
        <select
          id="job-select"
          value={selectedJobId}
          onChange={(e) => setSelectedJobId(e.target.value)}
          className="w-full p-2.5 border rounded-lg bg-slate-50"
        >
          <option value="" disabled>
            -- Select a Job --
          </option>
          {jobs
            .filter((j) => j.status !== "pending_approval")
            .map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
        </select>
      </div>

      {/* Applicants List */}
      <div className="space-y-4">
        {loading && (
          <p className="text-slate-500 text-center p-4">
            Loading applicants...
          </p>
        )}
        {error && <p className="text-red-500 text-center p-4">{error}</p>}

        {!loading && !error && applicants.length > 0
          ? applicants.map((app) => (
              <div
                key={app.id}
                className="bg-white p-6 rounded-xl shadow-md border border-slate-200"
              >
                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {app.name}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {app.grId} • CGPA: {app.cgpa}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {(app.skills || []).map((s) => (
                        <span
                          key={s}
                          className="bg-slate-100 text-slate-700 text-xs font-medium px-2 py-1 rounded"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {/* Status Badge (Checking for Uppercase Enum) */}
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                        app.status === "SHORTLISTED" ||
                        app.status === "Shortlisted"
                          ? "bg-green-100 text-green-700"
                          : app.status === "REJECTED" ||
                            app.status === "Rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {/* Display as Title Case (optional, for looks) */}
                      {app.status.toLowerCase().replace("_", " ")}
                    </span>
                    {/* ACTION BUTTONS */}
                    <div className="flex gap-2 mt-2">
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 bg-slate-100 text-sm rounded hover:bg-slate-200"
                      >
                        Resume
                      </a>

                      {/* 1. Shortlist Button (Only if Applied) */}
                      {app.status === "APPLIED" && (
                        <button
                          onClick={() =>
                            handleStatusChange(app.id, "SHORTLISTED")
                          }
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                        >
                          Shortlist
                        </button>
                      )}

                      {/* 2. EXTEND OFFER BUTTON (Only if Shortlisted) */}
                      {app.status === "SHORTLISTED" && (
                        <button
                          onClick={() =>
                            handleStatusChange(app.id, "OFFER_RECEIVED")
                          }
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 font-bold shadow-sm"
                        >
                          Extend Offer
                        </button>
                      )}

                      {/* 3. Reject Button */}
                      {app.status !== "REJECTED" &&
                        app.status !== "OFFER_ACCEPTED" && (
                          <button
                            onClick={() =>
                              handleStatusChange(app.id, "REJECTED")
                            }
                            className="px-3 py-1 bg-red-50 text-red-600 border border-red-200 text-sm rounded hover:bg-red-100"
                          >
                            Reject
                          </button>
                        )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          : !loading &&
            !error && (
              <div className="bg-white p-6 rounded-xl shadow-md text-slate-500 text-center border border-slate-200">
                No applicants found for this job yet.
              </div>
            )}
      </div>
    </div>
  );
};

const UploadResultsView = ({ jobs, onUpload }) => {
  const [file, setFile] = useState(null);
  // --- MODIFICATION: Set default state correctly ---
  const [jobId, setJobId] = useState(
    jobs.find((j) => j.status === "closed")?.id || ""
  );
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
    formData.append("jobId", jobId);
    formData.append("resultsFile", file); // 'resultsFile' matches recruiter.routes.js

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
        <h1 className="text-2xl font-bold text-slate-900">
          Upload Placement Results
        </h1>
        <p className="text-slate-500">
          Submit final results for TPO approval. Students will be notified once
          approved.
        </p>
      </div>
      <div className="bg-white p-8 rounded-xl shadow-md">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="job-drive-select"
              className="block font-semibold text-slate-800 mb-2 text-lg"
            >
              Select Job Drive
            </label>
            <select
              id="job-drive-select"
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
              required
              className="w-full p-3 border rounded-lg bg-slate-50 text-base"
            >
              <option value="" disabled>
                -- Select a concluded drive --
              </option>
              {/* --- MODIFICATION: Filter for 'closed' jobs --- */}
              {jobs
                .filter((j) => j.status === "closed")
                .map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="results-file"
              className="block font-semibold text-slate-800 mb-2 text-lg"
            >
              Upload Results File
            </label>
            <p className="text-sm text-slate-500 mb-2">
              Please upload results in Excel (.xlsx) or PDF (.pdf) format.
            </p>
            <input
              id="results-file"
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              accept=".xlsx, .xls, .pdf, .doc, .docx, .csv"
              required
              className="w-full text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200"
            />
          </div>
          <div className="border-t pt-6">
            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition text-base disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit to TPO"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Main App Component ---
function RecruiterDashboard() {
  const [currentView, setCurrentView] = useState("dashboard");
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
      const res = await fetch("/api/recruiter/dashboard", {
        credentials: "include",
      });
      if (res.status === 401 || res.status === 403) {
        navigate("/login");
        return;
      }
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to fetch dashboard data");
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
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout error", error);
    } finally {
      navigate("/login");
    }
  };

  // --- MODIFICATION: API Handlers to pass to children ---

  const handleCreateJob = async (jobData) => {
    try {
      // This API route is defined in 'recruiter.routes.js'
      const res = await fetch("/api/recruiter/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(jobData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create job");

      alert("Job posting submitted for approval!");
      // Add new job to state (it will have 'pending_approval' status)
      setJobs((prevJobs) => [data.job, ...prevJobs]);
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
        method: "PUT",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to conclude job");

      // Update job status in state
      setJobs((prevJobs) =>
        prevJobs.map((j) => (j.id === jobId ? data.job : j))
      );
      alert("Job drive concluded!");
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleUpload = async (formData) => {
    try {
      // This API route is defined in 'recruiter.routes.js'
      const res = await fetch("/api/recruiter/results/upload", {
        method: "POST",
        credentials: "include",
        body: formData, // No 'Content-Type' header, browser sets it for FormData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to upload results");

      alert("Results submitted to TPO for approval!");
      return true; // Signal success
    } catch (err) {
      alert(`Error: ${err.message}`);
      return false; // Signal failure
    }
  };

  // --- MODIFICATION: Render correct view based on state ---
  const renderView = () => {
    if (loading) {
      return (
        <div className="p-8 text-center text-slate-500">
          Loading Dashboard...
        </div>
      );
    }
    if (error) {
      return <div className="p-8 text-center text-red-600">Error: {error}</div>;
    }

    switch (currentView) {
      case "postJob":
        return (
          <JobPostingsView
            jobs={jobs}
            onCreateJob={handleCreateJob}
            onConclude={handleConclude}
          />
        );
      case "applicants":
        return <ApplicantsView jobs={jobs} />;
      case "upload":
        return <UploadResultsView jobs={jobs} onUpload={handleUpload} />;
      case "dashboard":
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
        <Sidebar
          currentView={currentView}
          setView={setCurrentView}
          isSidebarOpen={isSidebarOpen}
        />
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
