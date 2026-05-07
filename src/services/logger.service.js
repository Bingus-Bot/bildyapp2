import { config } from "../config/index.js";

const shouldSendToSlack = () => {
  return Boolean(config.slackWebhookUrl) && process.env.NODE_ENV !== "test";
};

const buildSlackMessage = (error, req) => {
  const timestamp = new Date().toISOString();
  const stack = error.stack || "No stack trace available";

  return {
    text: `BildyApp 5XX error on ${req.method} ${req.originalUrl}`,
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: "BildyApp 5XX Error",
        },
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Timestamp:*\n${timestamp}`,
          },
          {
            type: "mrkdwn",
            text: `*Route:*\n${req.originalUrl}`,
          },
          {
            type: "mrkdwn",
            text: `*Method:*\n${req.method}`,
          },
          {
            type: "mrkdwn",
            text: `*Message:*\n${error.message || "Internal server error"}`,
          },
        ],
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Stack trace:*\n\`\`\`${stack.slice(0, 2500)}\`\`\``,
        },
      },
    ],
  };
};

export const loggerService = {
  async logServerError(error, req) {
    if (!shouldSendToSlack()) {
      return;
    }

    const response = await fetch(config.slackWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildSlackMessage(error, req)),
    });

    if (!response.ok) {
      throw new Error(`Slack logging failed with status ${response.status}`);
    }
  },
};
