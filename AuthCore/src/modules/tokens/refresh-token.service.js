


import { createHash, randomBytes, randomUUID } from "node:crypto";

import refreshTokenRepository from "./refresh-token.repository.js";
import AppError from "../../errors/AppError.js";
import env from "../../config/env.js";

class RefreshTokenService {
  
  generateToken() {
    return randomBytes(32).toString("base64url");
  }
  hashToken(token) {
    return createHash("sha256")
      .update(token)
      .digest("hex");
  }

  
  getExpirationDate() {
    const expiration = env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000;

    return new Date(Date.now() + expiration);
  }


  async issue(user, metadata = {}) {
    const refreshToken = this.generateToken();
    const tokenHash = this.hashToken(refreshToken);
    const familyId = randomUUID();
    const expiresAt = this.getExpirationDate();

    await refreshTokenRepository.create({
      userId: user.id || user._id,
      tokenHash,
      familyId,
      expiresAt,
      userAgent: metadata.userAgent,
      ipAddress: metadata.ipAddress
    });

    return {
      refreshToken,
      expiresAt
    };
  }

  
  async rotate(rawToken, metadata = {}) {
    if (typeof rawToken !== "string" || rawToken.length === 0) {
      throw new AppError(
        "Refresh token is required.",
        400,
        "REFRESH_TOKEN_REQUIRED"
      );
    }

    const tokenHash = this.hashToken(rawToken);

    const storedToken = await refreshTokenRepository.findByHash(tokenHash);

    if (!storedToken) {
      throw new AppError(
        "Invalid refresh token.",
        401,
        "INVALID_REFRESH_TOKEN"
      );
    }

    if (storedToken.revokedAt) {
      if (storedToken.replacedByTokenHash) {
        await refreshTokenRepository.revokeFamily(storedToken.familyId);

        throw new AppError(
          "Refresh token reuse detected. Please log in again.",
          401,
          "REFRESH_TOKEN_REUSE_DETECTED"
        );
      }

      throw new AppError(
        "Refresh token has been revoked.",
        401,
        "REFRESH_TOKEN_REVOKED"
      );
    }

    if (storedToken.expiresAt <= new Date()) {
      throw new AppError(
        "Refresh token has expired.",
        401,
        "REFRESH_TOKEN_EXPIRED"
      );
    }


    const newRefreshToken = this.generateToken();
    const newTokenHash = this.hashToken(newRefreshToken);
    const expiresAt = this.getExpirationDate();

   
    const replacement = await refreshTokenRepository.create({
      userId: storedToken.userId,
      tokenHash: newTokenHash,
      familyId: storedToken.familyId,
      expiresAt,
      userAgent: metadata.userAgent,
      ipAddress: metadata.ipAddress
    });

    const consumed = await refreshTokenRepository.markAsReplaced(
      storedToken._id,
      newTokenHash
    );

    if (!consumed) {
  
      await refreshTokenRepository.revokeById(replacement._id);

   
      await refreshTokenRepository.revokeFamily(storedToken.familyId);

      throw new AppError(
        "Refresh token reuse detected. Please log in again.",
        401,
        "REFRESH_TOKEN_REUSE_DETECTED"
      );
    }

    return {
      refreshToken: newRefreshToken,
      expiresAt
    };
  }
}

export default new RefreshTokenService();
