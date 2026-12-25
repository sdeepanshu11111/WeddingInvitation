"use client";
import React, { useEffect, useState } from "react";
import { PriceTag } from "@/components/PriceTag";
import { updatesOwnLink } from "@/components/editor/ShareDialog";
import type { Project } from "@/lib/types";

/** The price beside "Get wedding link". An invite that already has its link keeps that link's own price, which can be
    lower than today's or already paid, so no amount is said there. */
export function PriceLine({ project, page }: { project: Project; page: boolean }) {
  const [own, setOwn] = useState(false);
  useEffect(() => setOwn(updatesOwnLink(project)), [project]);
  if (own) return <>This updates the link you already have. <b>Its price does not change.</b></>;
  return (
    <>
      The link is free. <b><PriceTag id={project.templateId} /> once</b> removes the watermark{page ? " from invitation and page" : ""}.
    </>
  );
}
