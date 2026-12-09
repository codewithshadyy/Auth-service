

import {
  beforeAll,
  afterAll,
  beforeEach,
  describe,
  expect,
  test
} from "@jest/globals";

import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import RefreshToken from "../../src/modules/tokens/refresh-token.model.js";
import refreshTokenRepository from "../../src/modules/tokens/refresh-token.repository.js";

let mongoServer;

const userId = new mongoose.Types.ObjectId();

const createToken = (overrides = {}) => ({
  userId,
  tokenHash: `hash-${Math.random().toString(36).slice(2)}`,
  familyId: "family-123",
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  ...overrides
});

describe("RefreshTokenRepository", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri());
    await RefreshToken.init();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await RefreshToken.deleteMany({});
  });

  test("should create a refresh token record", async () => {
    const tokenData = createToken();

    const token = await refreshTokenRepository.create(tokenData);

    expect(token._id).toBeDefined();
    expect(token.userId.toString()).toBe(userId.toString());
    expect(token.familyId).toBe("family-123");
  });

  test("should find a token by hash and include hidden fields", async () => {
    const tokenData = createToken({
      replacedByTokenHash: "replacement-hash"
    });

    await refreshTokenRepository.create(tokenData);

    const token = await refreshTokenRepository.findByHash(
      tokenData.tokenHash
    );

    expect(token).not.toBeNull();
    expect(token.tokenHash).toBe(tokenData.tokenHash);
    expect(token.replacedByTokenHash).toBe("replacement-hash");
  });

  test("should atomically mark an active token as replaced", async () => {
    const token = await refreshTokenRepository.create(createToken());

    const replaced = await refreshTokenRepository.markAsReplaced(
      token._id,
      "replacement-hash"
    );

    expect(replaced).not.toBeNull();
    expect(replaced.revokedAt).toBeInstanceOf(Date);
    expect(replaced.replacedByTokenHash).toBe("replacement-hash");

    const secondAttempt = await refreshTokenRepository.markAsReplaced(
      token._id,
      "another-hash"
    );

    expect(secondAttempt).toBeNull();
  });

  test("should not replace an expired token", async () => {
    const token = await refreshTokenRepository.create(
      createToken({
        expiresAt: new Date(Date.now() - 60_000)
      })
    );

    const result = await refreshTokenRepository.markAsReplaced(
      token._id,
      "replacement-hash"
    );

    expect(result).toBeNull();
  });

  test("should revoke all active tokens in a family", async () => {
    await refreshTokenRepository.create(createToken());
    await refreshTokenRepository.create(
      createToken({ tokenHash: "hash-second" })
    );

    await refreshTokenRepository.revokeFamily("family-123");

    const activeTokens = await RefreshToken.countDocuments({
      familyId: "family-123",
      revokedAt: null
    });

    expect(activeTokens).toBe(0);
  });

  test("should revoke all active tokens belonging to a user", async () => {
    await refreshTokenRepository.create(createToken());
    await refreshTokenRepository.create(
      createToken({ tokenHash: "hash-another" })
    );

    await refreshTokenRepository.revokeAllForUser(userId);

    const activeTokens = await RefreshToken.countDocuments({
      userId,
      revokedAt: null
    });

    expect(activeTokens).toBe(0);
  });
});
