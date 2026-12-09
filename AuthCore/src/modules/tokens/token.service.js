


import { readFile } from "node:fs/promises";
import { importPKCS8, importSPKI, SignJWT, jwtVerify } from "jose";

import env from "../../config/env.js";

class TokenService {
  constructor() {
    this.privateKey = null;
    this.publicKey = null;
  }

  async initialize() {
    const [privateKeyPem, publicKeyPem] = await Promise.all([
      readFile(env.JWT_PRIVATE_KEY_PATH, "utf8"),
      readFile(env.JWT_PUBLIC_KEY_PATH, "utf8")
    ]);

    this.privateKey = await importPKCS8(privateKeyPem, "RS256");
    this.publicKey = await importSPKI(publicKeyPem, "RS256");
  }

  async generateAccessToken(user) {
    if (!this.privateKey) {
      throw new Error("TokenService has not been initialized.");
    }

    return new SignJWT({
      roles: user.roles
    })
      .setProtectedHeader({
        alg: "RS256",
        typ: "JWT"
      })
      .setSubject(user.id.toString())
      .setIssuer(env.JWT_ISSUER)
      .setAudience(env.JWT_AUDIENCE)
      .setIssuedAt()
      .setExpirationTime(env.JWT_ACCESS_TOKEN_TTL)
      .sign(this.privateKey);
  }

  async verifyAccessToken(token) {
    if (!this.publicKey) {
      throw new Error("TokenService has not been initialized.");
    }

    const { payload, protectedHeader } = await jwtVerify(
      token,
      this.publicKey,
      {
        algorithms: ["RS256"],
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE
      }
    );

    if (protectedHeader.typ !== "JWT") {
      throw new Error("Invalid token type.");
    }

    return payload;
  }
}

export default new TokenService();
