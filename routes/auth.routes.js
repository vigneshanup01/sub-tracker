import { Router} from 'express';
import {
    authConfig,
    forgotPassword,
    googleSignin,
    me,
    resetPassword,
    signup,
    signin,
    signout,
} from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
const authRouter = Router();

//Path
authRouter.get('/config', authConfig);
authRouter.post('/sign-up',signup);
authRouter.post('/sign-in',signin);
authRouter.post('/google', googleSignin);
authRouter.post('/forgot-password', forgotPassword);
authRouter.post('/reset-password', resetPassword);
authRouter.post('/sign-out',signout);
authRouter.get('/me', protect, me);

export default authRouter;
