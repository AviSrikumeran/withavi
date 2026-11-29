"use client";

import { useState } from "react";

export function PickForm({ variantId }: { variantId: string }) {
  const [reason, setReason] = useState("");
  const [secret, setSecret] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  function send(_vote: "yes" | "no") {
    setStatus("error");
    setMessage("The public page cannot write.");
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <input type="hidden" name="variantId" value={variantId} />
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
