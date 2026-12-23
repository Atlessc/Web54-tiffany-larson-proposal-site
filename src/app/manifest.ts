import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tiffany Larson — Graphic Designer",
    short_name: "Tiffany Larson",
    description: "Selected design work by Tiffany Larson",
    start_url: "/",
    display: "standalone",
    background_color: "#140b1b",
    theme_color: "#140b1b",
    icons: (["any", "maskable"] as const).flatMap((purpose) =>
      [192, 512].map((n) => ({
        purpose,
        type: "image/png",
        sizes: n + "x" + n,
        src:
          "/icons/" +
          (purpose === "any" ? "" : "maskable-") +
          "icon-" +
          n +
          "x" +
          n +
          ".png",
      })),
    ),
  };
}
