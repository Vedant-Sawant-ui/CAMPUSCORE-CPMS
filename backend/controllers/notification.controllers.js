import db from "../config/db.js";

// GET ALL ANNOUNCEMENTS (For Students)
export const getAnnouncements = async (req, res) => {
    try {
        const result = await db.query("SELECT * FROM announcements ORDER BY created_at DESC LIMIT 20");
        res.status(200).json({ announcements: result.rows });
    } catch (error) {
        console.error("Get Announcements Error:", error);
        res.status(500).json({ message: "Server error fetching announcements" });
    }
};

// CREATE ANNOUNCEMENT (For Recruiter/TPO)
export const createAnnouncement = async (req, res) => {
    const { title, message } = req.body;
    const role = req.user.role; // 'recruiter' or 'tpo'

    if (!title || !message) {
        return res.status(400).json({ message: "Title and message are required" });
    }

    try {
        const result = await db.query(
            "INSERT INTO announcements (title, message, sender_role) VALUES ($1, $2, $3) RETURNING *",
            [title, message, role]
        );
        res.status(201).json({ message: "Announcement posted!", announcement: result.rows[0] });
    } catch (error) {
        console.error("Create Announcement Error:", error);
        res.status(500).json({ message: "Server error posting announcement" });
    }
};