"use client";
import React from "react";
import type { Project } from "@/lib/types";
import { WeddingPage } from "./WeddingPage";

/** The sample page: buttons that need a real link do nothing here. */
export const Sample = ({ project, title }: { project: Project; title: string }) => <WeddingPage project={project} title={title} preview onRsvp={() => {}} onReplay={() => {}} />;
