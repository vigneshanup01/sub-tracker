import nodemailer from 'nodemailer';
import {
    NODE_ENV,
    SMTP_FROM,
    SMTP_HOST,
    SMTP_PASS,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
} from '../config/env.js';

const hasSmtpConfig = SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS;
const isSecureSmtp = SMTP_SECURE ? SMTP_SECURE === 'true' : Number(SMTP_PORT) === 465;

const transporter = hasSmtpConfig
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: isSecureSmtp,
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS,
        },
    })
    : null;

export const sendPasswordResetOtp = async ({ email, otp }) => {
    if (!transporter) {
        if (NODE_ENV !== 'production') {
            console.log(`Password reset OTP for ${email}: ${otp}`);
            return;
        }

        const error = new Error('Email service is not configured');
        error.statusCode = 500;
        throw error;
    }

    await transporter.sendMail({
        from: SMTP_FROM || SMTP_USER,
        to: email,
        subject: 'Your Subscription Tracker reset code',
        text: `Your password reset code is ${otp}. It expires in 10 minutes.`,
        html: `<p>Your password reset code is <strong>${otp}</strong>.</p><p>It expires in 10 minutes.</p>`,
    });
};
