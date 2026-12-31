import express from 'express';
import { protectedAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { updatePasswordSchema, updateUserSchema } from '../../validators/user.schema.js';
import * as userController from './user.controller.js'
const router = express.Router();

router.get('/me', protectedAuth, userController.me);
router.patch('/me', protectedAuth, validate(updateUserSchema), userController.updateMe);
router.patch('/me/password', protectedAuth, validate(updatePasswordSchema), userController.updatePassword);
router.get('/:userId', userController.getPublicProfile);

export default router;
