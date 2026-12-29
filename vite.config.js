import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base: the build works at a domain root or under any path.
export default defineConfig({ base: "./", plugins: [react()] });
