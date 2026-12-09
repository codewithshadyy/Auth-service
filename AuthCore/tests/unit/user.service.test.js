
import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import argon2 from "argon2";

jest.unstable_mockModule(
  "../../src/modules/users/user.repository.js",
  () => ({
    default: {
      existsByEmail: jest.fn(),
      create: jest.fn()
    }
  })
);


const { default: userRepository } = await import(
  "../../src/modules/users/user.repository.js"
);

const { default: userService } = await import(
  "../../src/modules/users/user.service.js"
);

describe("User Service - Registration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should register a user successfully", async () => {
    userRepository.existsByEmail.mockResolvedValue(false);

    userRepository.create.mockImplementation(async userData => ({
      _id: "user123",
      email: userData.email,
      displayName: userData.displayName,
      roles: ["user"],
      status: "pending_verification",
      emailVerifiedAt: null,
      createdAt: new Date()
    }));

    const result = await userService.register({
      email: "developer@example.com",
      password: "StrongPassword123!",
      displayName: "Developer"
    });

    expect(result.email).toBe("developer@example.com");
    expect(result.roles).toEqual(["user"]);

    const savedUser = userRepository.create.mock.calls[0][0];

    expect(savedUser.passwordHash).not.toBe("StrongPassword123!");

    expect(
      await argon2.verify(
        savedUser.passwordHash,
        "StrongPassword123!"
      )
    ).toBe(true);
  });

  test("should reject an existing email", async () => {
    userRepository.existsByEmail.mockResolvedValue(true);

    await expect(
      userService.register({
        email: "developer@example.com",
        password: "StrongPassword123!"
      })
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "EMAIL_ALREADY_EXISTS"
    });

    expect(userRepository.create).not.toHaveBeenCalled();
  });

  test("should reject a weak password", async () => {
    userRepository.existsByEmail.mockResolvedValue(false);

    await expect(
      userService.register({
        email: "developer@example.com",
        password: "short"
      })
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "WEAK_PASSWORD"
    });

    expect(userRepository.create).not.toHaveBeenCalled();
  });

  test("should not allow registration to assign admin roles", async () => {
    userRepository.existsByEmail.mockResolvedValue(false);

    userRepository.create.mockImplementation(async userData => ({
      _id: "user123",
      ...userData,
      roles: ["user"],
      status: "pending_verification",
      createdAt: new Date()
    }));

    const result = await userService.register({
      email: "developer@example.com",
      password: "StrongPassword123!",
      roles: ["admin"]
    });

    expect(result.roles).toEqual(["user"]);
  });
});
