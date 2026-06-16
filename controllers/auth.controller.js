import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/user.model.js';
import { GOOGLE_CLIENT_ID, JWT_EXPIRES_IN, JWT_SECRET } from '../config/env.js';
import { sendPasswordResetOtp } from '../utils/email.js';

const createToken = (userId) => jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN || '7d' });
const googleClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;

const createOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const sendAuthResponse = (res, statusCode, message, user, token) => {
    res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(statusCode).json({
        success: true,
        message,
        data: {
            token,
            user,
        },
    });
};

const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
};

export const signup = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            const error = new Error('User already exists with this email');
            error.statusCode = 400;
            throw error;
        }

        const hashedPassword = await hashPassword(password);
        const newUser = await User.create({ name, email, password: hashedPassword });
        const token = createToken(newUser._id);
        newUser.password = undefined;

        sendAuthResponse(res, 201, 'User created successfully', newUser, token);
    } catch (error) {
        next(error);
    }
};

export const signin = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password');

        if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
            const error = new Error('Invalid email or password');
            error.statusCode = 401;
            throw error;
        }

        const token = createToken(user._id);
        user.password = undefined;

        sendAuthResponse(res, 200, 'Signed in successfully', user, token);
    } catch (error) {
        next(error);
    }
};

export const googleSignin = async (req, res, next) => {
    try {
        if (!googleClient) {
            const error = new Error('Google login is not configured');
            error.statusCode = 500;
            throw error;
        }

        const { credential } = req.body;

        if (!credential) {
            const error = new Error('Google credential is required');
            error.statusCode = 400;
            throw error;
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();

        if (!payload?.email_verified) {
            const error = new Error('Google email is not verified');
            error.statusCode = 401;
            throw error;
        }

        let user = await User.findOne({ email: payload.email }).select('+googleId');

        if (!user) {
            user = await User.create({
                name: payload.name || payload.email.split('@')[0],
                email: payload.email,
                authProvider: 'google',
                googleId: payload.sub,
            });
        } else if (!user.googleId) {
            user.googleId = payload.sub;
            user.authProvider = user.authProvider || 'google';
            await user.save({ validateModifiedOnly: true });
        }

        user.googleId = undefined;
        const token = createToken(user._id);
        sendAuthResponse(res, 200, 'Signed in with Google successfully', user, token);
    } catch (error) {
        next(error);
    }
};

export const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            const error = new Error('Email is required');
            error.statusCode = 400;
            throw error;
        }

        const user = await User.findOne({ email }).select('+passwordResetOtp +passwordResetExpires');

        if (user) {
            const otp = createOtp();
            user.passwordResetOtp = await bcrypt.hash(otp, 10);
            user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
            await user.save({ validateModifiedOnly: true });
            await sendPasswordResetOtp({ email: user.email, otp });
        }

        res.status(200).json({
            success: true,
            message: 'If an account exists for that email, a reset code has been sent.',
        });
    } catch (error) {
        next(error);
    }
};

export const resetPassword = async (req, res, next) => {
    try {
        const { email, otp, password } = req.body;

        if (!email || !otp || !password) {
            const error = new Error('Email, OTP, and new password are required');
            error.statusCode = 400;
            throw error;
        }

        const user = await User.findOne({ email }).select('+password +passwordResetOtp +passwordResetExpires');

        if (
            !user ||
            !user.passwordResetOtp ||
            !user.passwordResetExpires ||
            user.passwordResetExpires < new Date() ||
            !(await bcrypt.compare(otp, user.passwordResetOtp))
        ) {
            const error = new Error('Invalid or expired reset code');
            error.statusCode = 400;
            throw error;
        }

        user.password = await hashPassword(password);
        user.authProvider = user.authProvider || 'local';
        user.passwordResetOtp = undefined;
        user.passwordResetExpires = undefined;
        await user.save();

        const token = createToken(user._id);
        user.password = undefined;
        sendAuthResponse(res, 200, 'Password reset successfully', user, token);
    } catch (error) {
        next(error);
    }
};

export const signout = (req, res) => {
    res.clearCookie('token');
    res.status(200).json({
        success: true,
        message: 'Signed out successfully',
    });
};

export const me = (req, res) => {
    res.status(200).json({
        success: true,
        data: {
            user: req.user,
        },
    });
};

export const authConfig = (req, res) => {
    res.status(200).json({
        success: true,
        data: {
            googleClientId: GOOGLE_CLIENT_ID || '',
        },
    });
};
