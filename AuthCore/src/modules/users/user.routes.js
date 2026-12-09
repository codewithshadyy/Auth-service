

import {Router}  from "express"


import userController from "./user.controller.js"

import validate from "../../middlewares/validate.js"
import { registerUserSchema } from "./user.validation.js"


const router = Router()

router.post("/", validate(registerUserSchema), userController.register)







export default router