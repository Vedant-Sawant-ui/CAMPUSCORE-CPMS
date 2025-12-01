import express from 'express';
import { register,login, logout,profile } from '../controllers/auth.controllers.js';
import {protect} from "../middleware/auth.middleware.js";
const router = express.Router();

// const cookieOptions = {
//     httpOnly:true,
//     secure: process.env.NODE_ENV === 'production',
//     sameSite: 'Strict',
//     maxAge: 30 * 24 * 60 * 60 * 1000 //30days
// }

router.post("/register",register);
router.post("/login", login);
router.post("/logout", logout);

router.get('/me',protect,profile);

export default router;