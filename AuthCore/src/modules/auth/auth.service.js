


import argon2 from "argon2";

import userRepository from "../users/user.repository.js";
import tokenService from "../tokens/token.service.js";
import refreshTokenService from "../tokens/refresh-token.service.js";

import AppError from "../../errors/AppError.js";

class AuthService {
  async login(credentials, metadata = {}) {
    const email = credentials.email.trim().toLowerCase();
    const { password } = credentials;

   
    const user = await userRepository.findByEmailWithPassword(email);

    if (!user) {
      throw new AppError(
        "Invalid email or password.",
        401,
        "INVALID_CREDENTIALS"
      );
    }

    const passwordMatches = await argon2.verify(
      user.passwordHash,
      password
    );

    if (!passwordMatches) {
      throw new AppError(
        "Invalid email or password.",
        401,
        "INVALID_CREDENTIALS"
      );
    }

    if (user.status === "pending_verification") {
      throw new AppError(
        "Please verify your email before logging in.",
        403,
        "EMAIL_NOT_VERIFIED"
      );
    }

    if (user.status !== "active") {
      throw new AppError(
        "This account is not available.",
        403,
        "ACCOUNT_UNAVAILABLE"
      );
    }






    

 
    const accessToken = await tokenService.generateAccessToken(user);

    const refresh = await refreshTokenService.issue(user, metadata);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        displayName: user.displayName,
        roles: user.roles
      },
      accessToken,
      refreshToken: refresh.refreshToken,
      refreshTokenExpiresAt: refresh.expiresAt
    };
  }
}

export default new AuthService();
