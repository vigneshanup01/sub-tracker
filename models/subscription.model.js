import mongoose from 'mongoose';

const subscriptionSchema=new mongoose.Schema({
    name: { 
        type: String,
            required: [true, 'Subscription Name is required'],
            trim:true,
            minLength:2,
            maxLength:100,
    },
    price: { 
        type: Number,
        required: [true, 'Subscription Price is required'],
        min: [0, 'Price cannot be negative'],
    },
    billingCycle: { 
        type: String,
        enum: ['USD', 'EUR', 'GBP', 'INR'], // Add more currencies as needed
        default: 'USD',
    },
    frequency: { 
        type: String,
        enum: ['Monthly', 'Yearly', 'Weekly', 'Daily'],
    },
    category: { 
        type: String,
        enum: ['Entertainment', 'Productivity', 'Education', 'Health', 'Other'],
        required: [true, 'Subscription Category is required'],
    },

    paymentMethod: {
        type: String,
        required: [true, 'Payment Method is required'],
        trim:true,
    },
    status: { 
        type: String,
        enum: ['Active', 'Paused', 'Cancelled'],
        default: 'Active',
    },
    startDate: {
        type: Date,
        required: [true, 'Start Date is required'],
        validate: {
            validator: (value) => value <= new Date(),
            message: 'Start Date cannot be in the future',
        },
    },  

    renewalDate: {
        type: Date,
        required: [true, 'Start Date is required'],
        validate: {
            validator: function(value) {
                return value > this.startDate;
            },
            message: 'Renewal Date must be after Start Date',
        },
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
},{timestamps:true});  

subscriptionSchema.pre('save', function(next) {
    if(!this.renewalDate) {
        const renewalPeriods = {
            'Daily': 1,
            'Weekly': 7,
            'Monthly': 30,
            'Yearly': 365,
        };
        this.renewalDate=new Date(this.startDate);
        this.renewalDate.setDate(this.renewalDate.getDate() + renewalPeriods[this.frequency]);
    }
    if(this.renewalDate< new Date()) {
        this.status='Expired';
    }

    next();
});

const Subscription= mongoose.model('Subscription', subscriptionSchema);
export default Subscription;