import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import {
  sanityApiVersion,
  sanityDataset,
  sanityProjectId,
} from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemas";
import { structure } from "./src/sanity/structure";

export default defineConfig({
  name: "al-muflihin-studio",
  title: "Pondok Pesantren Al-Muflihin CMS",
  basePath: "/studio",
  projectId: sanityProjectId || "unconfigured",
  dataset: sanityDataset,
  plugins: [
    structureTool({ structure }),
    visionTool({ defaultApiVersion: sanityApiVersion }),
  ],
  schema: {
    types: schemaTypes,
  },
});
