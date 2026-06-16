import Subscription from '../models/subscription.model.js';

const subscriptionQuery = (req) => ({
    user: req.user._id,
    ...(req.query.status ? { status: req.query.status } : {}),
    ...(req.query.category ? { category: req.query.category } : {}),
});

const getOwnedSubscription = async (req) => {
    const subscription = await Subscription.findOne({
        _id: req.params.id,
        user: req.user._id,
    });

    if (!subscription) {
        const error = new Error('Subscription not found');
        error.statusCode = 404;
        throw error;
    }

    return subscription;
};

export const getSubscriptions = async (req, res, next) => {
    try {
        const subscriptions = await Subscription.find(subscriptionQuery(req)).sort({
            renewalDate: 1,
            createdAt: -1,
        });

        res.status(200).json({
            success: true,
            count: subscriptions.length,
            data: { subscriptions },
        });
    } catch (error) {
        next(error);
    }
};

export const getUpcomingRenewals = async (req, res, next) => {
    try {
        const now = new Date();
        const windowEnd = new Date();
        windowEnd.setDate(now.getDate() + Number(req.query.days || 30));

        const subscriptions = await Subscription.find({
            user: req.user._id,
            status: 'Active',
            renewalDate: { $gte: now, $lte: windowEnd },
        }).sort({ renewalDate: 1 });

        res.status(200).json({
            success: true,
            count: subscriptions.length,
            data: { subscriptions },
        });
    } catch (error) {
        next(error);
    }
};

export const getSubscription = async (req, res, next) => {
    try {
        const subscription = await getOwnedSubscription(req);

        res.status(200).json({
            success: true,
            data: { subscription },
        });
    } catch (error) {
        next(error);
    }
};

export const createSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.create({
            ...req.body,
            user: req.user._id,
        });

        res.status(201).json({
            success: true,
            message: 'Subscription created successfully',
            data: { subscription },
        });
    } catch (error) {
        next(error);
    }
};

export const updateSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            req.body,
            { new: true, runValidators: true },
        );

        if (!subscription) {
            const error = new Error('Subscription not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: 'Subscription updated successfully',
            data: { subscription },
        });
    } catch (error) {
        next(error);
    }
};

export const cancelSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { status: 'Cancelled' },
            { new: true, runValidators: true },
        );

        if (!subscription) {
            const error = new Error('Subscription not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: 'Subscription cancelled successfully',
            data: { subscription },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!subscription) {
            const error = new Error('Subscription not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: 'Subscription deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
