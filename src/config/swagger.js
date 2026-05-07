import swaggerJsdoc from "swagger-jsdoc";

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "BildyApp API",
      version: "1.0.0",
      description: "REST API for users, companies, clients, projects, and delivery notes.",
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Local development server",
      },
    ],
  },
  apis: ["./src/docs/*.js"],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
