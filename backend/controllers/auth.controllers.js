import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// --- Consistent Cookie Options ---
const cookieOptions = {
  httpOnly: true, // Prevent client-side JS access
  secure: process.env.NODE_ENV === "production", // Only send over HTTPS in production
  sameSite: "Strict", // Strong CSRF protection
  // Set maxAge slightly longer than token expiry (1h = 3600000ms)
  // Or keep 30 days if you prefer the cookie to persist longer than the token validity
  maxAge: 60 * 60 * 1000, // 1 hour in milliseconds
};

// --- User Registration Logic (Corrected) ---
export const register = async function (req, res) {
  // Use grId to match frontend and likely schema
  const { fullName, email, password, role, grId, companyName } = req.body;

  try {
    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    let user = await db.query("SELECT email FROM users WHERE email = $1", [
      email,
    ]);
    if (user.rows.length > 0) {
      return res.status(400).json({ message: "Email is already registered." });
    }

    let normalizedName = fullName.trim();
    if (normalizedName === "")
      return res.status(400).json({ message: "Full name cannot be empty." });
    if (/\d/.test(normalizedName))
      return res
        .status(400)
        .json({ message: "Full name cannot contain numbers." });
    normalizedName = normalizedName
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");

    let normalizedRole;
    switch (role.trim().toLowerCase()) {
      case "student":
        normalizedRole = "student";
        break;
      case "recruiter":
        normalizedRole = "recruiter";
        break;
      case "tpo":
        normalizedRole = "tpo_admin";
        break; // <<< ADDED TPO CASE
      default:
        return res
          .status(400)
          .json({
            message: `Invalid role specified: '${role}'. Must be 'Student', 'TPO', or 'Recruiter'.`,
          });
    }

    const salt = await bcrypt.genSalt(10); // Explicitly use 10 rounds
    const hashedPassword = await bcrypt.hash(password, salt);

    await db.query("BEGIN");

    const newUserQuery = `INSERT INTO users (full_name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id`;
    const newUserResult = await db.query(newUserQuery, [
      normalizedName,
      email,
      hashedPassword,
      normalizedRole,
    ]);
    const newUserId = newUserResult.rows[0].id;

    if (normalizedRole === "student") {
      if (!grId) throw new Error("GR Number is required for students.");
      // <<< USE grId CONSISTENTLY
      await db.query(
        "INSERT INTO student_profiles (user_id, gr_no) VALUES ($1, $2)",
        [newUserId, grId]
      );
    } else if (normalizedRole === "recruiter") {
      if (!companyName)
        throw new Error("Company name is required for recruiters.");
      const findOrCreateCompanyQuery = `
                WITH inserted_company AS (
                    INSERT INTO companies (name, recruiter_id) VALUES ($1, $2)
                    ON CONFLICT (name) DO NOTHING RETURNING id
                )
                SELECT id FROM inserted_company
                UNION ALL
                SELECT id FROM companies WHERE name = $1 AND NOT EXISTS (SELECT 1 FROM inserted_company);
            `;
      await db.query(findOrCreateCompanyQuery, [companyName, newUserId]);
      // Removed unused companyId variable fetch
    }
    // No extra table for TPO in current schema

    await db.query("COMMIT");

    // --- REMOVED JWT/COOKIE LOGIC FROM REGISTER ---

    res
      .status(201)
      .json({ message: "Account created successfully! Please log in." });
  } catch (error) {
    await db.query("ROLLBACK");
    console.error("Registration Error:", error.message);
    res.status(500).json({ message: "Server error during registration." });
  }
};

// --- Login logic (Corrected Response) ---
export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res
      .status(400)
      .json({ message: "Please provide email and password." });

  try {
    const userResult = await db.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    if (userResult.rows.length === 0)
      return res.status(401).json({ message: "Invalid credentials." });
    const user = userResult.rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials." });

    const payload = { id: user.id, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1h",
    }); // Token expires in 1 hour

    // Use consistent cookie options
    res.cookie("token", token, cookieOptions); // Sets cookie with 1h maxAge

    // --- REMOVED TOKEN FROM JSON RESPONSE ---
    res.status(200).json({
      role: user.role,
      message: "Login successful!",
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    res.status(500).json({ message: "Server error during login." });
  }
};

// --- Logout logic (Corrected Cookie Clearing) ---
export const logout = async (req, res) => {
  // Clear cookie using consistent options but immediate expiry
  res.cookie("token", "loggedout", {
    ...cookieOptions, // Spread the base options (httpOnly, secure, sameSite, path if added)
    expires: new Date(0), // Set expiry to the past
    maxAge: 0, // Explicitly set maxAge to 0
  });
  res.status(200).json({ message: "Logged out successfully" });
};

// --- Profile logic (Remains the same) ---
export const profile = async (req, res) => {
  // ... (Your existing correct profile code) ...
  if (!req.user || !req.user.id)
    return res
      .status(401)
      .json({ message: "Not authorized, user data missing." });
  try {
    const userResult = await db.query(
      "SELECT id, full_name, email, role, created_at FROM users WHERE id = $1",
      [req.user.id]
    );
    if (userResult.rows.length === 0)
      return res.status(404).json({ message: "User not found." });
    const userProfile = userResult.rows[0];
    if (userProfile.role === "student") {
      // Corrected column name to gr_id
      const studentDataResult = await db.query(
        `
        SELECT 
            sp.gr_no, sp.course, sp.phone, sp.cgpa, sp.skills, sp.resume_url,
            sp.middle_name, sp.last_name, sp.father_name, sp.mother_name,
            sp.dob, sp.gender, sp.nationality, sp.differently_abled, sp.category, sp.about_yourself, sp.profile_photo_url,
            sl.portfolio_url, sl.linkedin_url, sl.github_url, sl.other_url
        FROM student_profiles sp
        LEFT JOIN student_links sl ON sp.user_id = sl.student_id
        WHERE sp.user_id = $1
    `,
        [userProfile.id]
      );

      if (studentDataResult.rows.length > 0) {
        const data = studentDataResult.rows[0];

        // Structure the links object for the frontend
        const links = {
          portfolio_url: data.portfolio_url,
          linkedin_url: data.linkedin_url,
          github_url: data.github_url,
          other_url: data.other_url,
        };

        // Merge everything into userProfile
        Object.assign(userProfile, data, { links });
      }
    }
    res.status(200).json(userProfile);
  } catch (error) {
    console.error("Get Profile Error:", error.message);
    res.status(500).json({ message: "Server error fetching profile." });
  }
};
