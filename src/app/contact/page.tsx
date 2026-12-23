import { Schema, meta, viewportFor } from "@/seo";
import { Mark } from "@/brand";
import Form from "./form";
export const metadata = meta("contact"),
  viewport = viewportFor("contact");
export default function Page() {
  return (
    <section className="contactPage">
      <Schema slug="contact" />
      <h1>
        <Mark id="talk" label="Let’s talk" />
        <svg aria-hidden viewBox="0 0 380 90">
          <path d="M3 83C78 3 231 95 341 20C302 36 287 19 310 16L366 3Q390 0 346 65Q327 75 345 27C255 128 113 22 3 83Z" />
        </svg>
      </h1>
      <Form demo={process.env.CONTACT_DELIVERY_MODE !== "resend"} />
    </section>
  );
}
