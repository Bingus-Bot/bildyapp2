import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { config } from "../config/index.js";
import { User } from "../models/User.js";
import { notificationService } from "./notification.service.js";

let io = null;

const getTokenFromSocket = (socket) => {
  const authToken = socket.handshake.auth?.token;
  const headerToken = socket.handshake.headers.authorization;
  const token = authToken || headerToken;

  if (!token) {
    return null;
  }

  return token.startsWith("Bearer ") ? token.slice(7) : token;
};

const getCompanyRoom = (company) => company?.toString();

const emitToCompany = (eventName, payload) => {
  if (!io || !payload?.company) {
    return;
  }

  io.to(getCompanyRoom(payload.company)).emit(eventName, payload);
};

export const initSocketServer = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = getTokenFromSocket(socket);

      if (!token) {
        return next(new Error("Authentication token is required"));
      }

      const payload = jwt.verify(token, config.jwtAccessSecret);
      const user = await User.findById(payload.id);

      if (!user || user.deleted || !user.company) {
        return next(new Error("Invalid socket user"));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const room = getCompanyRoom(socket.user.company);
    socket.join(room);

    socket.emit("socket:connected", {
      company: room,
      user: socket.user._id,
    });
  });

  return io;
};

export const getSocketServer = () => io;

export const closeSocketServer = () => {
  if (io) {
    io.close();
    io = null;
  }
};

notificationService.on("client:new", (client) => {
  emitToCompany("client:new", client);
});

notificationService.on("project:new", (project) => {
  emitToCompany("project:new", project);
});

notificationService.on("deliverynote:new", (deliveryNote) => {
  emitToCompany("deliverynote:new", deliveryNote);
});

notificationService.on("deliverynote:signed", (deliveryNote) => {
  emitToCompany("deliverynote:signed", deliveryNote);
});
