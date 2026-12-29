"use client";

import { useEffect } from "react";
import { ARTBOARD, MARK_PALETTE, revealCompound, revealInner } from "@/components/GrypsMark";

/**
 * Browser-tab pulse for the Reveal inner bar.
 * Crawlable PNG/ICO stay in the document so Google Search can still fetch the mark.
 */
export function AnimatedFavicon() {
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const drawCtx = ctx;

    let raf = 0;
    let lastUpdate = 0;
    const start = performance.now();
    const UPDATE_INTERVAL = 100;
    const CYCLE = 2.4;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    link.setAttribute("data-gryps-animated-favicon", "true");
    document.head.appendChild(link);

    const fieldPath = new Path2D(revealCompound("micro"));
    const innerPath = new Path2D(revealInner("micro"));
    const scale = 26 / ARTBOARD;
    const off = 3;

    function roundRect(x: number, y: number, w: number, h: number, r: number) {
      drawCtx.beginPath();
      drawCtx.moveTo(x + r, y);
      drawCtx.lineTo(x + w - r, y);
      drawCtx.quadraticCurveTo(x + w, y, x + w, y + r);
      drawCtx.lineTo(x + w, y + h - r);
      drawCtx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      drawCtx.lineTo(x + r, y + h);
      drawCtx.quadraticCurveTo(x, y + h, x, y + h - r);
      drawCtx.lineTo(x, y + r);
      drawCtx.quadraticCurveTo(x, y, x + r, y);
      drawCtx.closePath();
    }

    function draw(now: number) {
      raf = requestAnimationFrame(draw);
      if (now - lastUpdate < UPDATE_INTERVAL) return;
      lastUpdate = now;

      const phase = reduceMotion ? 0.5 : (((now - start) / 1000) % CYCLE) / CYCLE;
      const innerAlpha = reduceMotion
        ? 1
        : 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(phase * Math.PI * 2));

      drawCtx.setTransform(1, 0, 0, 1, 0, 0);
      drawCtx.globalAlpha = 1;
      drawCtx.clearRect(0, 0, 32, 32);
      drawCtx.fillStyle = MARK_PALETTE.tile;
      roundRect(0, 0, 32, 32, 6);
      drawCtx.fill();

      drawCtx.setTransform(scale, 0, 0, scale, off, off);
      drawCtx.fillStyle = MARK_PALETTE.field;
      drawCtx.fill(fieldPath, "evenodd");
      drawCtx.globalAlpha = innerAlpha;
      drawCtx.fillStyle = MARK_PALETTE.inner;
      drawCtx.fill(innerPath);
      drawCtx.globalAlpha = 1;

      link.href = canvas.toDataURL("image/png");
    }

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      link.remove();
    };
  }, []);

  return null;
}
