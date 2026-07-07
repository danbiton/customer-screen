import { Router } from 'express';

import {createPhoneCall, createReminderTask} from "../controllers/activity.controller"

export const activityRouter = Router();

activityRouter.post('/phone-call', createPhoneCall);
activityRouter.post('/reminder-task', createReminderTask )