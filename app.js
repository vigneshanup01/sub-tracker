import express from 'express';
import { PORT } from './config/env.js';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import errorMiddleware from './middlewares/error.middleware.js';
import userRouter from './routes/user.routes.js';
import authRouter from './routes/auth.routes.js';
import subscriptionRouter from './routes/subscription.routes.js';
import connectToDatabase from './database/mongodb.js'

const app=express(); 
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({extended:false}));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/v1/health',(req,res)=>{
    res.status(200).json({success:true,message:'Subscription tracker api is healthy'});
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/subscriptions', subscriptionRouter);

app.get('/',(req,res)=>{
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use(errorMiddleware);

const serverPort = PORT || 3000;

app.listen(serverPort , async ()=>{
    console.log(`Subscription tracker is running on http://localhost:${serverPort}`);
    await connectToDatabase();
})

export default app
