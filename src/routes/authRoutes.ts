import { Router } from "express";
import { registerUser, loginUser, verifyEmail } from '../controllers/authControllers';
import authMiddleware from '../middlewares/authMiddleware';


const authRoutes = Router();

authRoutes.post('/register', registerUser);
authRoutes.post('/login', loginUser);
authRoutes.get('/check', authMiddleware, (req,res) =>{
    return res.status(200).json({
        message: 'Access granted.'
    });
});
authRoutes.get('/verify/:token ', verifyEmail,)



export default authRoutes;
