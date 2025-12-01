// This is all the logic for what a student can do
export const getStudentDashboard = async (req, res) => {
    // We know the user is a student because the middleware passed.
    // req.user contains their info from the 'protect' middleware.
    res.status(200).json({ 
        message: `Welcome to your dashboard, ${req.user.full_name}!`,
        // ... (you would fetch their grades, applications, etc. here)
    });
};