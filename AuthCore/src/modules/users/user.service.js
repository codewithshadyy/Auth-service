



import argon2 from "argon2";

import userRepository from "./user.repository.js";
import AppError from "../../errors/AppError.js";

class UserService {

  async register(userData) {
    const { email, password, displayName } = userData;

   
    const normalizedEmail = email.trim().toLowerCase();

    
    const existingUser = await userRepository.existsByEmail(
      normalizedEmail
    );

    if (existingUser) {
      throw new AppError(
        "An account with this email already exists.",
        409,
        "EMAIL_ALREADY_EXISTS"
      );
    }

    
    if (typeof password !== "string" || password.length < 12) {
      throw new AppError(
        "Password must contain at least 12 characters.",
        400,
        "WEAK_PASSWORD"
      );
    }

    if (Buffer.byteLength(password, "utf8") > 128) {
      throw new AppError(
        "Password must not exceed 128 bytes.",
        400,
        "PASSWORD_TOO_LONG"
      );
    }

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1
    });

    try {
      
      const user = await userRepository.create({
        email: normalizedEmail,
        passwordHash,
        displayName: displayName?.trim()
      });

   
      return {
        id: user._id,
        email: user.email,
        displayName: user.displayName,
        roles: user.roles,
        status: user.status,
        emailVerifiedAt: user.emailVerifiedAt,
        createdAt: user.createdAt
      };

    } catch (error) {
    
      if (error.code === 11000) {
        throw new AppError(
          "An account with this email already exists.",
          409,
          "EMAIL_ALREADY_EXISTS"
        );
      }

      throw error;
    }
  }
}

export default new UserService();
