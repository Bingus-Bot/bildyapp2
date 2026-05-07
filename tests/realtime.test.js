import { createServer } from "node:http";
import { describe, expect, test, afterEach } from "@jest/globals";
import { io as createSocketClient } from "socket.io-client";
import app from "../src/app.js";
import {
  closeSocketServer,
  initSocketServer,
} from "../src/services/socket.service.js";
import {
  createAuthenticatedCompanyUser,
  createClient,
} from "./helpers.js";

let server;

const listen = async () => {
  server = createServer(app);
  initSocketServer(server);

  await new Promise((resolve) => {
    server.listen(0, resolve);
  });

  return server.address().port;
};

const closeServer = async () => {
  closeSocketServer();

  if (server) {
    await new Promise((resolve) => {
      server.close(resolve);
    });
    server = null;
  }
};

const connectSocket = async (port, token) => {
  const socket = createSocketClient(`http://localhost:${port}`, {
    auth: {
      token: `Bearer ${token}`,
    },
    transports: ["websocket"],
  });

  await new Promise((resolve, reject) => {
    socket.on("socket:connected", resolve);
    socket.on("connect_error", reject);
  });

  return socket;
};

afterEach(async () => {
  await closeServer();
});

describe("realtime notifications", () => {
  test("authenticates sockets and emits client:new to the user's company room", async () => {
    const user = await createAuthenticatedCompanyUser();
    const port = await listen();
    const socket = await connectSocket(port, user.accessToken);

    const eventPromise = new Promise((resolve) => {
      socket.once("client:new", resolve);
    });

    const created = await createClient(user.accessToken, {
      name: "Realtime Client",
    });

    expect(created.status).toBe(201);

    const event = await eventPromise;
    expect(event.name).toBe("Realtime Client");
    expect(event.company).toBe(user.company._id);

    socket.close();
  });

  test("rejects sockets without a JWT token", async () => {
    const port = await listen();
    const socket = createSocketClient(`http://localhost:${port}`, {
      transports: ["websocket"],
    });

    const error = await new Promise((resolve) => {
      socket.on("connect_error", resolve);
    });

    expect(error.message).toBe("Authentication token is required");
    socket.close();
  });
});
