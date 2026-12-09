

import {Router}  from "express"

import AppError from "../../errors/AppError"
import userController from "./user.controller"

import validate from "../../middlewares/validate"
import { registerUserSchema } from "./user.validation"


router = Router()

router.post("/", validate(registerUserSchema), userController.register)







export default router