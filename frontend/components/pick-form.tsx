"use client";

import { useState } from "react";

export function PickForm({ variantId }: { variantId: string }) {
  const [reason, setReason] = useState("");
  const [secret, setSecret] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  async function send(vote: "yes" | "no") {
    setStatus("saving");
    setMessage("");
    const response = await fetch("/api/lab/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ variantId, vote, reason, secret }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus("error");
      setMessage(body.error ?? "The archive did not take that.");
      return;
    }
    setStatus("saved");
    setMessage(vote === "yes" ? "Kept. The next round will see it." : "Set aside.");
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <label>
        One line on why
        <input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={200} />
      </label>
      <label>
        Lab secret
        <input value={secret} onChange={(event) => setSecret(event.target.value)} type="password" />
      </label>
      <div className="row">
        <button className="control" type="button" disabled={status === "saving"} onClick={() => send("yes")}>
          Yes
        </button>
        <button className="control teal" type="button" disabled={status === "saving"} onClick={() => send("no")}>
          No
        </button>
      </div>
      {message ? <p className="form-error">{message}</p> : null}
    </form>
  );
}
