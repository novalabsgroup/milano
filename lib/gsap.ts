"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);
  // Phones resize the viewport when the address bar shows/hides; do not recompute pinned sections for that.
  ScrollTrigger.config({ ignoreMobileResize: true });
  // Handy for inspecting timelines from the browser console during development.
  if (process.env.NODE_ENV !== "production") Object.assign(window, { gsap, ScrollTrigger });
}

export { gsap, ScrollTrigger, Flip, useGSAP };
