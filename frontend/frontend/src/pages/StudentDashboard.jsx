import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";

// --- ICONS ---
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
  profile: (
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
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  ),
  jobs: (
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
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2"></rect>
      <path d="M9 22v-4h6v4"></path>
      <path d="M8 6h.01"></path>
      <path d="M16 6h.01"></path>
      <path d="M12 6h.01"></path>
      <path d="M12 10h.01"></path>
      <path d="M12 14h.01"></path>
      <path d="M16 10h.01"></path>
      <path d="M8 10h.01"></path>
      <path d="M8 14h.01"></path>
      <path d="M16 14h.01"></path>
    </svg>
  ),
  applications: (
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
      <path d="m10 12-2 2 2 2"></path>
      <path d="m14 16 2-2-2-2"></path>
    </svg>
  ),
  announcements: (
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
      <path d="M3 11.612a4.5 4.5 0 0 1 0-7.224L5 2l10 4.588v7.824L5 19l-2-2.388Z"></path>
      <path d="M15 8a4.5 4.5 0 0 1 0 9"></path>
      <path d="M18 6a9 9 0 0 1 0 13"></path>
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
  save: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="w-5 h-5 mr-1"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 12.75l6 6 9-13.5"
      />
    </svg>
  ),
  upload: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="w-5 h-5 mr-1"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
      />
    </svg>
  ),
  trash: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="w-4 h-4"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
      />
    </svg>
  ),
};

// --- HEADER ---
const Header = ({
  studentName,
  notifications = [],
  unreadCount = 0,
  toggleSidebar,
  onLogout,
}) => {
  const [panelOpen, setPanelOpen] = useState(false);
  const notificationRef = useRef(null);
  // Use optional chaining and default to 'S'
  const initials = studentName
    ? studentName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "S";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      )
        setPanelOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [notificationRef]);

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
            Welcome back, {studentName || "Student"}!
          </h1>
        </div>
        <div className="flex items-center space-x-5">
          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setPanelOpen(!panelOpen)}
              className="text-slate-500 hover:text-blue-600 relative"
            >
              {icons.bell}{" "}
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>
              )}
            </button>
            {panelOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl overflow-hidden z-10 border border-slate-200">
                {" "}
                <div className="py-2 px-4 border-b font-semibold text-slate-700">
                  Notifications
                </div>{" "}
                <div className="divide-y max-h-80 overflow-y-auto">
                  {" "}
                  {notifications.length > 0 ? (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className="p-3 border-b text-sm text-slate-600"
                      >
                        {notif.message}
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-sm text-slate-500 text-center">
                      No new notifications
                    </div>
                  )}{" "}
                </div>{" "}
              </div>
            )}
          </div>
          {/* Profile */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center font-bold text-lg border-2 border-white shadow-sm">
              {initials}
            </div>
            <div className="hidden md:block">
              <div className="font-semibold text-slate-900">
                {studentName || "Student"}
              </div>
              <div className="text-xs text-slate-500 uppercase">Student</div>
            </div>
            <button
              onClick={onLogout}
              className="ml-2 p-2 text-slate-500 hover:text-red-600 transition-colors"
              title="Logout"
            >
              {icons.logout}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

// --- SIDEBAR ---
const Sidebar = ({ currentView, setView, isSidebarOpen }) => (
  <aside
    className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-800 text-white flex flex-col transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
      isSidebarOpen ? "translate-x-0" : "-translate-x-full"
    } shadow-lg`}
  >
    {" "}
    <div className="flex items-center justify-center p-6 border-b border-slate-700">
      {" "}
      <span className="ml-3 text-2xl font-bold">CampusCore</span>{" "}
    </div>{" "}
    <nav className="flex-1 p-4 space-y-2">
      {" "}
      {["dashboard", "profile", "jobs", "applications", "announcements"].map(
        (view) => (
          <a
            key={view}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setView(view);
            }}
            className={`sidebar-link flex items-center px-4 py-2.5 rounded-lg transition-colors duration-200 hover:bg-blue-700 hover:text-white ${
              currentView === view
                ? "active bg-blue-600 text-white shadow-md"
                : "text-slate-300"
            }`}
          >
            {" "}
            {React.cloneElement(icons[view], {
              className: "w-5 h-5 flex-shrink-0",
            })}{" "}
            <span className="ml-4 font-medium">
              {view === "jobs"
                ? "Job Openings"
                : view === "applications"
                ? "My Applications"
                : view.charAt(0).toUpperCase() + view.slice(1)}
            </span>{" "}
          </a>
        )
      )}{" "}
    </nav>{" "}
  </aside>
);

// --- REUSABLE COMPONENTS ---
const ProfileField = ({
  label,
  name,
  value,
  isEditing,
  children,
  className = "",
  required = false,
  type = "text",
  component = "input",
  options = [],
  onChange,
  pattern,
  title,
  min,
  max,
}) => (
  <div className={className}>
    <label className="block text-sm font-medium text-slate-700 mb-1">
      {label}
      {required && "*"}
    </label>
    {isEditing ? (
      React.createElement(component, {
        ...(component === "input" && type ? { type } : {}),
        name: name,
        value: value || "",
        onChange: onChange,
        className:
          component === "textarea"
            ? "form-textarea"
            : component === "select"
            ? "form-select"
            : "form-input",
        required: required,
        pattern: pattern,
        title: title,
        min: min,
        max: max,
        children:
          component === "select" ? (
            <>
              <option value="" disabled>{`Select ${label.replace(
                "*",
                ""
              )}`}</option>
              {options.map((opt) => (
                <option
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                >
                  {opt.label}
                </option>
              ))}
            </>
          ) : undefined,
      })
    ) : (
      <p className={`form-display ${!value ? "text-slate-400 italic" : ""}`}>
        {value || (required ? "N/A" : "-")}
      </p>
    )}
  </div>
);

const SkillsInput = ({ skills = [], setSkills }) => {
  const [inputValue, setInputValue] = React.useState("");
  const addSkill = () => {
    const trimmed = inputValue.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
    }
    setInputValue("");
  };
  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {" "}
        {skills.map((skill) => (
          <span
            key={skill}
            className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full flex items-center gap-1 text-sm"
          >
            {" "}
            {skill}{" "}
            <button
              type="button"
              onClick={() => removeSkill(skill)}
              className="font-bold"
            >
              ×
            </button>{" "}
          </span>
        ))}{" "}
      </div>
      <div className="flex gap-2">
        {" "}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addSkill();
            }
          }}
          placeholder="Type a skill and press Enter"
          className="form-input flex-1 text-sm"
        />{" "}
        <button
          type="button"
          onClick={addSkill}
          className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 text-sm"
        >
          {" "}
          + Add{" "}
        </button>{" "}
      </div>
    </div>
  );
};

// --- QUALIFICATIONS SECTION ---
const QualificationsSection = ({
  qualifications,
  isEditing,
  onUpdate,
  setError,
}) => {
  const [localQuals, setLocalQuals] = useState(qualifications || []);
  const [newQual, setNewQual] = useState({
    level: "",
    board_university: "",
    score_type: "Percentage",
    score: "",
    year_of_passing: "",
    school_college_name: "",
  });

  useEffect(() => {
    setLocalQuals(qualifications || []);
  }, [qualifications]);

  const handleAddQual = async (e) => {
    e.preventDefault();
    // Validation Checks
    if (!/^\d{4}$/.test(newQual.year_of_passing)) {
      setError("Year of passing must be a 4-digit year.");
      return;
    }
    const scoreVal = parseFloat(newQual.score);
    if (
      newQual.score_type === "Percentage" &&
      (scoreVal < 0 || scoreVal > 100)
    ) {
      setError("Percentage must be between 0 and 100.");
      return;
    }
    if (newQual.score_type === "CGPA" && (scoreVal < 0 || scoreVal > 10)) {
      setError("CGPA must be between 0 and 10.");
      return;
    }

    try {
      const res = await fetch(`/api/student/qualifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newQual),
      });
      if (!res.ok) throw new Error("Failed to add qualification");

      setNewQual({
        level: "",
        board_university: "",
        score_type: "Percentage",
        score: "",
        year_of_passing: "",
        school_college_name: "",
      });
      setError("");
      if (onUpdate) onUpdate();
    } catch (err) {
      setError("Error saving qualification: " + err.message);
    }
  };

  const handleDeleteQual = async (id) => {
    try {
      await fetch(`/api/student/qualifications/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (onUpdate) onUpdate();
    } catch (e) {
      setError(e.message);
    }
  };

  if (!isEditing) {
    return (
      <div>
        {localQuals.length > 0 ? (
          <ul className="space-y-4">
            {localQuals.map((q) => (
              <li
                key={q.id || Math.random()}
                className="pb-4 border-b last:border-b-0"
              >
                <p className="font-bold text-slate-800">{q.level}</p>
                <p className="text-blue-600 font-semibold">
                  {q.school_college_name}
                </p>
                <p className="text-sm text-slate-500">
                  {q.board_university} • {q.year_of_passing}
                </p>
                <p className="text-slate-700 text-sm">
                  {q.score_type}: {q.score}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-slate-500 italic">
            No qualification data added yet.
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      {localQuals.map((q) => (
        <div
          key={q.id || Math.random()}
          className="flex justify-between items-center p-3 border rounded mb-2 bg-slate-50"
        >
          <p className="font-semibold text-sm">
            {q.level} - {q.school_college_name}
          </p>
          <button
            onClick={() => handleDeleteQual(q.id)}
            className="text-red-500 hover:text-red-700"
          >
            {icons.trash}
          </button>
        </div>
      ))}
      <form
        onSubmit={handleAddQual}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t"
      >
        <select
          value={newQual.level}
          onChange={(e) => setNewQual({ ...newQual, level: e.target.value })}
          className="form-select text-sm"
          required
        >
          <option value="" disabled>
            Select Level
          </option>
          <option value="SSC">SSC (10th)</option>
          <option value="HSC">HSC (12th)</option>
          <option value="Diploma">Diploma</option>
          <option value="B.E">Bachelor of Engineering (B.E)</option>
        </select>
        <input
          type="text"
          placeholder="School/College Name"
          value={newQual.school_college_name}
          onChange={(e) =>
            setNewQual({ ...newQual, school_college_name: e.target.value })
          }
          className="form-input text-sm"
          required
          minLength="3"
        />
        <input
          type="text"
          placeholder="Board/University"
          value={newQual.board_university}
          onChange={(e) =>
            setNewQual({ ...newQual, board_university: e.target.value })
          }
          className="form-input text-sm"
          required
          minLength="2"
        />
        <div className="flex gap-2">
          <select
            value={newQual.score_type}
            onChange={(e) =>
              setNewQual({ ...newQual, score_type: e.target.value })
            }
            className="form-select text-sm w-1/3"
          >
            <option value="Percentage">Percentage</option>
            <option value="CGPA">CGPA</option>
          </select>
          <input
            type="number"
            step="0.01"
            placeholder="Score"
            value={newQual.score}
            onChange={(e) => setNewQual({ ...newQual, score: e.target.value })}
            className="form-input text-sm w-2/3"
            required
          />
        </div>
        <input
          type="number"
          placeholder="Passing Year (YYYY)"
          min="2000"
          max="2030"
          value={newQual.year_of_passing}
          onChange={(e) =>
            setNewQual({ ...newQual, year_of_passing: e.target.value })
          }
          className="form-input text-sm"
          required
        />
        <button
          type="submit"
          className="bg-blue-100 text-blue-700 px-4 py-2 rounded text-sm font-semibold col-span-2"
        >
          Add Qualification
        </button>
      </form>
    </div>
  );
};

// --- EXPERIENCE SECTION ---
const ExperienceSection = ({ experiences, isEditing, onUpdate, setError }) => {
  const [localExps, setLocalExps] = useState(experiences || []);
  const [newExp, setNewExp] = useState({
    job_title: "",
    company_name: "",
    duration: "",
    description: "",
  });

  useEffect(() => {
    setLocalExps(experiences || []);
  }, [experiences]);

  const handleAddExp = async (e) => {
    e.preventDefault();
    if (
      newExp.job_title.trim().length < 2 ||
      newExp.company_name.trim().length < 2
    ) {
      setError("Job Title and Company Name must be valid.");
      return;
    }

    try {
      const res = await fetch(`/api/student/experience`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newExp),
      });
      if (!res.ok) throw new Error("Failed to add experience");
      setNewExp({
        job_title: "",
        company_name: "",
        duration: "",
        description: "",
      });
      setError("");
      if (onUpdate) onUpdate();
    } catch (err) {
      setError("Error saving experience: " + err.message);
    }
  };

  const handleDeleteExp = async (id) => {
    try {
      await fetch(`/api/student/experience/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (onUpdate) onUpdate();
    } catch (e) {
      setError(e.message);
    }
  };

  if (!isEditing) {
    return (
      <div>
        {localExps.length > 0 ? (
          <ul className="space-y-4">
            {localExps.map((exp) => (
              <li
                key={exp.id || Math.random()}
                className="mb-4 pb-4 border-b last:border-b-0 border-slate-200"
              >
                <p className="font-bold text-slate-800">{exp.job_title}</p>
                <p className="text-blue-600 font-semibold">
                  {exp.company_name}
                </p>
                <p className="text-sm text-slate-500 mb-1">{exp.duration}</p>
                <p className="text-slate-700 text-sm">{exp.description}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-slate-500 italic">No work experience added yet.</p>
        )}
      </div>
    );
  }
  return (
    <div>
      {localExps.map((e) => (
        <div
          key={e.id || Math.random()}
          className="flex justify-between items-center p-3 border rounded mb-2 bg-slate-50"
        >
          <span className="font-semibold text-sm">
            {e.job_title} at {e.company_name}
          </span>
          <button
            onClick={() => handleDeleteExp(e.id)}
            className="text-red-500 hover:text-red-700"
          >
            {icons.trash}
          </button>
        </div>
      ))}
      <form
        onSubmit={handleAddExp}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t"
      >
        <input
          type="text"
          placeholder="Job Title"
          value={newExp.job_title}
          onChange={(e) => setNewExp({ ...newExp, job_title: e.target.value })}
          className="form-input text-sm"
          required
          minLength="2"
        />
        <input
          type="text"
          placeholder="Company Name"
          value={newExp.company_name}
          onChange={(e) =>
            setNewExp({ ...newExp, company_name: e.target.value })
          }
          className="form-input text-sm"
          required
          minLength="2"
        />
        <input
          type="text"
          placeholder="Duration (e.g., 6 Months)"
          value={newExp.duration}
          onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })}
          className="form-input text-sm"
        />
        <textarea
          placeholder="Description"
          value={newExp.description}
          onChange={(e) =>
            setNewExp({ ...newExp, description: e.target.value })
          }
          className="form-textarea text-sm col-span-2"
        />
        <button
          type="submit"
          className="bg-blue-100 text-blue-700 px-4 py-2 rounded text-sm font-semibold col-span-2"
        >
          Add Experience
        </button>
      </form>
    </div>
  );
};

// --- PROFILE VIEW ---
const ProfileView = ({ profile: initialProfile, onProfileUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);

  // UI State for split fields (Branch/Year)
  const [formData, setFormData] = useState({});
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("");
  const [links, setLinks] = useState({
    portfolio_url: "",
    linkedin_url: "",
    github_url: "",
    other_url: "",
  });

  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [loadingSave, setLoadingSave] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const photoInputRef = useRef(null);

  // Initialize Data
  const initializeFormData = useCallback((profileToUse) => {
    if (!profileToUse) return;
    setFormData({
      full_name: profileToUse.full_name || "",
      middle_name: profileToUse.middle_name || "",
      last_name: profileToUse.last_name || "",
      father_name: profileToUse.father_name || "",
      mother_name: profileToUse.mother_name || "",
      dob: profileToUse.dob
        ? new Date(profileToUse.dob).toISOString().split("T")[0]
        : "",
      phone: profileToUse.phone || "",
      gender: profileToUse.gender || "",
      nationality: profileToUse.nationality || "Indian",
      differently_abled: profileToUse.differently_abled || "NO",
      category: profileToUse.category || "GENERAL",
      about_yourself: profileToUse.about_yourself || "",
      cgpa: profileToUse.cgpa || "",
      skills: profileToUse.skills || [],
      gr_no: profileToUse.gr_no || "N/A",
    });

    // Split "Course" into Branch and Year
    const rawCourse = profileToUse.course || "";
    if (rawCourse.includes(" - ")) {
      const parts = rawCourse.split(" - ");
      setYear(parts.pop());
      setBranch(parts.join(" - "));
    } else {
      setBranch(rawCourse);
      setYear("");
    }

    setLinks(
      profileToUse.links || {
        portfolio_url: "",
        linkedin_url: "",
        github_url: "",
        other_url: "",
      }
    );
  }, []);

  useEffect(() => {
    initializeFormData(initialProfile);
  }, [initialProfile, initializeFormData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleLinksChange = (e) => {
    const { name, value } = e.target;
    setLinks((prev) => ({ ...prev, [name]: value }));
  };
  const handlePhotoChange = (e) => {
    if (e.target.files && e.target.files[0])
      setProfilePhotoFile(e.target.files[0]);
  };
  const handleResumeChange = (e) => {
    if (e.target.files && e.target.files[0]) setResumeFile(e.target.files[0]);
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSaveProfile = async () => {
    setLoadingSave(true);
    setSaveError("");
    setSaveSuccess("");

    // --- VALIDATION LOGIC ---
    if (!/^[A-Za-z\s]+$/.test(formData.full_name)) {
      setSaveError("Full Name must contain only letters and spaces.");
      setLoadingSave(false);
      return;
    }
    if (!/^\d{10}$/.test(formData.phone)) {
      setSaveError("Phone number must be exactly 10 digits.");
      setLoadingSave(false);
      return;
    }
    const cgpaVal = parseFloat(formData.cgpa);
    if (isNaN(cgpaVal) || cgpaVal < 0 || cgpaVal > 10) {
      setSaveError("CGPA must be between 0 and 10.");
      setLoadingSave(false);
      return;
    }
    if (links.linkedin_url && !links.linkedin_url.includes("linkedin.com")) {
      setSaveError("Invalid LinkedIn URL.");
      setLoadingSave(false);
      return;
    }
    if (links.github_url && !links.github_url.includes("github.com")) {
      setSaveError("Invalid GitHub URL.");
      setLoadingSave(false);
      return;
    }

    try {
      // Combine Branch and Year into 'course'
      const finalCourse =
        branch && year ? `${branch} - ${year}` : branch || year || "";
      const profilePayload = { ...formData, course: finalCourse, links };

      // 1. Save Text Data
      const profileResponse = await fetch("/api/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(profilePayload),
      });
      if (!profileResponse.ok) throw new Error("Failed to save details.");

      // 2. Upload Photo
      if (profilePhotoFile) {
        const photoFormData = new FormData();
        photoFormData.append("profilePhoto", profilePhotoFile);
        await fetch("/api/student/profile/photo", {
          method: "POST",
          credentials: "include",
          body: photoFormData,
        });
        setProfilePhotoFile(null);
      }
      // 3. Upload Resume
      if (resumeFile) {
        const resumeFormData = new FormData();
        resumeFormData.append("resume", resumeFile);
        await fetch("/api/student/profile/resume", {
          method: "POST",
          credentials: "include",
          body: resumeFormData,
        });
        setResumeFile(null);
      }

      setSaveSuccess("Profile updated successfully!");
      setIsEditing(false);
      onProfileUpdate();
    } catch (error) {
      setSaveError(error.message);
      alert("Save failed: " + error.message);
    } finally {
      setLoadingSave(false);
    }
  };

  const initials =
    initialProfile?.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase() || "S";
  const profileImageUrl = initialProfile?.profile_photo_url
    ? initialProfile.profile_photo_url
    : null;
  const resumeUrl = initialProfile?.resume_url
    ? initialProfile.resume_url
    : null;

  return (
    <div id="profile-view" className="view">
      <div className="flex justify-between items-center mb-6">
        <div>
          {" "}
          <h1 className="text-2xl font-bold text-slate-900">
            Student Profile
          </h1>{" "}
          <p className="text-slate-500">Manage your personal information</p>{" "}
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 shadow-sm"
          >
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            {" "}
            <button
              onClick={handleSaveProfile}
              disabled={loadingSave}
              className="bg-green-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-green-700 shadow-sm"
            >
              {" "}
              {loadingSave ? "Saving..." : "Save Changes"}{" "}
            </button>{" "}
            <button
              onClick={() => {
                setIsEditing(false);
                initializeFormData(initialProfile);
              }}
              className="text-slate-500 hover:text-slate-700 px-3 py-2.5"
            >
              Cancel
            </button>{" "}
          </div>
        )}
      </div>

      {saveError && (
        <p className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm font-medium border border-red-200">
          {saveError}
        </p>
      )}
      {saveSuccess && (
        <p className="mb-4 p-3 bg-green-100 text-green-700 rounded text-sm font-medium border border-green-200">
          {saveSuccess}
        </p>
      )}

      <div className="space-y-8">
        {/* Photo Upload Section */}
        <div className="bg-white p-6 rounded-xl shadow border border-slate-200 text-center">
          <div className="inline-block relative mb-2">
            {profilePhotoFile ? (
              <img
                src={URL.createObjectURL(profilePhotoFile)}
                alt="Preview"
                className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg mx-auto"
              />
            ) : profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt="Profile"
                className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg mx-auto"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center font-bold text-5xl border-4 border-white shadow-lg mx-auto">
                {initials}
              </div>
            )}
            {isEditing && (
              <label
                htmlFor="profilePhotoInput"
                className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 shadow-md"
              >
                {" "}
                {React.cloneElement(icons.upload, {
                  className: "w-4 h-4",
                })}{" "}
                <input
                  id="profilePhotoInput"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                  ref={photoInputRef}
                />{" "}
              </label>
            )}
          </div>
          {!isEditing && (
            <h2 className="text-xl font-semibold mt-4">
              {initialProfile?.full_name}
            </h2>
          )}
        </div>

        <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
          <h3 className="text-lg font-semibold mb-6 border-b pb-3 text-slate-800">
            PERSONAL DETAILS
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <ProfileField
              label="Full Name"
              name="full_name"
              value={formData.full_name}
              onChange={handleInputChange}
              isEditing={isEditing}
              required
            />
            <ProfileField
              label="Phone"
              name="phone"
              value={formData.phone}
              type="tel"
              onChange={handleInputChange}
              isEditing={isEditing}
              required
              pattern="\d{10}"
              title="10 digit mobile number"
            />
            <ProfileField
              label="DOB"
              name="dob"
              value={
                isEditing
                  ? formData.dob
                  : initialProfile?.dob
                  ? new Date(initialProfile.dob).toLocaleDateString()
                  : "N/A"
              }
              type={isEditing ? "date" : "text"}
              onChange={handleInputChange}
              isEditing={isEditing}
            />
            <ProfileField
              label="Gender"
              name="gender"
              value={formData.gender}
              component="select"
              options={[
                { value: "Male", label: "Male" },
                { value: "Female", label: "Female" },
              ]}
              onChange={handleInputChange}
              isEditing={isEditing}
            />
            <div>
              {" "}
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Student GR ID
              </label>{" "}
              <p className="form-display-locked">{formData.gr_no}</p>{" "}
            </div>

            {/* SPLIT FIELDS: Branch and Year */}
            <ProfileField
              label="Branch / Stream"
              name="branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              isEditing={isEditing}
              placeholder="e.g. Information Technology"
            />
            <ProfileField
              label="Current Year"
              name="year"
              value={year}
              component="select"
              options={[
                { value: "F.E", label: "First Year (F.E)" },
                { value: "S.E", label: "Second Year (S.E)" },
                { value: "T.E", label: "Third Year (T.E)" },
                { value: "B.E", label: "Final Year (B.E)" },
              ]}
              onChange={(e) => setYear(e.target.value)}
              isEditing={isEditing}
            />

            <ProfileField
              label="CGPA"
              name="cgpa"
              value={formData.cgpa}
              type="number"
              step="0.01"
              min="0"
              max="10"
              onChange={handleInputChange}
              isEditing={isEditing}
            />
          </div>
          <ProfileField
            label="About Yourself"
            name="about_yourself"
            value={formData.about_yourself}
            component="textarea"
            onChange={handleInputChange}
            isEditing={isEditing}
            className="mt-6"
          />
        </div>

        <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
          <h3 className="text-lg font-semibold mb-6 border-b pb-3 text-slate-800">
            SKILLS
          </h3>
          {isEditing ? (
            <SkillsInput
              skills={formData.skills || []}
              setSkills={(newSkills) =>
                setFormData((prev) => ({ ...prev, skills: newSkills }))
              }
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {" "}
              {(initialProfile?.skills || []).map((s) => (
                <span
                  key={s}
                  className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full"
                >
                  {s}
                </span>
              ))}{" "}
            </div>
          )}
        </div>

        {/* Resume Upload Section */}
        <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">RESUME</h3>
          <div className="flex items-center gap-4">
            {resumeUrl ? (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                View Current Resume
              </a>
            ) : (
              <span className="text-slate-500">No resume uploaded.</span>
            )}
            {isEditing && (
              <input
                type="file"
                accept=".pdf,.doc"
                onChange={handleResumeChange}
                className="text-sm text-slate-600"
              />
            )}
          </div>
        </div>

        <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">
            QUALIFICATIONS
          </h3>
          <QualificationsSection
            qualifications={initialProfile?.qualifications}
            isEditing={isEditing}
            onUpdate={onProfileUpdate}
            setError={setSaveError}
          />
        </div>

        <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">
            EXPERIENCE
          </h3>
          <ExperienceSection
            experiences={initialProfile?.experiences}
            isEditing={isEditing}
            onUpdate={onProfileUpdate}
            setError={setSaveError}
          />
        </div>

        <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">
            SOCIAL LINKS
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProfileField
              label="LinkedIn Profile"
              name="linkedin_url"
              value={links.linkedin_url}
              onChange={handleLinksChange}
              isEditing={isEditing}
              placeholder="https://linkedin.com/in/..."
            />
            <ProfileField
              label="GitHub Profile"
              name="github_url"
              value={links.github_url}
              onChange={handleLinksChange}
              isEditing={isEditing}
              placeholder="https://github.com/..."
            />
            <ProfileField
              label="Portfolio Website"
              name="portfolio_url"
              value={links.portfolio_url}
              onChange={handleLinksChange}
              isEditing={isEditing}
              placeholder="https://..."
            />
            <ProfileField
              label="Other Link"
              name="other_url"
              value={links.other_url}
              onChange={handleLinksChange}
              isEditing={isEditing}
              placeholder="https://..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// --- DASHBOARD VIEW (Restored & Detailed) ---
const DashboardView = ({ applications = [], jobs = [], profile }) => {
  const navigate = useNavigate();

  // --- Stats Calculation ---
  const appliedCount = applications.length;
  const openJobsCount = jobs.filter((j) => !j.applied).length;
  
  const interviewsCount = applications.filter(
    (a) => a.status === "Interview Scheduled" || a.status === "Interview"
  ).length;
  
  const selectedCount = applications.filter(
    (a) => a.status === "Selected"
  ).length;
  
  const successRate =
    appliedCount > 0 ? ((selectedCount / appliedCount) * 100).toFixed(0) : 0;

  // --- Helper Functions ---
  const getCompanyName = (app) =>
    app.company_name || app.job_postings?.companies?.name || "Unknown Company";
    
  const getJobTitle = (app) =>
    app.title || app.job_postings?.title || "Unknown Role";
    
  const getCompanyInitials = (name) =>
    name?.substring(0, 3).toUpperCase() || "??";

  return (
    <div id="dashboard-view" className="view">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="text-slate-500 text-sm font-medium">
              Applied Jobs
            </div>
            <div className="text-3xl font-bold text-slate-800">
              {appliedCount}
            </div>
          </div>
          <div className="bg-blue-100 text-blue-600 p-3 rounded-full">
            {icons.applications}
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="text-slate-500 text-sm font-medium">
              Active Openings
            </div>
            <div className="text-3xl font-bold text-slate-800">
              {openJobsCount}
            </div>
          </div>
          <div className="bg-green-100 text-green-600 p-3 rounded-full">
            {icons.jobs}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="text-slate-500 text-sm font-medium">
              Interview Scheduled
            </div>
            <div className="text-3xl font-bold text-slate-800">
              {interviewsCount}
            </div>
          </div>
          <div className="bg-yellow-100 text-yellow-600 p-3 rounded-full">
            {icons.bell}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="text-slate-500 text-sm font-medium">
              Success Rate
            </div>
            <div className="text-3xl font-bold text-slate-800">
              {successRate}%
            </div>
          </div>
          <div className="bg-indigo-100 text-indigo-600 p-3 rounded-full">
            {icons.dashboard}
          </div>
        </div>
      </div>

      {/* Recent Applications & Job Drives */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Recent Applications */}
        <div className="bg-white p-6 rounded-xl shadow border border-slate-200">
          <h2 className="text-lg font-semibold mb-4 text-slate-900">
            Recent Applications
          </h2>
          <div className="space-y-3">
            {applications.length > 0 ? (
              applications.slice(0, 5).map((app) => {
                const companyName = getCompanyName(app);
                return (
                  <div
                    key={app.id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border-b last:border-b-0"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 border text-slate-600 flex items-center justify-center font-bold flex-shrink-0">
                        {getCompanyInitials(companyName)}
                      </div>
                      <div className="flex-grow overflow-hidden">
                        <p className="font-semibold text-slate-800 text-sm truncate">
                          {companyName}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {getJobTitle(app)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
                        app.status === "Interview Scheduled"
                          ? "bg-yellow-100 text-yellow-700"
                          : app.status === "Selected"
                          ? "bg-green-100 text-green-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="text-slate-500 text-sm text-center py-4">
                No recent applications.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Upcoming Job Drives */}
        <div className="bg-white p-6 rounded-xl shadow border border-slate-200">
          <h2 className="text-lg font-semibold mb-4 text-slate-900">
            Upcoming Job Drives
          </h2>
          <div className="space-y-3">
            {jobs.filter((j) => !j.applied).length > 0 ? (
              jobs
                .filter((j) => !j.applied)
                .slice(0, 5)
                .map((job) => (
                  <div
                    key={job.id}
                    // Updated: Navigates to job details on click
                    onClick={() => navigate(`/student/job/${job.id}`)}
                    // Updated: Adds cursor pointer and hover effect
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border-b last:border-b-0 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 border text-slate-600 flex items-center justify-center font-bold flex-shrink-0">
                        {getCompanyInitials(job.companies?.name)}
                      </div>
                      <div className="flex-grow overflow-hidden">
                        <p className="font-semibold text-slate-800 text-sm truncate">
                          {job.companies?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {job.title}
                        </p>
                      </div>
                    </div>
                    <span className="bg-slate-100 text-slate-600 px-3 py-1 text-xs font-semibold rounded-md">
                      Deadline:{" "}
                      {job.deadline
                        ? new Date(job.deadline).toLocaleDateString()
                        : "N/A"}
                    </span>
                  </div>
                ))
            ) : (
              <p className="text-slate-500 text-sm text-center py-4">
                No new upcoming drives found.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const JobsView = ({ jobs, handleApply }) => {
  // We need to use navigate here, so we must access it.
  // Since JobsView is a child, we can use the hook directly inside it.
  const navigate = useNavigate();

  return (
    <div className="view">
      <h1 className="text-2xl font-bold mb-4 text-slate-900">Job Openings</h1>
      <div className="space-y-4">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-shadow hover:shadow-md"
          >
            <div>
              <h3
                className="text-lg font-bold text-blue-700 hover:underline cursor-pointer"
                onClick={() => navigate(`/student/job/${job.id}`)}
              >
                {job.title}
              </h3>
              <p className="font-semibold text-slate-700">
                {job.companies?.name}
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Package: {job.package}
              </p>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              {/* NEW: View Details Button */}
              <button
                onClick={() => navigate(`/student/job/${job.id}`)}
                className="px-4 py-2 rounded-lg border border-blue-600 text-blue-600 font-medium hover:bg-blue-50 flex-1 md:flex-none text-center"
              >
                View Details
              </button>

              <button
                onClick={() => handleApply(job.id)}
                disabled={job.applied}
                className={`px-4 py-2 rounded-lg text-white font-medium flex-1 md:flex-none ${
                  job.applied
                    ? "bg-slate-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {job.applied ? "Applied" : "Quick Apply"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ApplicationsView = ({ applications }) => (
  <div className="view">
    <h1 className="text-2xl font-bold mb-4">My Applications</h1>
    <div className="space-y-4">
      {applications.map((app) => (
        <div
          key={app.id}
          className="bg-white p-6 rounded shadow border flex justify-between items-center"
        >
          <div>
            <h3 className="font-bold">{app.title || "Job"}</h3>
            <p>{app.company_name}</p>
          </div>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
            {app.status}
          </span>
        </div>
      ))}
    </div>
  </div>
);

const AnnouncementsView = ({ announcements }) => (
  <div className="view">
    <h1 className="text-2xl font-bold mb-4">Announcements</h1>
    <div className="space-y-4">
      {announcements.map((a) => (
        <div key={a.id} className="bg-white p-6 rounded shadow border">
          <h3 className="font-bold">{a.title}</h3>
          <p className="text-slate-600">{a.description}</p>
        </div>
      ))}
    </div>
  </div>
);

// --- MAIN DASHBOARD CONTAINER ---
function StudentDashboard() {
  const [currentView, setCurrentView] = useState("dashboard");
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchAllData = useCallback(
    async (isRefresh = false) => {
      if (!isRefresh) setLoading(true);
      try {
        const [profileRes, jobsRes, appsRes, announceRes] = await Promise.all([
          fetch("/api/auth/me", { credentials: "include" }),
          fetch("/api/jobs", { credentials: "include" }),
          fetch("/api/student/applications", { credentials: "include" }),
          fetch("/api/announcements", { credentials: "include" }),
        ]);

        if (profileRes.status === 401) {
          navigate("/login");
          return;
        }

        const profileData = await profileRes.json();
        const jobsData = await jobsRes.json();
        const appsData = await appsRes.json();
        const announceData = await announceRes.json();

        setUserProfile(profileData);
        setAnnouncements(announceData.announcements || []);

        // Map applications to jobs
        const myApps = Array.isArray(appsData)
          ? appsData
          : appsData.applications || [];
        setApplications(myApps);
        const appJobIds = new Set(myApps.map((a) => a.job_id));
        setJobs(
          (jobsData.jobs || []).map((j) => ({
            ...j,
            applied: appJobIds.has(j.id),
          }))
        );

        // Notifications Logic
        const generatedNotifs = myApps.map((app) => ({
          id: app.id,
          type: "application",
          message: `Application Update: ${
            app.company_name || "Job"
          } is currently ${app.status}`,
          read: false,
        }));
        setNotifications(generatedNotifs);
      } catch (err) {
        console.error("Data Load Error", err);
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    navigate("/login");
  };

  const handleApply = async (jobId) => {
    try {
      const res = await fetch(`/api/student/apply/${jobId}`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Application failed");
      alert("Applied successfully!");
      fetchAllData(true);
    } catch (e) {
      alert(e.message);
    }
  };

  const formInputStyles = `.form-input, .form-select, .form-textarea { display: block; width: 100%; padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 0.375rem; } .form-display-locked { background: #e5e7eb; padding: 0.5rem; border-radius: 0.375rem; color: #4b5563; }`;

  return (
    <div className="flex h-screen bg-slate-50">
      <style>{` body { font-family: 'Inter', sans-serif; background-color: #f8fafc; } .glass-navbar { background: rgba(255,255,255,0.6); backdrop-filter: blur(12px); } ${formInputStyles}`}</style>
      <Sidebar
        currentView={currentView}
        setView={setCurrentView}
        isSidebarOpen={isSidebarOpen}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          studentName={userProfile?.full_name}
          notifications={notifications}
          unreadCount={notifications.length}
          toggleSidebar={() => setSidebarOpen(!isSidebarOpen)}
          onLogout={handleLogout}
        />
        <main className="flex-1 overflow-auto p-4 md:p-8">
          {loading ? (
            <div className="text-center p-10">Loading...</div>
          ) : currentView === "profile" ? (
            <ProfileView
              profile={userProfile}
              onProfileUpdate={() => fetchAllData(true)}
            />
          ) : currentView === "jobs" ? (
            <JobsView jobs={jobs} handleApply={handleApply} />
          ) : currentView === "applications" ? (
            <ApplicationsView applications={applications} />
          ) : currentView === "announcements" ? (
            <AnnouncementsView announcements={announcements} />
          ) : (
            <DashboardView
              applications={applications}
              jobs={jobs}
              profile={userProfile}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default StudentDashboard;
