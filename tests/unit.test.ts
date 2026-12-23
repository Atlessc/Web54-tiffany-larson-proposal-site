import { it, expect } from "vitest";
import { schema } from "../src/validation";
import { pages, projects } from "../src/content";
import { meta } from "../src/seo";
const valid = {
  first: " Bea ",
  last: "Test",
  email: "test@example.org",
  message: "Hello",
  subject: "Job",
  website: "",
};
it("trims input", () => expect(schema.parse(valid).first).toBe("Bea"));
it.each([
  { website: "spam" },
  { subject: "a\nb" },
  { email: "bad" },
  { message: " " },
  { last: "" },
  { first: "" },
  { message: "x".repeat(5001) },
])("rejects %i", (value) =>
  expect(schema.safeParse({ ...valid, ...value }).success).toBe(false),
);
it("preserves distinct canonical routes", () =>
  expect(
    new Set(pages.map((p) => meta(p.slug).alternates?.canonical)).size,
  ).toBe(9));
it("preserves artwork order and spelling", () => {
  expect(projects.at(-1)?.name).toBe("Blaseball Team Logos");
  expect(projects.flatMap((p) => p.labels)).toHaveLength(40);
});
