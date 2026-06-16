import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/env.js';
import User from '../models/user.model.js';

const getBearerToken = (req) => {
    const header = req.headers.authorization || '';

    if (header.startsWith('Bearer ')) {
        return header.slice(7);
    }

    return req.cookies?.token;
};

export const protect = async (req, res, next) => {
    try {
        const token = getBearerToken(req);

        if (!token) {
            const error = new Error('Authentication required');
            error.statusCode = 401;
            throw error;
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user) {
            const error = new Error('User no longer exists');
            error.statusCode = 401;
            throw error;
        }

        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
};
