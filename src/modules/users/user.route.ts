import { Router } from "express";
import { userController } from "./user.controller";

const router = Router();
// /ap/v1/users/
router.post('/', userController.createUser);

export const userRoute = router;