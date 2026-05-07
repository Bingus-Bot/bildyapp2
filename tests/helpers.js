import request from "supertest";
import app from "../src/app.js";

export const api = request(app);

export const authHeader = (token) => `Bearer ${token}`;

export const address = {
  street: "Gran Via",
  number: "10",
  postal: "28013",
  city: "Madrid",
  province: "Madrid",
};

const uniqueValue = () => `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

export const registerUser = async (overrides = {}) => {
  const email = overrides.email || `user-${uniqueValue()}@example.com`;
  const password = overrides.password || "12345678";

  const response = await api
    .post("/api/user/register")
    .send({
      email,
      password,
    });

  return {
    response,
    email,
    password,
    accessToken: response.body.data?.accessToken,
    refreshToken: response.body.data?.refreshToken,
    verificationCode: response.body.data?.verificationCode,
  };
};

export const verifyUser = async ({ accessToken, verificationCode }) => {
  return api
    .put("/api/user/validation")
    .set("Authorization", authHeader(accessToken))
    .send({
      code: verificationCode,
    });
};

export const completeProfile = async (accessToken, overrides = {}) => {
  return api
    .put("/api/user/register")
    .set("Authorization", authHeader(accessToken))
    .send({
      name: "Javier",
      lastName: "Suarez",
      phone: "612345678",
      nif: `123${Math.floor(Math.random() * 100000)}A`,
      birthDate: "2003-01-01",
      address,
      ...overrides,
    });
};

export const assignCompany = async (accessToken, overrides = {}) => {
  return api
    .patch("/api/user/company")
    .set("Authorization", authHeader(accessToken))
    .send({
      cif: `B${Math.floor(10000000 + Math.random() * 89999999)}`,
      name: "Bildy Test Company",
      address,
      isFreelance: false,
      ...overrides,
    });
};

export const createAuthenticatedCompanyUser = async (overrides = {}) => {
  const user = await registerUser(overrides);

  await verifyUser(user);
  await completeProfile(user.accessToken);
  const companyResponse = await assignCompany(user.accessToken, overrides.company || {});

  return {
    ...user,
    company: companyResponse.body.data,
  };
};

export const createClient = async (accessToken, overrides = {}) => {
  return api
    .post("/api/client")
    .set("Authorization", authHeader(accessToken))
    .send({
      name: "Construcciones Garcia",
      cif: `C${Math.floor(10000000 + Math.random() * 89999999)}`,
      email: `client-${uniqueValue()}@example.com`,
      phone: "612345678",
      address,
      ...overrides,
    });
};

export const createProject = async (accessToken, clientId, overrides = {}) => {
  return api
    .post("/api/project")
    .set("Authorization", authHeader(accessToken))
    .send({
      client: clientId,
      name: "Office Renovation",
      projectCode: `PRJ-${uniqueValue()}`,
      email: `project-${uniqueValue()}@example.com`,
      notes: "Initial notes",
      active: true,
      address,
      ...overrides,
    });
};

export const createHoursDeliveryNote = async (accessToken, projectId, overrides = {}) => {
  return api
    .post("/api/deliverynote")
    .set("Authorization", authHeader(accessToken))
    .send({
      project: projectId,
      format: "hours",
      description: "Painting and installation work",
      workDate: "2026-05-04",
      workers: [
        {
          name: "Javier Suarez",
          hours: 6,
        },
        {
          name: "Ana Garcia",
          hours: 4,
        },
      ],
      ...overrides,
    });
};

export const createMaterialDeliveryNote = async (accessToken, projectId, overrides = {}) => {
  return api
    .post("/api/deliverynote")
    .set("Authorization", authHeader(accessToken))
    .send({
      project: projectId,
      format: "material",
      description: "Delivered cement bags",
      workDate: "2026-05-04",
      material: "Cement",
      quantity: 25,
      unit: "bags",
      ...overrides,
    });
};
