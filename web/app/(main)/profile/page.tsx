"use client";

import { redirect } from "next/navigation";
import { useEffect } from "react";

// /profile → /settings for now
export default function ProfileRedirect() {
  useEffect(() => { redirect("/settings"); }, []);
  return null;
}
