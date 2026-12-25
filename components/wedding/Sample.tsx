"use client";
import React from "react";
import type { Project } from "@/lib/types";
import { WeddingPage } from "./WeddingPage";

/** The page with a made-up couple, for our own preview route (app/sample-page): its reply button does nothing. */
export const Sample = ({ project, title }: { project: Project; title: string }) => <WeddingPage project={project} title={title} onRsvp={() => {}} onReplay={() => {}} preview />;
