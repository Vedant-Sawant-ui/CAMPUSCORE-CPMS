import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "Strict",
  maxAge: 60 * 60 * 1000,
};

// ... [Keep register, login, logout functions exactly as they were] ...
export const register = async function (req, res) {
  const { fullName, email, password, role, grId, companyName } = req.body;
  try {
    if (!fullName || !email || !password || !role) return res.status(400).json({ message: "All fields are required" });
    
    let user = await db.query("SELECT email FROM users WHERE email = $1", [email]);
    if (user.rows.length > 0) return res.status(400).json({ message: "Email is already registered." });

    let normalizedName = fullName.trim();
    let normalizedRole = role.trim().toLowerCase();
    
    if (normalizedRole === 'tpo') normalizedRole = 'tpo_admin';

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await db.query("BEGIN");
    
    const newUserResult = await db.query(
        `INSERT INTO users (full_name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id`, 
        [normalizedName, email, hashedPassword, normalizedRole]
    );
    const newUserId = newUserResult.rows[0].id;

    if (normalizedRole === "student") {
      await db.query("INSERT INTO student_profiles (user_id, gr_no) VALUES ($1, $2)", [newUserId, grId || 'N/A']);
    } else if (normalizedRole === "recruiter") {
      const findOrCreateCompanyQuery = `
            WITH inserted_company AS (
                INSERT INTO companies (name, recruiter_id) VALUES ($1, $2)
                ON CONFLICT (name) DO NOTHING RETURNING id
            )
            SELECT id FROM inserted_company
            UNION ALL
            SELECT id FROM companies WHERE name = $1 AND NOT EXISTS (SELECT 1 FROM inserted_company);
        `;
      await db.query(findOrCreateCompanyQuery, [companyName || 'My Company', newUserId]);
    }

    await db.query("COMMIT");
    res.status(201).json({ message: "Account created successfully! Please log in." });
  } catch (error) {
    await db.query("ROLLBACK");
    console.error("Registration Error:", error.message);
    res.status(500).json({ message: "Server error during registration." });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const userResult = await db.query("SELECT * FROM users WHERE email = $1", [email]);
    if (userResult.rows.length === 0) return res.status(401).json({ message: "Invalid credentials." });
    
    const user = userResult.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials." });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.cookie("token", token, cookieOptions);
    res.status(200).json({ role: user.role, message: "Login successful!" });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error." });
  }
};

export const logout = async (req, res) => {
  res.cookie("token", "loggedout", { ...cookieOptions, expires: new Date(0), maxAge: 0 });
  res.status(200).json({ message: "Logged out successfully" });
};

// --- SAFE PROFILE FETCHING ---
export const profile = async (req, res) => {
  if (!req.user || !req.user.id) return res.status(401).json({ message: "Not authorized." });

  try {
    // 1. Get Basic User Info
    const userResult = await db.query("SELECT id, full_name, email, role, created_at FROM users WHERE id = $1", [req.user.id]);
    if (userResult.rows.length === 0) return res.status(404).json({ message: "User not found." });
    
    const userProfile = userResult.rows[0];

    // 2. If Student, Try to fetch extra data safely
    if (userProfile.role === "student") {
      try {
          const studentDataResult = await db.query(`
            SELECT sp.*, sl.portfolio_url, sl.linkedin_url, sl.github_url, sl.other_url
            FROM student_profiles sp
            LEFT JOIN student_links sl ON sp.user_id = sl.student_id
            WHERE sp.user_id = $1
          `, [userProfile.id]);

          if (studentDataResult.rows.length > 0) {
            const data = studentDataResult.rows[0];
            const links = {
              portfolio_url: data.portfolio_url || '', linkedin_url: data.linkedin_url || '',
              github_url: data.github_url || '', other_url: data.other_url || '',
            };

            // Safely fetch qualifications (Return empty array if table doesn't exist yet)
            let qualifications = [];
            try {
                const qRes = await db.query("SELECT * FROM student_qualifications WHERE student_id = $1 ORDER BY year_of_passing DESC", [userProfile.id]);
                qualifications = qRes.rows;
            } catch (e) { console.warn("Qualifications table missing or empty"); }

            // Safely fetch experience
            let experiences = [];
            try {
                const eRes = await db.query("SELECT * FROM student_experience WHERE student_id = $1 ORDER BY id DESC", [userProfile.id]);
                experiences = eRes.rows;
            } catch (e) { console.warn("Experience table missing or empty"); }

            Object.assign(userProfile, data, { links, qualifications, experiences });
          }
      } catch (innerError) {
          console.error("Error fetching student specific details:", innerError);
          // Don't fail the whole request, just return basic profile
      }
    }
    res.status(200).json(userProfile);
  } catch (error) {
    console.error("Get Profile Error:", error.message);
    res.status(500).json({ message: "Server error fetching profile." });
  }
};