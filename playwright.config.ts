import {
  defineConfig,
  devices,
} from "@playwright/test";
import {
  existsSync,
  readFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

declare const process: {
  env: Record<string, string | undefined>;
};

const apiEnvironmentFile = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "./.env",
);

if (existsSync(apiEnvironmentFile)) {
  const fileEnvironment = parseEnv(
    readFileSync(apiEnvironmentFile, "utf8"),
  );

  for (const name of [
    "UI_BASE_URL",
    "PLAYWRIGHT_JSON_OUTPUT_FILE",
    "EVAL_ADMIN_USERNAME",
    "EVAL_ADMIN_PASSWORD",
    "EVAL_AUDITOR_USERNAME",
    "EVAL_AUDITOR_PASSWORD",
    "EVAL_TECHNICIAN_USERNAME",
    "EVAL_TECHNICIAN_PASSWORD",
  ]) {
    if (
      process.env[name] === undefined &&
      fileEnvironment[name] !== undefined
    ) {
      process.env[name] = fileEnvironment[name];
    }
  }
}

const baseURL =
  process.env.UI_BASE_URL ||
  "http://127.0.0.1:5173";
const jsonOutputFile =
  process.env.PLAYWRIGHT_JSON_OUTPUT_FILE ||
  "test-results/results24.json";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ["list"],
    ["json", { outputFile: jsonOutputFile }],
    ["html", { open: "never" }],
  ],
  use: {
    ...devices["Desktop Chrome"],
    browserName: "chromium",
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  outputDir: "test-results",
});
