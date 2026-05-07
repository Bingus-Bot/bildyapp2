import { EventEmitter } from "node:events";

class NotificationService extends EventEmitter {}

export const notificationService = new NotificationService();

notificationService.on("user:registered", (user) => {
  console.log(`User registered: ${user.email}`);
});

notificationService.on("user:verified", (user) => {
  console.log(`User verified: ${user.email}`);
});

notificationService.on("user:invited", (user) => {
  console.log(`User invited: ${user.email}`);
});

notificationService.on("user:deleted", (user) => {
  console.log(`User deleted: ${user.email}`);
});