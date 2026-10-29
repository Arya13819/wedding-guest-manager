"use client";
import { useEffect, useState } from "react";

/** The site origin, used to build absolute invitation links in the browser. */
export function useOrigin() {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  return origin;
}
