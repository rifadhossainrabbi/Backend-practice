import { Router } from 'express';
import { userController } from './user.controller';
import auth from '../../middleware/auth';
import { USER_ROLE } from '../../types';

const router = Router();

// /ap/v1/users/
router.post('/', userController.createUser);
router.get('/', auth(USER_ROLE.admin,USER_ROLE.agent), userController.getAllUsers);
router.get(
  '/:id',
  auth(USER_ROLE.admin, USER_ROLE.agent,USER_ROLE.user),
  userController.getUserById,
);
router.put(
  '/:id',
  auth(USER_ROLE.admin, USER_ROLE.user),
  userController.updateUserById,
);
router.delete('/:id', userController.deleteUserById);

export const userRoute = router;
