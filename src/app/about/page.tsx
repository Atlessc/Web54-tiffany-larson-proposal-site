import { Schema, meta, viewportFor } from "@/seo";
import { review } from "./review/config";
import { AboutReview } from "./review/controller";
import { Composition, type Concept } from "./concepts";
import OriginalAbout from "./original";
import "./about.css";

export const metadata = meta("about"),
  viewport = viewportFor("about");

function Published({ choice }: { choice: Concept | "original" }) {
  return choice === "original" ? (
    <OriginalAbout />
  ) : (
    <Composition concept={choice} />
  );
}
export default function About() {
  return (
    <>
      <Schema slug="about" />
      {review.enabled ? (
        <AboutReview initial={review.initial} />
      ) : (
        <Published choice={review.published} />
      )}
    </>
  );
}
