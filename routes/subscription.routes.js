import { Router } from 'express';
import {
    cancelSubscription,
    createSubscription,
    deleteSubscription,
    getSubscription,
    getSubscriptions,
    getUpcomingRenewals,
    updateSubscription,
} from '../controllers/subscription.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const subscriptionRouter = Router();

subscriptionRouter.use(protect);

subscriptionRouter.get('/', getSubscriptions);

subscriptionRouter.get('/upcoming-renewals', getUpcomingRenewals);

subscriptionRouter.get('/:id', getSubscription);

subscriptionRouter.post('/', createSubscription);

subscriptionRouter.put('/:id', updateSubscription);

subscriptionRouter.put('/:id/cancel', cancelSubscription);

subscriptionRouter.delete('/:id', deleteSubscription);

export default subscriptionRouter;
