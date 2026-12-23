"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { schema, type Message } from "@/validation";
import { useState, useRef } from "react";
import { Mark } from "@/brand";
import { event } from "@/events";
const labels = {
  first: "First name",
  last: "Last name",
  email: "Email",
  subject: "Subject",
  message: "Message",
};
export default function Form({ demo }: { demo: boolean }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Message>({ resolver: zodResolver(schema) });
  const [status, set] = useState(""),
    busy = useRef(false);
  async function send(data: Message) {
    if (busy.current) return;
    busy.current = true;
    set("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      if (res.status === 429) {
        set("Please wait a minute and try again.");
        return;
      }
      if (!res.ok) throw Error();
      const { mode } = await res.json();
      if (mode === "accepted") event("Contact Submitted");
      else if (mode !== "demo") throw Error();
      set(mode);
    } catch {
      set("Delivery could not be confirmed. Please try again.");
      event("Contact Delivery Failed");
    } finally {
      busy.current = false;
    }
  }
  if (["accepted", "demo"].includes(status))
    return (
      <div role="status" className="success">
        <Mark id="thanks" label="Thank you!" />
        <p>
          {status === "demo"
            ? "Demo complete. Your message was not delivered."
            : "Your message was accepted for delivery."}
        </p>
        <button onClick={() => set("")}>Return to form</button>
      </div>
    );
  return (
    <form
      method="post"
      action="/api/contact"
      noValidate
      onSubmit={(e) => void handleSubmit(send)(e)}
    >
      {Object.keys(errors).length > 0 && (
        <strong role="alert">Check the highlighted fields below.</strong>
      )}
      <input hidden tabIndex={-1} autoComplete="off" {...register("website")} />
      {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => {
        const props = {
          ...register(k),
          required: true,
          "aria-invalid": !!errors[k],
          "aria-describedby": errors[k] ? k + "Error" : undefined,
        };
        return (
          <label key={k}>
            {labels[k]}
            {k === "message" ? (
              <textarea {...props} maxLength={5000} />
            ) : (
              <input
                {...props}
                type={k === "email" ? "email" : "text"}
                maxLength={k === "email" ? 254 : 120}
                autoComplete={
                  {
                    first: "given-name",
                    last: "family-name",
                    email: "email",
                    subject: "off",
                  }[k]
                }
              />
            )}
            <Mark id="swash" />
            {errors[k] && <small id={k + "Error"}>{errors[k].message}</small>}
          </label>
        );
      })}
      <button disabled={isSubmitting}>
        <Mark id="send" />
        {isSubmitting ? "Sending…" : "Send message"}
        <Mark id="outbound" />
      </button>
      {demo && <small>Demo only. Messages won’t be delivered.</small>}
      <strong role="alert">{status}</strong>
    </form>
  );
}
