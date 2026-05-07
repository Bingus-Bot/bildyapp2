import { loggerService } from "../services/logger.service.js";

export const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal server error";

  if (statusCode >= 500) {
    loggerService.logServerError(error, req).catch((loggerError) => {
      console.error("Slack logging failed:", loggerError.message);
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};
