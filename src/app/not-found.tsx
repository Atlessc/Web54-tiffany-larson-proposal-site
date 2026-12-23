import { Mark } from "@/brand";
import Link from "next/link";
export default function Missing() {
  return (
    <section className="missing">
      <h1 aria-label="404">
        {[4, 0, 4].map((n, i) => (
          <Mark key={i} id={"digit-" + n} />
        ))}
      </h1>
      <p>This page is off the drawing board.</p>
      <Link href="/#work">Return to work</Link> ·{" "}
      <Link href="/contact">Contact Tiffany</Link>
    </section>
  );
}
