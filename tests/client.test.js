import { describe, expect, test } from "@jest/globals";
import {
  api,
  authHeader,
  createAuthenticatedCompanyUser,
  createClient,
} from "./helpers.js";

describe("client endpoints", () => {
  test("creates, lists, updates, archives, restores, and hard deletes clients", async () => {
    const user = await createAuthenticatedCompanyUser();

    const created = await createClient(user.accessToken, {
      name: "Garcia Builders",
      cif: "B11111111",
    });

    expect(created.status).toBe(201);
    expect(created.body.data.company).toBe(user.company._id);

    const duplicate = await createClient(user.accessToken, {
      name: "Duplicate CIF",
      cif: "B11111111",
    });

    expect(duplicate.status).toBe(409);

    const list = await api
      .get("/api/client?page=1&limit=10&name=garcia&sort=-createdAt")
      .set("Authorization", authHeader(user.accessToken));

    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.pagination.totalItems).toBe(1);

    const clientId = created.body.data._id;

    const getOne = await api
      .get(`/api/client/${clientId}`)
      .set("Authorization", authHeader(user.accessToken));

    expect(getOne.status).toBe(200);
    expect(getOne.body.data.name).toBe("Garcia Builders");

    const updated = await api
      .put(`/api/client/${clientId}`)
      .set("Authorization", authHeader(user.accessToken))
      .send({
        phone: "699999999",
      });

    expect(updated.status).toBe(200);
    expect(updated.body.data.phone).toBe("699999999");

    const archived = await api
      .delete(`/api/client/${clientId}?soft=true`)
      .set("Authorization", authHeader(user.accessToken));

    expect(archived.status).toBe(200);

    const archivedList = await api
      .get("/api/client/archived")
      .set("Authorization", authHeader(user.accessToken));

    expect(archivedList.status).toBe(200);
    expect(archivedList.body.data).toHaveLength(1);

    const restored = await api
      .patch(`/api/client/${clientId}/restore`)
      .set("Authorization", authHeader(user.accessToken));

    expect(restored.status).toBe(200);
    expect(restored.body.data.deleted).toBe(false);

    const deleted = await api
      .delete(`/api/client/${clientId}`)
      .set("Authorization", authHeader(user.accessToken));

    expect(deleted.status).toBe(200);

    const missing = await api
      .get(`/api/client/${clientId}`)
      .set("Authorization", authHeader(user.accessToken));

    expect(missing.status).toBe(404);
  });
});
