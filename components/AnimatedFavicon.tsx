"use client";
import { useEffect } from "react";
import {
  ARTBOARD,
  MARK_PALETTE,
  revealCompound,
  revealInner,
} from "@/components/GrypsMark";

/** Animated favicon — Reveal mark with a subtle inner opacity pulse. */
export function AnimatedFavicon() {
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d")!;

    let raf: number;
    let lastUpdate = 0;
    const start = performance.now();
    const UPDATE_INTERVAL = 100;
    const CYCLE = 2.4;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    document.querySelectorAll<HTMLLinkElement>("link[rel='icon']").forEach((el) => el.remove());
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    document.head.appendChild(link);

    const BG = MARK_PALETTE.tile;
    const fieldPath = new Path2D(revealCompound("micro"));
    const innerPath = new Path2D(revealInner("micro"));
    // 26px mark inset 3px in the 32 tile
    const scale = 26 / ARTBOARD;
    const off = 3;

    function roundRect(
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function draw(now: number) {
      raf = requestAnimationFrame(draw);
      if (now - lastUpdate < UPDATE_INTERVAL) return;
      lastUpdate = now;

      const phase = reduceMotion ? 0.5 : (((now - start) / 1000) % CYCLE) / CYCLE;
      const innerAlpha = reduceMotion ? 1 : 0.82 + 0.18 * Math.sin(phase * Math.PI * 2);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, 32, 32);
      ctx.fillStyle = BG;
      roundRect(0, 0, 32, 32, 6);
      ctx.fill();

      ctx.setTransform(scale, 0, 0, scale, off, off);
      ctx.fillStyle = MARK_PALETTE.field;
      ctx.fill(fieldPath, "evenodd");
      ctx.globalAlpha = innerAlpha;
      ctx.fillStyle = MARK_PALETTE.inner;
      ctx.fill(innerPath);
      ctx.globalAlpha = 1;

      link.href = canvas.toDataURL("image/png");
    }

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return null;
}
