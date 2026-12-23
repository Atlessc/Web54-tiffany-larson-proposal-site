import { Resend } from "resend";
import type { Message } from "./validation";
export async function deliver(m: Message) {
  const {
    CONTACT_DELIVERY_MODE: mode,
    RESEND_API_KEY: key,
    CONTACT_TO_EMAIL: to,
    CONTACT_FROM_EMAIL: from,
  } = process.env;
  if (!mode || mode === "demo") return "demo";
  if (mode !== "resend" || !key || !to || !from)
    throw Error("Configuration incomplete");
  const { data, error } = await new Resend(key).emails.send({
    from,
    to,
    replyTo: m.email,
    subject: m.subject,
    text: m.first + " " + m.last + "\n" + m.email + "\n\n" + m.message,
  });
  if (error || !data?.id) throw Error("Delivery unavailable");
  return "accepted";
}
