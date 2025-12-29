import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useNavigate } from "react-router-dom";
import * as XLSX from 'xlsx'; // Ensure xlsx is installed: npm install xlsx

// --- SVG Icons ---
const icons = {
  dashboard: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <rect width="7" height="9" x="3" y="3" rx="1"></rect>
      <rect width="7" height="5" x="14" y="3" rx="1"></rect>
      <rect width="7" height="9" x="14" y="12" rx="1"></rect>
      <rect width="7" height="5" x="3" y="16" rx="1"></rect>
    </svg>
  ),
  students: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  ),
  companies: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2"></rect>
      <path d="M9 22v-4h6v4"></path>
    </svg>
  ),
  approvals: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  ),
  logout: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  ),
  menu: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <line x1="3" y1="12" x2="21" y2="12"></line>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
  ),
  insights: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M3 3v18h18"></path>
      <path d="M7 14v-4"></path>
      <path d="M12 18v-8"></path>
      <path d="M17 12V8"></path>
    </svg>
  ),
  bell: (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
    </svg>
  )
};

// --- TPO Components ---

const TpoSidebar = ({ currentView, setView, isSidebarOpen, onLogout }) => (
  <aside
    className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white flex-col transform transition-transform duration-300 ease-in-out md:relative ${
      isSidebarOpen ? "translate-x-0" : "-translate-x-full"
    } md:translate-x-0 md:flex`}
  >
    <div className="flex items-center justify-center p-6 border-b border-slate-700">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-blue-400">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      </svg>
      <span className="ml-3 text-2xl font-bold">CampusCore</span>
    </div>
    <nav className="flex-1 p-4 space-y-2">
      {[
        { key: "dashboard", label: "Dashboard", icon: icons.dashboard },
        { key: "students", label: "Students", icon: icons.students },
        { key: "companies", label: "Companies", icon: icons.companies },
        { key: "approvals", label: "Approvals", icon: icons.approvals },
        { key: "insights", label: "Company Insights", icon: icons.insights },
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
          <span className="ml-4 font-medium">{item.label}</span>
        </a>
      ))}
    </nav>
    <div className="p-4 border-t border-slate-700">
      <button
        onClick={onLogout}
        className="flex items-center w-full px-4 py-2.5 rounded-lg text-slate-300 hover:bg-red-600 hover:text-white transition-colors duration-200"
      >
        {icons.logout}
        <span className="ml-4 font-medium">Logout</span>
      </button>
    </div>
  </aside>
);

const TpoHeader = ({ tpoName, notifications = [], toggleSidebar, onLogout }) => {
  const [panelOpen, setPanelOpen] = useState(false);
  const notificationRef = useRef(null);
  
  // Close panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setPanelOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Calculate unread (assuming backend sends 'is_read')
  const unreadCount = notifications.filter(n => !n.is_read).length;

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
          <h1 className="text-xl font-semibold text-slate-700">TPO Dashboard</h1>
        </div>
        <div className="flex items-center space-x-5">
           {/* Notification Bell */}
           <div className="relative" ref={notificationRef}>
            <button onClick={() => setPanelOpen(!panelOpen)} className="text-slate-500 hover:text-blue-600 relative">
              {icons.bell}
              {unreadCount > 0 && <span className="absolute top-0 right-0 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
            </button>
            {panelOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl overflow-hidden z-10 border border-gray-200">
                <div className="py-2 px-4 border-b font-semibold bg-gray-50">Notifications</div>
                <div className="divide-y max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map(n => (
                      <div key={n.id} className={`p-3 text-sm text-slate-600 hover:bg-blue-50 ${!n.is_read ? 'bg-blue-50 font-medium' : ''}`}>
                        <p className="text-slate-800 font-semibold text-xs">{n.title}</p>
                        <p>{n.message}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-sm text-slate-500 text-center">No notifications</div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center font-bold text-lg">
              {tpoName?.substring(0, 2).toUpperCase() || "TP"}
            </div>
            <div className="hidden md:block">
              <div className="font-semibold text-slate-900">{tpoName || "Loading..."}</div>
              <div className="text-sm text-slate-500">Placement Officer</div>
            </div>
            <button
              onClick={onLogout}
              className="text-slate-500 hover:text-red-600 hidden md:inline-block transition-colors"
            >
              {icons.logout}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

const TpoDashboardView = ({ dashboardStats }) => {
  if (!dashboardStats) {
    return (
      <div className="text-center p-8">Loading dashboard analytics...</div>
    );
  }

  const { itDepartmentStats, itYearOnYearPlacement } = dashboardStats;
  const { total, placed, unplaced } = itDepartmentStats;
  const pieData = [
    { name: "Placed", value: placed },
    { name: "Unplaced", value: unplaced },
  ];
  const COLORS = ["#3b82f6", "#ef4444"];

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-slate-900">
        Placement Analytics
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <p className="text-slate-500">Total Students</p>
          <p className="text-3xl font-bold text-slate-800">{total}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md">
          <p className="text-slate-500">Placed</p>
          <p className="text-3xl font-bold text-slate-800">{placed}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md">
          <p className="text-slate-500">Unplaced</p>
          <p className="text-3xl font-bold text-slate-800">{unplaced}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-lg font-semibold mb-4 text-slate-900">
            Year-on-Year Placements
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={itYearOnYearPlacement}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="placed" name="Students Placed" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-lg font-semibold mb-4 text-slate-900">
            Placement Status
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={110}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const StudentsView = ({ students }) => {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredStudents = students.filter((student) =>
    (student.name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (!selectedStudent && filteredStudents.length > 0) {
      setSelectedStudent(filteredStudents[0]);
    }
  }, [filteredStudents, selectedStudent]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[85vh]">
      <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-md flex flex-col">
        <h2 className="text-lg font-semibold mb-4 text-slate-900">
          Student List
        </h2>
        <input
          type="text"
          placeholder="Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 border rounded-lg mb-4 focus:ring-blue-500 focus:border-blue-500"
        />
        <div className="space-y-2 flex-1 overflow-y-auto">
          {filteredStudents.length > 0 ? (
            filteredStudents.map((student) => (
              <div
                key={student.id}
                onClick={() => setSelectedStudent(student)}
                className={`p-3 rounded-lg cursor-pointer ${
                  selectedStudent?.id === student.id
                    ? "bg-blue-100"
                    : "hover:bg-slate-50"
                }`}
              >
                <p className="font-semibold text-slate-800">{student.name}</p>
                <p className="text-sm text-slate-600">{student.course}</p>
              </div>
            ))
          ) : (
            <p className="text-slate-500 text-sm p-3">No students found.</p>
          )}
        </div>
      </div>
      <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md overflow-y-auto">
        {selectedStudent ? (
          <>
            <h2 className="text-xl font-bold text-slate-900 mb-1">
              {selectedStudent.name}
            </h2>
            <p className="text-slate-500 mb-6">{selectedStudent.grId}</p>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">Details</h3>
                <div className="text-slate-700 space-y-1 text-sm">
                  <p>
                    <strong>Email:</strong> {selectedStudent.email}
                  </p>
                  <p>
                    <strong>Phone:</strong> {selectedStudent.phone}
                  </p>
                  <p>
                    <strong>CGPA:</strong> {selectedStudent.cgpa}
                  </p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">
                  Technical Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(selectedStudent.skills || []).map((skill) => (
                    <span
                      key={skill}
                      className="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-1 rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">
                  Application Status
                </h3>
                <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                  {(selectedStudent.applications || []).map((app, index) => (
                    <li key={index}>
                      <strong>{app.company}:</strong> {app.status}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        ) : (
          <p className="text-slate-600">Select a student to see details.</p>
        )}
      </div>
    </div>
  );
};

const CompaniesView = ({ companies }) => {
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCompanies = companies.filter((company) =>
    (company.name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (!selectedCompany && filteredCompanies.length > 0) {
      setSelectedCompany(filteredCompanies[0]);
    }
  }, [filteredCompanies, selectedCompany]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[85vh]">
      <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-md flex flex-col">
        <h2 className="text-lg font-semibold mb-4 text-slate-900">
          Company List
        </h2>
        <input
          type="text"
          placeholder="Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 border rounded-lg mb-4 focus:ring-blue-500 focus:border-blue-500"
        />
        <div className="space-y-2 flex-1 overflow-y-auto">
          {filteredCompanies.length > 0 ? (
            filteredCompanies.map((company) => (
              <div
                key={company.id}
                onClick={() => setSelectedCompany(company)}
                className={`p-3 rounded-lg cursor-pointer ${
                  selectedCompany?.id === company.id
                    ? "bg-blue-100"
                    : "hover:bg-slate-50"
                }`}
              >
                <p className="font-semibold text-slate-800">{company.name}</p>
                <p className="text-sm text-slate-600">Hires: {company.hires}</p>
              </div>
            ))
          ) : (
            <p className="text-slate-500 text-sm p-3">No companies found.</p>
          )}
        </div>
      </div>
      <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md overflow-y-auto">
        {selectedCompany ? (
          <>
            <div className="flex items-start gap-4 mb-6">
              <div className="w-16 h-16 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center text-2xl font-bold">
                {selectedCompany.logo}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {selectedCompany.name}
                </h2>
                <p className="text-slate-600">{selectedCompany.description}</p>
              </div>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">
                  Placement Statistics
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <strong>Jobs Posted:</strong> {selectedCompany.jobsPosted}
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <strong>Total Hires:</strong> {selectedCompany.hires}
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">
                  Package Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div className="bg-green-50 p-3 rounded-lg text-center">
                    <p className="text-green-800">Highest</p>
                    <p className="font-bold text-lg text-green-900">
                      {selectedCompany.highestPackage}
                    </p>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg text-center">
                    <p className="text-blue-800">Average</p>
                    <p className="font-bold text-lg text-blue-900">
                      {selectedCompany.averagePackage}
                    </p>
                  </div>
                  <div className="bg-yellow-50 p-3 rounded-lg text-center">
                    <p className="text-yellow-800">Lowest</p>
                    <p className="font-bold text-lg text-yellow-900">
                      {selectedCompany.lowestPackage}
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">
                  Recent Job Openings
                </h3>
                <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
                  {(selectedCompany.recentJobs || []).map((job) => (
                    <li key={job}>{job}</li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        ) : (
          <p className="text-slate-600">Select a company to see details.</p>
        )}
      </div>
    </div>
  );
};

const ApprovalsView = ({
  jobRequests,
  resultRequests,
  onJobAction,
  onResultAction,
  handleExport,
}) => {
  const pendingJobRequests = jobRequests.filter(
    (j) => j.status === "pending_approval"
  );
  const pendingResultRequests = resultRequests.filter(
    (r) => r.status === "pending_approval"
  );

  return (
    <div className="space-y-8">
      {/* Job Approvals */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-lg font-semibold mb-4 text-slate-900">
          Pending Job Postings
        </h2>
        <div className="space-y-4">
          {pendingJobRequests.length > 0 ? (
            pendingJobRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 border rounded-lg flex justify-between items-center"
              >
                <div>
                  <p className="font-bold text-slate-800">{req.role}</p>
                  <p className="text-slate-600">{req.company}</p>
                  <p className="text-sm text-slate-500">
                    Received: {new Date(req.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onJobAction(req.id, "approved")}
                    className="bg-green-500 text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-green-600"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => onJobAction(req.id, "rejected")}
                    className="bg-red-500 text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-red-600"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-500">No pending job postings.</p>
          )}
        </div>
      </div>

      {/* Result Approvals */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-lg font-semibold mb-4 text-slate-900">
          Pending Placement Results
        </h2>
        <div className="space-y-4">
          {pendingResultRequests.length > 0 ? (
            pendingResultRequests.map((req) => (
              <div key={req.id} className="p-4 border rounded-lg">
                <div className="flex justify-between items-start mb-4 flex-wrap gap-y-2">
                  <div>
                    <p className="font-bold text-slate-800">{req.drive}</p>
                    <p className="text-slate-600">{req.company}</p>
                    <p className="text-sm text-slate-500">
                      Received: {new Date(req.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-col sm:flex-row">
                    <button
                      onClick={() => handleExport(req)}
                      className="bg-blue-600 text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-blue-700"
                    >
                      Download Result File
                    </button>
                    <button
                      onClick={() => onResultAction(req.id, "approved")}
                      className="bg-green-500 text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-green-600"
                    >
                      Approve & Notify
                    </button>
                    <button
                      onClick={() => onResultAction(req.id, "rejected")}
                      className="bg-red-500 text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-red-600"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-500">No pending results to approve.</p>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---
function TpoDashboard() {
  const [currentView, setCurrentView] = useState("dashboard");
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // --- State for API data ---
  const [tpoName, setTpoName] = useState("");
  const [dashboardStats, setDashboardStats] = useState(null);
  const [jobRequests, setJobRequests] = useState([]);
  const [resultRequests, setResultRequests] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [students, setStudents] = useState([]);
  const [notifications, setNotifications] = useState([]); // <--- NEW: Notification State

  // --- Loading and Error State ---
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // --- Data Fetching Function ---
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.allSettled([
        fetch(`/api/auth/me`, { credentials: "include" }),
        fetch(`/api/tpo/dashboard`, { credentials: "include" }),
        fetch(`/api/tpo/students`, { credentials: "include" }),
        fetch(`/api/tpo/companies`, { credentials: "include" }),
        fetch(`/api/tpo/approvals/jobs`, { credentials: "include" }),
        fetch(`/api/tpo/approvals/results`, { credentials: "include" }),
      ]);

      const [
        meResult,
        dashboardResult,
        studentsResult,
        companiesResult,
        jobsResult,
        resultsResult,
      ] = results;

      // 1. Check Auth
      if (meResult.status === "fulfilled" && meResult.value.ok) {
        const meData = await meResult.value.json();
        setTpoName(meData.full_name);
      } else {
        throw new Error("Not authorized. Redirecting to login.");
      }

      // 2. Get Dashboard Stats
      if (dashboardResult.status === "fulfilled" && dashboardResult.value.ok) {
        setDashboardStats(await dashboardResult.value.json());
      }

      // 3. Get Students
      if (studentsResult.status === "fulfilled" && studentsResult.value.ok) {
        setStudents((await studentsResult.value.json()).students || []);
      }

      // 4. Get Companies
      if (companiesResult.status === "fulfilled" && companiesResult.value.ok) {
        setCompanies((await companiesResult.value.json()).companies || []);
      }

      // 5. Get Job Approvals
      if (jobsResult.status === "fulfilled" && jobsResult.value.ok) {
        setJobRequests((await jobsResult.value.json()).jobs || []);
      }

      // 6. Get Result Approvals
      if (resultsResult.status === "fulfilled" && resultsResult.value.ok) {
        const data = (await resultsResult.value.json()).results || [];
        setResultRequests(data);
      }

      // 7. Get Notifications (New Fetch)
      /*fetch('/api/notifications', { credentials: 'include' })
          .then(res => res.json())
          .then(data => setNotifications(data.notifications || []))
          .catch(err => console.error("Notification Error:", err));
      */
      setNotifications([]);

    } catch (err) {
      console.error(err);
      setError(err.message);
      if (err.message.includes("authorized")) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // --- Fetch data on load ---
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // --- Logout Handler ---
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      navigate("/login"); 
    }
  };

  // --- Job Action Handler ---
  const onJobAction = async (id, status) => {
    try {
      const res = await fetch(
        `/api/tpo/approvals/jobs/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status }), // 'approved' or 'rejected'
        }
      );
      if (!res.ok) throw new Error("Failed to update job status");
      // Refresh all data
      fetchAllData();
    } catch (err) {
      console.error(err);
      alert(`Error: ${err.message}`);
    }
  };

  // --- Result Action Handler ---
  const onResultAction = async (id, status) => {
    try {
      const res = await fetch(
        `/api/tpo/approvals/results/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status }), 
        }
      );
      if (!res.ok) throw new Error("Failed to update result status");
      // Refresh all data
      fetchAllData();
    } catch (err) {
      console.error(err);
      alert(`Error: ${err.message}`);
    }
  };

  // --- Export Handler ---
  const handleExport = (resultData) => {
    if (resultData.results_file_url) {
      // Create a direct link to the file on the backend
      const link = document.createElement('a');
      link.href = resultData.results_file_url;
      link.setAttribute('download', ''); // Force download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert("No results file available.");
    }
  };

  const renderView = () => {
    if (loading) {
      return (
        <div className="p-8 text-center text-slate-500">
          Loading TPO dashboard...
        </div>
      );
    }
    if (error) {
      return (
        <div className="p-8 text-center text-red-600">
          Error loading data: {error}
        </div>
      );
    }

    switch (currentView) {
      case "students":
        return <StudentsView students={students} />;
      case "companies":
        return <CompaniesView companies={companies} />;
      case "approvals":
        return (
          <ApprovalsView
            jobRequests={jobRequests}
            resultRequests={resultRequests}
            onJobAction={onJobAction}
            onResultAction={onResultAction}
            handleExport={handleExport}
          />
        );
      case "insights":
        return (
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-bold">Company Insights</h2>
            <p className="text-slate-600 mt-3">
              Aggregated view: total companies <strong>{companies.length}</strong>.
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {companies.map((c) => (
                <div key={c.id} className="p-3 border rounded-lg">
                  <div className="font-semibold">{c.name}</div>
                  <div className="text-sm text-slate-500">
                    Avg: {c.averagePackage} • Jobs: {c.jobsPosted}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case "dashboard":
      default:
        return <TpoDashboardView dashboardStats={dashboardStats} />;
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
        <TpoSidebar
          currentView={currentView}
          setView={setCurrentView}
          isSidebarOpen={isSidebarOpen}
          onLogout={handleLogout}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <TpoHeader
            tpoName={tpoName}
            notifications={notifications} // Pass real notifications
            toggleSidebar={() => setSidebarOpen((prev) => !prev)}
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

export default TpoDashboard;