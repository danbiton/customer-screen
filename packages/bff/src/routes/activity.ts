import { Router } from 'express';
import { createPhoneCall } from '../controllers/activity.controller';
import { createQuoteFollowUp} from "../controllers/activity.controller"
export const activityRouter = Router();

activityRouter.post('/phone-call', createPhoneCall);
activityRouter.post('/quote-followup', createQuoteFollowUp)