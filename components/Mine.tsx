"use client";

import { useEffect, useState } from "react";
import type { Status } from "@/lib/store/types";
import { mineKey, SignForm } from "./SignForm";

type Props = {
  login: string;
  signed: Status | null;
  // nobody is on the wall yet
  first: boolean;
};

// signing your own wall. on a new one, or when they come from the front page with a drawing
export function Mine({ login, signed, first }: Props) {
  const [open, setOpen] = useState(first);
  useEffect(() => {
    if (sessionStorage.getItem(mineKey)) setOpen(true);
  }, []);
  return open && <SignForm owner={login} user={login} signed={signed} own />;
}
