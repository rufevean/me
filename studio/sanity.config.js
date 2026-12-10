import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { post } from "./schemaTypes/post.js";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET || "production";

if (!/^[a-z0-9]{8}$/.test(projectId || "")) {
  throw new Error(
    "Set SANITY_STUDIO_PROJECT_ID to the 8-character project ID in studio/.env before running Sanity Studio.",
  );
}

if (!/^[a-z0-9_-]+$/.test(dataset)) {
  throw new Error("SANITY_STUDIO_DATASET must be a valid Sanity dataset name.");
}

export default defineConfig({
  name: "portfolio",
  title: "Dheeraj Chowdary — Field Notes",
  projectId,
  dataset,
  plugins: [structureTool()],
  schema: {
    types: [post],
  },
});
