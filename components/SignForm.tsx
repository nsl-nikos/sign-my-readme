"use client";

import { useEffect, useState, useTransition } from "react";
import { removeSignature, sendSignature } from "@/app/actions";
import type { Status } from "@/lib/store/types";
import { cleanStrokes, type Stroke } from "@/lib/strokes";
import { Pad } from "./Pad";

// a drawing from the front page, it goes on the wall of whoever logs in
export const mineKey = "my signature";

type Props = {
  owner: string;
  // null when logged out
  user: string | null;
  signed: Status | null;
  // signing your own wall
  own?: boolean;
};

export function SignForm({ owner, user, signed, own }: Props) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [error, setError] = useState("");
  const [again, setAgain] = useState(false);
  const [pending, start] = useTransition();
  const key = `signature/${owner}`;

  const submit = (clean: Stroke[]) =>
    start(async () => {
      const result = await sendSignature(owner, clean);
      if ("error" in result) return setError(result.error);
      setStrokes([]);
      setAgain(false);
    });

  // the login leaves the page, so the drawing waits here until they are back
  useEffect(() => {
    const from = own && sessionStorage.getItem(mineKey) ? mineKey : key;
    const saved = sessionStorage.getItem(from);
    if (!saved) return;
    sessionStorage.removeItem(from);
    const clean = cleanStrokes(JSON.parse(saved));
    if (!clean) return;
    setStrokes(clean);
    // the button they pressed said send. an old signature isnt replaced without asking
    if (user && !signed) submit(clean);
    else setAgain(true);
  }, [key]);

  const send = () => {
    const clean = cleanStrokes(strokes);
    if (!clean) return setError("That drawing is too small or too detailed. Clear it and try again.");
    setError("");
    if (!user) {
      sessionStorage.setItem(key, JSON.stringify(clean));
      location.href = `/api/login?next=${encodeURIComponent(`/u/${owner}`)}`;
      return;
    }
    submit(clean);
  };

  if (signed && (!again || signed === "hidden")) {
    return (
      <div className="sheet done">
        <p role="status">
          {signed === "shown" && "Your signature is on the wall."}
          {signed === "waiting" && `Sent. It goes on the wall once ${owner} approves it.`}
          {signed === "hidden" && `${owner} took your signature off the wall.`}
        </p>
        <div className="under">
          {signed !== "hidden" && (
            <button className="link" onClick={() => setAgain(true)}>
              Sign again
            </button>
          )}
          <button className="link" disabled={pending} onClick={() => start(() => removeSignature(owner))}>
            Delete my signature
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Pad strokes={strokes} onChange={setStrokes} disabled={pending}>
        <button className="main" disabled={strokes.length === 0 || pending} onClick={send}>
          {pending ? "Sending" : user ? "Send signature" : "Log in with GitHub and send"}
        </button>
      </Pad>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <p className="note">
        {user ? `Signing as ${user}. ` : "Your GitHub name and picture go under it. "}
        {signed
          ? "The new one replaces your old signature."
          : own
            ? "It goes up right away, this wall is yours."
            : `${owner} approves it before anyone sees it.`}
      </p>
    </>
  );
}
