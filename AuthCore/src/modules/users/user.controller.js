

import userService from "./user.service.js";

class UserController {
 
  async register(req, res, next) {
    try {
      const user = await userService.register(req.validated.body);

      return res.status(201).json({
        success: true,
        message: "Account created successfully.",
        data: {
          user
        }
      });

    } catch (error) {
      next(error);
    }
  }
}

export default new UserController();
