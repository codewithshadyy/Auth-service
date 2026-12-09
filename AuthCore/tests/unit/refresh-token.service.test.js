
import {
  beforeEach,
  describe,
  expect,
  jest,
  test
} from "@jest/globals";

const mockRepository = {
  create: jest.fn(),
  findByHash: jest.fn(),
  markAsReplaced: jest.fn(),
  revokeById: jest.fn(),
  revokeFamily: jest.fn()
};

jest.unstable_mockModule(
  "../../src/modules/tokens/refresh-token.repository.js",
  () => ({
    default: mockRepository
  })
);

const { default: refreshTokenService } = await import(
  "../../src/modules/tokens/refresh-token.service.js"
);

describe("RefreshTokenService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("issue()", () => {
    test("should generate a refresh token and store only its hash", async () => {
      mockRepository.create.mockResolvedValue({ _id: "token-id-1" });

      const user = { id: "user-123" };

      const result = await refreshTokenService.issue(user);

      expect(result.refreshToken).toBeDefined();
      expect(typeof result.refreshToken).toBe("string");
      expect(result.refreshToken.length).toBeGreaterThan(20);

      expect(result.expiresAt).toBeInstanceOf(Date);
      expect(result.expiresAt.getTime()).toBeGreaterThan(Date.now());

      const savedToken = mockRepository.create.mock.calls[0][0];

      expect(savedToken.userId).toBe("user-123");
      expect(savedToken.tokenHash).not.toBe(result.refreshToken);
      expect(savedToken.tokenHash).toMatch(/^[a-f0-9]{64}$/);
      expect(savedToken.familyId).toBeDefined();
      expect(savedToken.expiresAt).toEqual(result.expiresAt);
    });
  });

  describe("rotate()", () => {
    test("should rotate a valid refresh token", async () => {
      const oldToken = {
        _id: "old-token-id",
        userId: "user-123",
        familyId: "family-123",
        expiresAt: new Date(Date.now() + 60_000),
        revokedAt: null,
        replacedByTokenHash: null
      };

      mockRepository.findByHash.mockResolvedValue(oldToken);
      mockRepository.create.mockResolvedValue({
        _id: "new-token-id"
      });
      mockRepository.markAsReplaced.mockResolvedValue({
        ...oldToken,
        revokedAt: new Date()
      });

      const result = await refreshTokenService.rotate("old-refresh-token");

      expect(result.refreshToken).toBeDefined();
      expect(result.refreshToken).not.toBe("old-refresh-token");
      expect(result.expiresAt).toBeInstanceOf(Date);

      expect(mockRepository.findByHash).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(mockRepository.markAsReplaced).toHaveBeenCalledTimes(1);

      const replacement = mockRepository.create.mock.calls[0][0];

      expect(replacement.userId).toBe("user-123");
      expect(replacement.familyId).toBe("family-123");
      expect(replacement.tokenHash).not.toBe(result.refreshToken);
    });

    test("should reject an empty refresh token", async () => {
      await expect(
        refreshTokenService.rotate("")
      ).rejects.toMatchObject({
        statusCode: 400,
        code: "REFRESH_TOKEN_REQUIRED"
      });

      expect(mockRepository.findByHash).not.toHaveBeenCalled();
    });

    test("should reject an unknown refresh token", async () => {
      mockRepository.findByHash.mockResolvedValue(null);

      await expect(
        refreshTokenService.rotate("unknown-token")
      ).rejects.toMatchObject({
        statusCode: 401,
        code: "INVALID_REFRESH_TOKEN"
      });
    });

    test("should reject an expired refresh token", async () => {
      mockRepository.findByHash.mockResolvedValue({
        _id: "expired-token",
        userId: "user-123",
        familyId: "family-123",
        expiresAt: new Date(Date.now() - 60_000),
        revokedAt: null,
        replacedByTokenHash: null
      });

      await expect(
        refreshTokenService.rotate("expired-token")
      ).rejects.toMatchObject({
        statusCode: 401,
        code: "REFRESH_TOKEN_EXPIRED"
      });

      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    test("should detect reuse and revoke the token family", async () => {
      mockRepository.findByHash.mockResolvedValue({
        _id: "used-token",
        userId: "user-123",
        familyId: "family-123",
        expiresAt: new Date(Date.now() + 60_000),
        revokedAt: new Date(),
        replacedByTokenHash: "replacement-hash"
      });

      await expect(
        refreshTokenService.rotate("previously-used-token")
      ).rejects.toMatchObject({
        statusCode: 401,
        code: "REFRESH_TOKEN_REUSE_DETECTED"
      });

      expect(mockRepository.revokeFamily).toHaveBeenCalledWith(
        "family-123"
      );
    });
  });
});
