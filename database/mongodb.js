import mongoose from 'mongoose';

import { DB_URI, NODE_ENV } from '../config/env.js';

if (!DB_URI) {
    throw new Error('Please define DB_URI or MONGODB_URI in your environment or .env.development.local file');
}

const connectToDatabase = async () => {
    try {
        await mongoose.connect(DB_URI);
        console.log(`Connected to database in ${NODE_ENV} mode`);
    } catch (error) {
        if (error?.code === 8000 || error?.message?.toLowerCase().includes('bad auth')) {
            console.error(
                'MongoDB authentication failed. Check that DB_URI uses a MongoDB Atlas Database Access user, the password is correct, and any special characters in the password are URL-encoded.',
            );
        } else {
            console.error('Error connecting to database', error);
        }
        process.exit(1);
    }
};

export default connectToDatabase;
