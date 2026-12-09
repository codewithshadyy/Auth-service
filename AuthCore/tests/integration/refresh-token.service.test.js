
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
import refreshTokenService from "../../src/modules/tokens/refresh-token.service.js";

let mongoServer;

const user = {
  id: new mongoose.Types.ObjectId().toString()
};

describe("RefreshTokenService integration", () => {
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

  test("should issue a refresh token and store its hash", async () => {
    const result = await refreshTokenService.issue(user);

    const storedToken = await RefreshToken.findOne({
      userId: user.id
    }).select("+tokenHash");

    expect(result.refreshToken).toBeDefined();
    expect(storedToken).not.toBeNull();
    expect(storedToken.tokenHash).not.toBe(result.refreshToken);
    expect(storedToken.expiresAt).toEqual(result.expiresAt);
  });

  test("should rotate a token and invalidate the old one", async () => {
    const original = await refreshTokenService.issue(user);

    const rotated = await refreshTokenService.rotate(
      original.refreshToken
    );

    expect(rotated.refreshToken).toBeDefined();
    expect(rotated.refreshToken).not.toBe(original.refreshToken);

    const records = await RefreshToken.find({
      userId: user.id
    }).select("+tokenHash +replacedByTokenHash");

    expect(records).toHaveLength(2);

    const oldRecord = records.find(
      (record) => record.tokenHash !== records.find(
        (item) => item._id.toString() !== record._id.toString()
      )?.tokenHash
    );

    expect(records.every((record) => record.familyId === records[0].familyId))
      .toBe(true);

    expect(records.filter((record) => record.revokedAt)).toHaveLength(1);
    expect(records.filter((record) => !record.revokedAt)).toHaveLength(1);
    expect(oldRecord?.replacedByTokenHash).toBeDefined();
  });

  test("should revoke the token family when an old token is reused", async () => {
    const original = await refreshTokenService.issue(user);

    const rotated = await refreshTokenService.rotate(
      original.refreshToken
    );

    await expect(
      refreshTokenService.rotate(original.refreshToken)
    ).rejects.toMatchObject({
      code: "REFRESH_TOKEN_REUSE_DETECTED"
    });

    const activeTokens = await RefreshToken.countDocuments({
      familyId: (
        await RefreshToken.findOne({ userId: user.id })
      ).familyId,
      revokedAt: null
    });

    expect(activeTokens).toBe(0);
  });
});
