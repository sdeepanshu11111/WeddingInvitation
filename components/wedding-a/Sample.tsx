"use client";
import React from "react";
import type { Project } from "@/lib/types";
import { WeddingPage } from "./WeddingPage";

/** The preview route's page (app/sample-a): the example couple, with an RSVP button that goes nowhere. `held`: inside a
    box that does its own scrolling, as on the guest page. */
export const Sample = ({ project, title, held }: { project: Project; title: string; held?: boolean }) => {
  const page = <WeddingPage project={project} title={title} onRsvp={() => {}} onReplay={() => {}} preview />;
  return held ? <div style={{ position: "fixed", inset: 0, overflowY: "auto" }}>{page}</div> : page;
};
