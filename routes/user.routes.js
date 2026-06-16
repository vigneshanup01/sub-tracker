import { Router } from 'express';
import Subscription from '../models/subscription.model.js';
import User from '../models/user.model.js';
import { protect } from '../middlewares/auth.middleware.js';

const userRouter = Router();

userRouter.use(protect);

userRouter.get('/me', (req, res) => {
    res.status(200).json({
        success: true,
        data: { user: req.user },
    });
});

userRouter.put('/me', async (req, res, next) => {
    try {
        const allowedUpdates = {
            ...(req.body.name ? { name: req.body.name } : {}),
            ...(req.body.email ? { email: req.body.email } : {}),
        };

        const user = await User.findByIdAndUpdate(req.user._id, allowedUpdates, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: { user },
        });
    } catch (error) {
        next(error);
    }
});

userRouter.delete('/me', async (req, res, next) => {
    try {
        await Subscription.deleteMany({ user: req.user._id });
        await User.findByIdAndDelete(req.user._id);
        res.clearCookie('token');

        res.status(200).json({
            success: true,
            message: 'User deleted successfully',
        });
    } catch (error) {
        next(error);
    }
});

export default userRouter;
