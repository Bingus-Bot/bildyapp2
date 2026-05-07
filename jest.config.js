export default {
  testEnvironment: "node",
  setupFiles: ["<rootDir>/tests/env.js"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
  collectCoverageFrom: [
    "src/**/*.js",
    "!src/index.js",
    "!src/docs/**",
  ],
  coverageDirectory: "coverage",
};
