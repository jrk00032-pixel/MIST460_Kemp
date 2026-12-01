import { defineConfig } from "vite";

const api = "http://127.0.0.1:8000";

export default defineConfig({
  base: "./",
  server: {
    proxy: {
      "/check_room_availability": api,
      "/get_occupancy_status_for_all_rooms": api,
    },
  },
});
