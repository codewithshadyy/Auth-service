

import { jest, describe, test, expect, beforeAll, afterAll, beforeEach } from "@jest/globals";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongoServer;
let app;

describe("User Registration API", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();

    process.env.MONGODB_URI = mongoServer.getUri();

   
    const appModule = await import("../../src/app.js");
    app = appModule.default;

    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await mongoose.connection.collection("users").deleteMany({});
  });

  test("should register a user successfully", async () => {
    const response = await request(app)
      .post("/api/v1/users")
      .send({
        email: "developer@example.com",
        password: "StrongPassword123!",
        displayName: "Developer"
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe(
      "developer@example.com"
    );
    expect(response.body.data.user.roles).toEqual(["user"]);
  });

  test("should reject invalid email addresses", async () => {
    const response = await request(app)
      .post("/api/v1/users")
      .send({
        email: "not-an-email",
        password: "StrongPassword123!"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  test("should reject weak passwords", async () => {
    const response = await request(app)
      .post("/api/v1/users")
      .send({
        email: "developer@example.com",
        password: "short"
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  test("should reject attempts to assign admin privileges", async () => {
    const response = await request(app)
      .post("/api/v1/users")
      .send({
        email: "developer@example.com",
        password: "StrongPassword123!",
        roles: ["admin"]
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  test("should reject duplicate email registrations", async () => {
    const user = {
      email: "developer@example.com",
      password: "StrongPassword123!",
      displayName: "Developer"
    };

    await request(app)
      .post("/api/v1/users")
      .send(user);

    const response = await request(app)
      .post("/api/v1/users")
      .send(user);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("EMAIL_ALREADY_EXISTS");
  });

  test("should return 404 for unknown routes", async () => {
    const response = await request(app)
      .get("/api/v1/unknown");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("ROUTE_NOT_FOUND");
  });
});
