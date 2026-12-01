import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const host = env.HOST || "127.0.0.1";
  const port = Number(env.PORT) || 5173;
  if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    console.log(
      "Raw value:",
      JSON.stringify(process.env.PORT),
    );
    throw new Error(
      "PORT must be an integer between 1 and 65535.",
    );
  }

  const apiBaseUrl =
    env.VITE_API_BASE_URL ||
    env.REACT_APP_API_BASE_URL ||
    env.VITE_BACKEND_URL ||
    "";

  if (apiBaseUrl) {
    process.env.VITE_API_BASE_URL = apiBaseUrl;
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host,
      port,
      strictPort: true,
    },
    resolve: {
      alias: {
        "@": fileURLToPath(
          new URL("./src", import.meta.url),
        ),
      },
    },
  };
});
