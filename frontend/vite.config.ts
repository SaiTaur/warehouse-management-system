import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ["VITE_", "API_BASE_URL", "HOST", "PORT"]);
  const apiOrigin = env.API_BASE_URL?.replace(/\/+$/, "");
  return {
    plugins: [react()],
    server: {
      host: env.HOST || "127.0.0.1",
      port: Number(env.PORT || 5173),
      strictPort: true,
    },
    define: {
      "import.meta.env.VITE_API_BASE_URL": JSON.stringify(
        env.VITE_API_BASE_URL || (apiOrigin ? apiOrigin + "/api" : "http://127.0.0.1:8000/api")
      ),
    },
  };
});
