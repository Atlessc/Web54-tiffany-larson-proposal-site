import type { Concept } from "../concepts";

// Development previews the alternatives. Production keeps the original
// page until a winner is specified or a review build is explicitly requested.
export const review = {
  enabled:
    process.env.ABOUT_REVIEW === "true" ||
    (process.env.NODE_ENV === "development" &&
      process.env.ABOUT_REVIEW !== "false"),
  initial: "combined",
  published: "original",
} satisfies {
  enabled: boolean;
  initial: Concept;
  published: Concept | "original";
};
