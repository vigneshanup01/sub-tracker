import mongoose from 'mongoose';

const userSchema=new mongoose.Schema({
    name: { type: String,
            required: [true, 'User Name is required'],
            trim:true,
            minLength:2,
            maxLength:50,

    },
    email: {
        type: String,
        required: [true, 'User Email is required'],
        trim: true,
        unique: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'], // Regex for email validation
    },
    password: {
        type: String,
        required: function() {
            return this.authProvider !== 'google';
        },
        minlength: [8, 'Password must be at least 8 characters long'],
        select: false, // Excludes the password field from query results by default
    },
    authProvider: {
        type: String,
        enum: ['local', 'google'],
        default: 'local',
    },
    googleId: {
        type: String,
        select: false,
    },
    passwordResetOtp: {
        type: String,
        select: false,
    },
    passwordResetExpires: {
        type: Date,
        select: false,
    },
},{timestamps:true});

const User= mongoose.model('User', userSchema);
export default User;

