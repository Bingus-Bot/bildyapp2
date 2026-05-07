import { describe, expect, test } from "@jest/globals";
import {
  api,
  authHeader,
  createAuthenticatedCompanyUser,
  createClient,
  createProject,
} from "./helpers.js";

describe("project endpoints", () => {
  test("creates, lists, updates, archives, restores, and hard deletes projects", async () => {
    const user = await createAuthenticatedCompanyUser();
    const client = await createClient(user.accessToken);
    const clientId = client.body.data._id;

    const created = await createProject(user.accessToken, clientId, {
      name: "Renovation Project",
      projectCode: "PRJ-TEST",
    });

    expect(created.status).toBe(201);
    expect(created.body.data.client._id).toBe(clientId);

    const duplicate = await createProject(user.accessToken, clientId, {
      name: "Duplicate Project",
      projectCode: "PRJ-TEST",
    });

    expect(duplicate.status).toBe(409);

    const list = await api
      .get(`/api/project?page=1&limit=10&client=${clientId}&name=renovation&active=true&sort=-createdAt`)
      .set("Authorization", authHeader(user.accessToken));

    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);

    const projectId = created.body.data._id;

    const getOne = await api
      .get(`/api/project/${projectId}`)
      .set("Authorization", authHeader(user.accessToken));

    expect(getOne.status).toBe(200);
    expect(getOne.body.data.projectCode).toBe("PRJ-TEST");

    const updated = await api
      .put(`/api/project/${projectId}`)
      .set("Authorization", authHeader(user.accessToken))
      .send({
        notes: "Updated project notes",
        active: false,
      });

    expect(updated.status).toBe(200);
    expect(updated.body.data.active).toBe(false);

    const archived = await api
      .delete(`/api/project/${projectId}?soft=true`)
      .set("Authorization", authHeader(user.accessToken));

    expect(archived.status).toBe(200);

    const archivedList = await api
      .get("/api/project/archived")
      .set("Authorization", authHeader(user.accessToken));

    expect(archivedList.status).toBe(200);
    expect(archivedList.body.data).toHaveLength(1);

    const restored = await api
      .patch(`/api/project/${projectId}/restore`)
      .set("Authorization", authHeader(user.accessToken));

    expect(restored.status).toBe(200);
    expect(restored.body.data.deleted).toBe(false);

    const deleted = await api
      .delete(`/api/project/${projectId}`)
      .set("Authorization", authHeader(user.accessToken));

    expect(deleted.status).toBe(200);
  });
});
