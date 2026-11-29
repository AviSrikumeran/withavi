"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useState } from "react";
import type { Recipe } from "@withavi/shared";
import { withBase } from "@/lib/base-path";

const FLOAT = { type: "spring" as const, stiffness: 80, damping: 18, mass: 0.3 };
const WAVE = { type: "spring" as const, stiffness: 160, damping: 15, mass: 0.7 };
const SOFT = { type: "spring" as const, stiffness: 100, damping: 15 };
const POP = { type: "spring" as const, stiffness: 300, damping: 20 };
const EASE_UI = [0.22, 1, 0.36, 1] as const;

const stroke = {
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  vectorEffect: "non-scaling-stroke" as const,
};

export function AviCharacter({ recipe, hero = false }: { recipe: Recipe; hero?: boolean }) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const mood = recipe.mood;
  const [inhale, setInhale] = useState(false);
  const [lid, setLid] = useState(0);
  const [bounced, setBounced] = useState(false);
  const [hello, setHello] = useState<"rest" | "wave" | "wink">("rest");

  useEffect(() => {
    if (reduce) return;
    let timer = 0;
    const loop = () => {
      setInhale((value) => !value);
      timer = window.setTimeout(loop, 1700 + Math.random() * 600);
    };
    timer = window.setTimeout(loop, 500);
    return () => window.clearTimeout(timer);
  }, [reduce]);

  useEffect(() => {
    if (reduce || hello === "wink") return;
    let cancelled = false;
    let wait = 0;
    let shut = 0;
    let open = 0;
    let again = 0;
    const schedule = () => {
      wait = window.setTimeout(() => {
        if (cancelled) return;
        setLid(1);
        shut = window.setTimeout(() => setLid(0), 100);
        if (Math.random() < 1 / 6) {
          again = window.setTimeout(() => setLid(1), 200);
          open = window.setTimeout(() => setLid(0), 300);
        }
        schedule();
      }, 3200 + Math.random() * 4300);
    };
    schedule();
    return () => {
      cancelled = true;
      window.clearTimeout(wait);
      window.clearTimeout(shut);
      window.clearTimeout(open);
      window.clearTimeout(again);
    };
  }, [reduce, hello]);

  useEffect(() => {
    if (reduce || !hero) return;
    if (window.sessionStorage.getItem("withavi-hero-wave")) return;
    window.sessionStorage.setItem("withavi-hero-wave", "1");
    setHello("wave");
    const wink = window.setTimeout(() => setHello("wink"), 900);
    const rest = window.setTimeout(() => setHello("rest"), 1500);
    return () => {
      window.clearTimeout(wink);
      window.clearTimeout(rest);
    };
  }, [reduce, hero]);

  useEffect(() => {
    if (reduce || mood !== "win") return;
    setBounced(true);
    const timer = window.setTimeout(() => setBounced(false), 700);
    return () => window.clearTimeout(timer);
  }, [reduce, mood]);

  if (reduce) {
    return (
      <figure className="avi-frame avi-poster">
        <img
          src={withBase("/avi-pfp.png")}
          width={520}
          height={520}
          alt="Avi, still, in a coral hoodie and round teal glasses"
        />
      </figure>
    );
  }

  const reading = mood === "reading";
  const thinking = mood === "thinking";
  const pupilX = reading ? 10 : thinking ? -6 : 0;
  const pupilY = thinking ? -8 : mood === "oops" ? 3 : 0;
  const headTurn = hello === "wave" ? -7 : reading ? 3 : thinking ? -2 : 0;
  const leftLid = hello === "wink" || (mood === "wink" && hello === "rest") ? 1 : lid;

  return (
    <figure className="avi-frame">
      <svg viewBox="0 0 400 400" role="img" aria-label={`Avi, ${mood}`}>
        <defs>
          <clipPath id={`${uid}-left`}>
            <circle cx="158" cy="176" r="30" />
          </clipPath>
          <clipPath id={`${uid}-right`}>
            <circle cx="242" cy="176" r="30" />
          </clipPath>
        </defs>
        <motion.g
          animate={{ y: inhale ? 4 : 0, scaleY: inhale ? 1.015 : 1 }}
          transition={FLOAT}
          style={{ originX: "200px", originY: "280px" }}
        >
          <path d="M92 250c10 90 206 90 216 0V214c-18-16-198-16-216 0z" fill="#F05454" stroke="#321600" strokeWidth="4" {...stroke} />
          <path d="M128 214c8 28 136 28 144 0" fill="#EA5653" stroke="#321600" strokeWidth="3" {...stroke} />
        </motion.g>
        <motion.g
          animate={{
            y: (inhale ? 1.5 : 0) + (mood === "oops" ? 4 : 0) + (bounced ? -10 : 0),
            rotate: headTurn,
          }}
          transition={hello === "wave" || bounced ? (bounced ? POP : WAVE) : { ...SOFT, delay: 0.2 }}
          style={{ originX: "200px", originY: "190px" }}
        >
          <circle cx="200" cy="186" r="78" fill="#AB6626" stroke="#321600" strokeWidth="4" {...stroke} />
          <path d="M118 150c12-70 152-78 168-8-16-36-140-42-168 8z" fill="#382D17" stroke="#321600" strokeWidth="3" {...stroke} />
          <motion.g animate={{ x: pupilX, y: pupilY }} transition={{ duration: 0.4, ease: EASE_UI }}>
            <Eye uid={uid} side="left" lid={leftLid} />
            <Eye uid={uid} side="right" lid={hello === "wink" ? 0 : lid} />
          </motion.g>
          <Mouth mood={mood} />
        </motion.g>
      </svg>
      <figcaption className="placeholder">Layered drawing. A Rive file comes later.</figcaption>
    </figure>
  );
}

function Eye({ uid, side, lid }: { uid: string; side: "left" | "right"; lid: number }) {
  const cx = side === "left" ? 158 : 242;
  return (
    <g>
      <circle cx={cx} cy="176" r="34" fill="#F1DAAE" stroke="#556D59" strokeWidth="6" {...stroke} />
      <circle cx={cx} cy="176" r="28" fill="none" stroke="#1C1400" strokeWidth="3" {...stroke} />
      <g clipPath={`url(#${uid}-${side})`}>
        <circle cx={cx} cy="180" r="9" fill="#1C1400" />
        <motion.rect
          x={cx - 36}
          y={148}
          width="72"
          height="36"
          fill="#AB6626"
          animate={{ y: lid ? 16 : 0 }}
          transition={{ duration: 0.1 }}
        />
      </g>
    </g>
  );
}

function Mouth({ mood }: { mood: Recipe["mood"] }) {
  if (mood === "thinking" || mood === "oops") {
    return <path d="M176 230c10 8 38 8 48 0" fill="none" stroke="#1C1400" strokeWidth="3" {...stroke} />;
  }
  const ry = mood === "win" ? 16 : mood === "reading" ? 8 : 12;
  return <ellipse cx="200" cy="228" rx="18" ry={ry} fill="#D6581C" stroke="#1C1400" strokeWidth="3" {...stroke} />;
}
