import { describe, expect, test } from "@jest/globals";
import {
  api,
  authHeader,
  createAuthenticatedCompanyUser,
  createClient,
  createProject,
  createHoursDeliveryNote,
  createMaterialDeliveryNote,
} from "./helpers.js";

const signatureData =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=";

const createProjectFixture = async () => {
  const user = await createAuthenticatedCompanyUser();
  const client = await createClient(user.accessToken);
  const project = await createProject(user.accessToken, client.body.data._id);

  return {
    user,
    client: client.body.data,
    project: project.body.data,
  };
};

describe("delivery note endpoints", () => {
  test("creates, lists, gets, signs, downloads, and protects signed delivery notes", async () => {
    const { user, project } = await createProjectFixture();

    const material = await createMaterialDeliveryNote(user.accessToken, project._id);

    expect(material.status).toBe(201);
    expect(material.body.data.format).toBe("material");
    expect(material.body.data.client._id).toBe(project.client._id);

    const hours = await createHoursDeliveryNote(user.accessToken, project._id);

    expect(hours.status).toBe(201);
    expect(hours.body.data.format).toBe("hours");
    expect(hours.body.data.hours).toBe(10);

    const list = await api
      .get(`/api/deliverynote?page=1&limit=10&project=${project._id}&format=hours&signed=false&sort=-workDate`)
      .set("Authorization", authHeader(user.accessToken));

    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);

    const deliveryNoteId = hours.body.data._id;

    const getOne = await api
      .get(`/api/deliverynote/${deliveryNoteId}`)
      .set("Authorization", authHeader(user.accessToken));

    expect(getOne.status).toBe(200);
    expect(getOne.body.data.project._id).toBe(project._id);
    expect(getOne.body.data.user.email).toBe(user.email);

    const signed = await api
      .patch(`/api/deliverynote/${deliveryNoteId}/sign`)
      .set("Authorization", authHeader(user.accessToken))
      .send({ signatureData });

    expect(signed.status).toBe(200);
    expect(signed.body.data.signed).toBe(true);
    expect(signed.body.data.pdfPath).toContain("uploads/deliverynotes");

    const pdf = await api
      .get(`/api/deliverynote/pdf/${deliveryNoteId}`)
      .set("Authorization", authHeader(user.accessToken));

    expect(pdf.status).toBe(200);
    expect(pdf.headers["content-type"]).toContain("application/pdf");

    const deleteSigned = await api
      .delete(`/api/deliverynote/${deliveryNoteId}`)
      .set("Authorization", authHeader(user.accessToken));

    expect(deleteSigned.status).toBe(400);
  });

  test("deletes unsigned delivery notes and rejects projects from another company", async () => {
    const { user, project } = await createProjectFixture();
    const otherUser = await createAuthenticatedCompanyUser();
    const note = await createMaterialDeliveryNote(user.accessToken, project._id);

    const forbiddenProject = await createHoursDeliveryNote(otherUser.accessToken, project._id);
    expect(forbiddenProject.status).toBe(404);

    const deleted = await api
      .delete(`/api/deliverynote/${note.body.data._id}`)
      .set("Authorization", authHeader(user.accessToken));

    expect(deleted.status).toBe(200);
  });
});
