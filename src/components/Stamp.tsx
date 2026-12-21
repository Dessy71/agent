"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Hand-drawn rubber stamp. Ink-bled edges via feTurbulence displacement,
 * circular type via textPath. This is the moment: it lands like a stamp.
 */
export default function Stamp({
  label = "DISPATCHED",
  ring = "ACCRA DESK · AUTONOMOUS DISPATCH · GHANA ·",
  sub,
  size = 200,
  rotate = -11,
  delay = 0,
}: {
  label?: string;
  ring?: string;
  sub?: string;
  size?: number;
  rotate?: number;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { scale: 2.4, opacity: 0, rotate: rotate - 22 }}
      animate={reduce ? { opacity: 1 } : { scale: 1, opacity: 1, rotate }}
      transition={
        reduce
          ? { duration: 0.2 }
          : { delay, duration: 0.34, ease: [0.16, 1, 0.3, 1] }
      }
      style={{ width: size, height: size, transformOrigin: "50% 50%" }}
      className="pointer-events-none select-none"
      aria-hidden="true"
    >
      <svg viewBox="0 0 200 200" width={size} height={size}>
        <defs>
          <filter id="inkbleed" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.055 0.07"
              numOctaves="4"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <path
            id="ringtop"
            d="M 24,100 A 76,76 0 0 1 176,100"
            fill="none"
          />
          <path
            id="ringbot"
            d="M 30,100 A 70,70 0 0 0 170,100"
            fill="none"
          />
        </defs>

        <g
          filter="url(#inkbleed)"
          fill="#8E1B1B"
          stroke="#8E1B1B"
          style={{ fontFamily: "var(--font-jetbrains, monospace)" }}
        >
          <circle cx="100" cy="100" r="92" fill="none" strokeWidth="4.5" />
          <circle cx="100" cy="100" r="84" fill="none" strokeWidth="1.6" />
          <circle cx="100" cy="100" r="56" fill="none" strokeWidth="1.6" />

          <text fontSize="10.5" fontWeight="700" letterSpacing="2.4" stroke="none">
            <textPath href="#ringtop" startOffset="50%" textAnchor="middle">
              {ring}
            </textPath>
          </text>
          <text fontSize="9" fontWeight="500" letterSpacing="3.2" stroke="none">
            <textPath href="#ringbot" startOffset="50%" textAnchor="middle">
              {sub ?? "FILED " + new Date().toLocaleDateString("en-GB")}
            </textPath>
          </text>

          <text
            x="100"
            y="98"
            textAnchor="middle"
            stroke="none"
            style={{ fontFamily: "var(--font-bebas, sans-serif)" }}
            fontSize={label.length > 11 ? 27 : 34}
            letterSpacing="1.5"
          >
            {label}
          </text>
          <line x1="54" y1="110" x2="146" y2="110" strokeWidth="2" />
          <text
            x="100"
            y="132"
            textAnchor="middle"
            stroke="none"
            fontSize="10"
            fontWeight="700"
            letterSpacing="1.8"
          >
            {sub ? "CONFIRMED" : "SEMA · GH"}
          </text>
        </g>
      </svg>
    </motion.div>
  );
}
