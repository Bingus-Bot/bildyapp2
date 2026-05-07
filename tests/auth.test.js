import { describe, expect, test } from "@jest/globals";
import {
  api,
  authHeader,
  registerUser,
  verifyUser,
  completeProfile,
  assignCompany,
} from "./helpers.js";

describe("user authentication flow", () => {
  test("registers, verifies, logs in, refreshes, changes password, invites, and deletes a user", async () => {
    const user = await registerUser();

    expect(user.response.status).toBe(201);
    expect(user.response.body.data.accessToken).toBeDefined();
    expect(user.response.body.data.verificationCode).toMatch(/^\d{6}$/);

    const loginBeforeValidation = await api
      .post("/api/user/login")
      .send({
        email: user.email,
        password: user.password,
      });

    expect(loginBeforeValidation.status).toBe(401);

    const validation = await verifyUser(user);
    expect(validation.status).toBe(200);
    expect(validation.body.data.status).toBe("verified");

    const login = await api
      .post("/api/user/login")
      .send({
        email: user.email,
        password: user.password,
      });

    expect(login.status).toBe(200);
    expect(login.body.data.accessToken).toBeDefined();

    const accessToken = login.body.data.accessToken;
    const refreshToken = login.body.data.refreshToken;

    const profile = await completeProfile(accessToken);
    expect(profile.status).toBe(200);
    expect(profile.body.data.name).toBe("Javier");

    const company = await assignCompany(accessToken);
    expect(company.status).toBe(200);
    expect(company.body.data.owner).toBeDefined();

    const me = await api
      .get("/api/user")
      .set("Authorization", authHeader(accessToken));

    expect(me.status).toBe(200);
    expect(me.body.data.company).toBeDefined();

    const refresh = await api
      .post("/api/user/refresh")
      .send({ refreshToken });

    expect(refresh.status).toBe(200);
    expect(refresh.body.data.accessToken).toBeDefined();

    const passwordChange = await api
      .put("/api/user/password")
      .set("Authorization", authHeader(accessToken))
      .send({
        currentPassword: user.password,
        newPassword: "87654321",
      });

    expect(passwordChange.status).toBe(200);

    const loginWithNewPassword = await api
      .post("/api/user/login")
      .send({
        email: user.email,
        password: "87654321",
      });

    expect(loginWithNewPassword.status).toBe(200);

    const invite = await api
      .post("/api/user/invite")
      .set("Authorization", authHeader(accessToken))
      .send({
        email: "guest@example.com",
      });

    expect(invite.status).toBe(201);
    expect(invite.body.data.role).toBe("guest");

    const logout = await api
      .post("/api/user/logout")
      .set("Authorization", authHeader(accessToken));

    expect(logout.status).toBe(200);

    const softDelete = await api
      .delete("/api/user?soft=true")
      .set("Authorization", authHeader(accessToken));

    expect(softDelete.status).toBe(200);
  });
});
