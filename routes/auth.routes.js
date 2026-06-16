import { Router} from 'express';
import { me, signup, signin, signout } from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
const authRouter = Router();

//Path
authRouter.post('/sign-up',signup);
authRouter.post('/sign-in',signin);
authRouter.post('/sign-out',signout);
authRouter.get('/me', protect, me);

export default authRouter;
