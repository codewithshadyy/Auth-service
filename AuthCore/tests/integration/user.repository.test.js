

import { jest, describe, test, expect, beforeAll, afterAll, beforeEach } from "@jest/globals";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import User from "../../src/modules/users/user.model.js";
import userRepository from "../../src/modules/users/user.repository.js";

let mongoServer;

describe("User Repository - Integration Tests", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  test("should create a user", async () => {
    const user = await userRepository.create({
      email: "developer@example.com",
      passwordHash: "hashed-password",
      displayName: "Developer"
    });

    expect(user.email).toBe("developer@example.com");
    expect(user.displayName).toBe("Developer");
  });

  test("should find a user by email", async () => {
    await userRepository.create({
      email: "developer@example.com",
      passwordHash: "hashed-password"
    });

    const user = await userRepository.findByEmail(
      "developer@example.com"
    );

    expect(user).not.toBeNull();
    expect(user.email).toBe("developer@example.com");
  });

  test("should not expose passwordHash in normal queries", async () => {
    await userRepository.create({
      email: "developer@example.com",
      passwordHash: "hashed-password"
    });

    const user = await userRepository.findByEmail(
      "developer@example.com"
    );

    expect(user.passwordHash).toBeUndefined();
  });

  test("should retrieve passwordHash when explicitly requested", async () => {
    await userRepository.create({
      email: "developer@example.com",
      passwordHash: "hashed-password"
    });

    const user = await userRepository.findByEmailWithPassword(
      "developer@example.com"
    );

    expect(user.passwordHash).toBe("hashed-password");
  });

  test("should prevent duplicate email addresses", async () => {
    await userRepository.create({
      email: "developer@example.com",
      passwordHash: "hashed-password"
    });

    await expect(
      userRepository.create({
        email: "developer@example.com",
        passwordHash: "another-hash"
      })
    ).rejects.toMatchObject({
      code: 11000
    });
  });

  test("should update a user", async () => {
    const user = await userRepository.create({
      email: "developer@example.com",
      passwordHash: "hashed-password"
    });

    const updatedUser = await userRepository.updateById(
      user._id,
      { displayName: "Updated Developer" }
    );

    expect(updatedUser.displayName).toBe("Updated Developer");
  });
});
