const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173",
    specPattern: "cypress/e2e/**/*.spec.ts",
    supportFile: "cypress/support/e2e.js", // must exist
    defaultCommandTimeout: 8000,
    pageLoadTimeout: 10000,

    setupNodeEvents(on, config) {
      on("task", {
        log(message) {
          // eslint-disable-next-line no-console
          console.log(message);
          return null;
        },
      });

      return config;
    },
  },

  video: true,
  videosFolder: "cypress/videos",
  screenshotsFolder: "cypress/screenshots",
  reporter: "spec",
});