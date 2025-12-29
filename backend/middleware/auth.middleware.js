import JWT from 'jsonwebtoken';

export const protect = async (req,res,next) => {
    try {
        const token = req.cookies.token
        if(!token){
            return res.status(401).json({
                message:'Unauthorized!'
            });
        }

        const decoded = JWT.verify(token,process.env.JWT_SECRET);

        req.user = {
            id:decoded.id,
            role:decoded.role
        };
        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Unauthorized!'
        });
    }
}

export const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: `Forbidden: Your role (${req.user?.role || 'unknown'}) is not authorized to access this resource.` 
            });
        }
        next();
    };
};

export const isRecruiterOrTPO = (req, res, next) => {
  // 1. Check if user is authenticated (req.user should exist from verifyToken)
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: No user data found." });
  }

  // 2. Check the role
  // Adjust these string values ('recruiter', 'tpo') based on exactly how they are saved in your database
  const allowedRoles = ['recruiter', 'tpo', 'admin']; 

  if (allowedRoles.includes(req.user.role)) {
    next(); // Role is valid, proceed
  } else {
    return res.status(403).json({ message: "Access denied. Recruiters or TPO only." });
  }
};