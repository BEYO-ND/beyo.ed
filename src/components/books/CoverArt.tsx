'use client'

import type { CoverTheme } from '@/lib/types'

/**
 * Fully-illustrated A4 background scenes used by book covers.
 * Each is drawn on a 420x600 viewBox with slice-scaling so it
 * always covers the A4 page like a professional book jacket.
 */

/* ─────────────────────────── helpers ─────────────────────────── */

function Conifer({
  x,
  y,
  h,
  base,
  tip,
  edge,
}: {
  x: number
  y: number
  h: number
  base: string
  tip: string
  edge: string
}) {
  const w = h * 0.52
  const tiers = [
    { yTop: y, wTop: w * 0.35 },
    { yTop: y + h * 0.22, wTop: w * 0.65 },
    { yTop: y + h * 0.45, wTop: w },
  ]
  return (
    <g>
      {tiers.map((t, i) => (
        <path
          key={i}
          d={`M ${x} ${y + h} L ${t.yTop - (w - t.wTop) / 2} ${t.yTop + h * 0.55} L ${x + t.wTop / 2} ${t.yTop} L ${x + t.wTop + (w - t.wTop) / 2} ${t.yTop + h * 0.55} L ${x + w} ${y + h} Z`}
          fill={i === 2 ? base : i === 1 ? tip : edge}
        />
      ))}
    </g>
  )
}

function Cloud({ x, y, s, o }: { x: number; y: number; s: number; o: number }) {
  return (
    <g opacity={o} fill="#ffffff">
      <ellipse cx={x} cy={y} rx={s * 0.6} ry={s * 0.18} />
      <ellipse cx={x - s * 0.3} cy={y - s * 0.06} rx={s * 0.3} ry={s * 0.14} />
      <ellipse cx={x + s * 0.25} cy={y - s * 0.08} rx={s * 0.34} ry={s * 0.15} />
    </g>
  )
}

function Bird({ x, y, s, c }: { x: number; y: number; s: number; c: string }) {
  return (
    <g fill={c}>
      <path
        d={`M ${x - s} ${y} Q ${x - s * 0.3} ${y - s * 0.55} ${x} ${y} Q ${x + s * 0.3} ${y - s * 0.55} ${x + s} ${y} Q ${x} ${y + s * 0.2} ${x - s} ${y} Z`}
      />
      <circle cx={x} cy={y - s * 0.12} r={s * 0.22} />
      <rect
        x={x + s * 0.9}
        y={y - s * 0.06}
        width={s * 0.55}
        height={s * 0.14}
        rx={s * 0.07}
        fill="#f6a623"
      />
    </g>
  )
}

function Butterfly({
  x,
  y,
  s,
  c1,
  c2,
}: {
  x: number
  y: number
  s: number
  c1: string
  c2: string
}) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={s * 0.12} ry={s * 0.5} fill="#3b2b20" />
      <ellipse cx={x - s * 0.42} cy={y - s * 0.15} rx={s * 0.4} ry={s * 0.45} fill={c1} />
      <ellipse cx={x + s * 0.42} cy={y - s * 0.15} rx={s * 0.4} ry={s * 0.45} fill={c1} />
      <ellipse cx={x - s * 0.3} cy={y + s * 0.42} rx={s * 0.26} ry={s * 0.3} fill={c2} />
      <ellipse cx={x + s * 0.3} cy={y + s * 0.42} rx={s * 0.26} ry={s * 0.3} fill={c2} />
    </g>
  )
}

function Flower({
  x,
  y,
  s,
  petals,
  center,
}: {
  x: number
  y: number
  s: number
  petals: string
  center: string
}) {
  return (
    <g>
      {[0, 45, 90, 135].map((r) => (
        <ellipse
          key={r}
          cx={x}
          cy={y - s * 0.6}
          rx={s * 0.2}
          ry={s * 0.55}
          fill={petals}
          transform={`rotate(${r} ${x} ${y})`}
        />
      ))}
      <circle cx={x} cy={y} r={s * 0.3} fill={center} />
    </g>
  )
}

function Deer({
  x,
  y,
  s,
  c,
  darker,
}: {
  x: number
  y: number
  s: number
  c: string
  darker: string
}) {
  return (
    <g fill={c}>
      {/* body */}
      <ellipse cx={x} cy={y} rx={s * 0.62} ry={s * 0.34} />
      {/* neck + head */}
      <path
        d={`M ${x + s * 0.4} ${y - s * 0.1} L ${x + s * 0.62} ${y - s * 0.68} L ${x + s * 0.82} ${y - s * 0.62} L ${x + s * 0.66} ${y + s * 0.05} Z`}
      />
      <ellipse cx={x + s * 0.82} cy={y - s * 0.6} rx={s * 0.22} ry={s * 0.13} />
      <circle cx={x + s * 0.92} cy={y - s * 0.64} r={s * 0.025} fill="#222" />
      {/* antlers */}
      <path
        d={`M ${x + s * 0.78} ${y - s * 0.72} L ${x + s * 0.86} ${y - s * 0.95} M ${x + s * 0.83} ${y - s * 0.86} L ${x + s * 0.94} ${y - s * 0.86} M ${x + s * 0.72} ${y - s * 0.74} L ${x + s * 0.64} ${y - s * 0.98} M ${x + s * 0.67} ${y - s * 0.88} L ${x + s * 0.55} ${y - s * 0.9}`}
        stroke={darker}
        strokeWidth={s * 0.035}
        fill="none"
        strokeLinecap="round"
      />
      {/* legs */}
      <rect
        x={x - s * 0.5}
        y={y + s * 0.28}
        width={s * 0.09}
        height={s * 0.5}
        rx={s * 0.04}
        fill={darker}
      />
      <rect
        x={x - s * 0.26}
        y={y + s * 0.28}
        width={s * 0.09}
        height={s * 0.52}
        rx={s * 0.04}
        fill={darker}
      />
      <rect
        x={x + s * 0.28}
        y={y + s * 0.28}
        width={s * 0.09}
        height={s * 0.52}
        rx={s * 0.04}
        fill={darker}
      />
      <rect
        x={x + s * 0.46}
        y={y + s * 0.28}
        width={s * 0.09}
        height={s * 0.5}
        rx={s * 0.04}
        fill={darker}
      />
      {/* tail */}
      <ellipse cx={x - s * 0.6} cy={y - s * 0.2} rx={s * 0.08} ry={s * 0.14} fill="#ffffff" />
      {/* spots */}
      <circle cx={x - s * 0.2} cy={y - s * 0.08} r={s * 0.035} fill="#fff" opacity={0.85} />
      <circle cx={x - s * 0.05} cy={y - s * 0.14} r={s * 0.035} fill="#fff" opacity={0.85} />
      <circle cx={x + s * 0.1} cy={y - s * 0.05} r={s * 0.035} fill="#fff" opacity={0.85} />
    </g>
  )
}

function Fox({ x, y, s, c, dark }: { x: number; y: number; s: number; c: string; dark: string }) {
  // Side-view fox: pointed snout forward, bushy tail back, standing legs
  return (
    <g>
      {/* tail */}
      <path
        d={`M ${x - s * 0.55} ${y} Q ${x - s * 1.05} ${y - s * 0.1} ${x - s * 0.95} ${y - s * 0.45} Q ${x - s * 0.7} ${y - s * 0.28} ${x - s * 0.5} ${y - s * 0.16} Z`}
        fill={dark}
      />
      <circle cx={x - s * 0.97} cy={y - s * 0.42} r={s * 0.07} fill="#fff" />
      {/* body */}
      <ellipse cx={x + s * 0.1} cy={y - s * 0.12} rx={s * 0.5} ry={s * 0.24} fill={c} />
      {/* hind/front legs */}
      <rect
        x={x + s * 0.5}
        y={y - s * 0.02}
        width={s * 0.09}
        height={s * 0.36}
        rx={s * 0.04}
        fill={dark}
      />
      <rect x={x - s * 0.05} y={y} width={s * 0.08} height={s * 0.34} rx={s * 0.04} fill={dark} />
      <rect x={x - s * 0.28} y={y} width={s * 0.08} height={s * 0.34} rx={s * 0.04} fill={dark} />
      {/* neck + head with pointed snout */}
      <path
        d={`M ${x + s * 0.42} ${y - s * 0.16} L ${x + s * 0.6} ${y - s * 0.44} L ${x + s * 0.72} ${y - s * 0.24} L ${x + s * 0.98} ${y - s * 0.22} L ${x + s * 1.05} ${y - s * 0.16} L ${x + s * 0.68} ${y - s * 0.08} Z`}
        fill={c}
      />
      {/* ears */}
      <path
        d={`M ${x + s * 0.56} ${y - s * 0.44} L ${x + s * 0.52} ${y - s * 0.66} L ${x + s * 0.66} ${y - s * 0.5} Z`}
        fill={c}
      />
      <path
        d={`M ${x + s * 0.68} ${y - s * 0.46} L ${x + s * 0.7} ${y - s * 0.68} L ${x + s * 0.8} ${y - s * 0.5} Z`}
        fill={c}
      />
      {/* white muzzle tip + cheek */}
      <path
        d={`M ${x + s * 0.9} ${y - s * 0.22} Q ${x + s * 1.02} ${y - s * 0.14} ${x + s * 1.05} ${y - s * 0.16} Q ${x + s * 0.96} ${y - s * 0.06} ${x + s * 0.86} ${y - s * 0.12} Z`}
        fill="#fff"
      />
      <circle cx={x + s * 0.74} cy={y - s * 0.32} r={s * 0.025} fill="#222" />
      {/* chest */}
      <ellipse
        cx={x + s * 0.48}
        cy={y - s * 0.06}
        rx={s * 0.12}
        ry={s * 0.14}
        fill="#fff"
        opacity={0.85}
      />
    </g>
  )
}

function Heron({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g fill="#8fa8c8">
      <ellipse cx={x} cy={y} rx={s * 0.22} ry={s * 0.4} />
      <path
        d={`M ${x} ${y - s * 0.3} L ${x + s * 0.3} ${y - s * 0.72} L ${x + s * 0.4} ${y - s * 0.6} L ${x + s * 0.06} ${y - s * 0.1} Z`}
      />
      <path
        d={`M ${x + s * 0.36} ${y - s * 0.68} L ${x + s * 0.78} ${y - s * 0.6} L ${x + s * 0.36} ${y - s * 0.55} Z`}
        fill="#f6a623"
      />
      <path
        d={`M ${x - s * 0.1} ${y - s * 0.3} Q ${x - s * 0.55} ${y - s * 0.1} ${x - s * 0.15} ${y + s * 0.15} Z`}
        fill="#a7bdd9"
      />
      <path
        d={`M ${x + s * 0.05} ${y + s * 0.35} L ${x + s * 0.08} ${y + s * 0.75}`}
        stroke="#f6a623"
        strokeWidth={s * 0.045}
        fill="none"
      />
    </g>
  )
}

/* ─────────────────────────── themese ─────────────────────────── */

function NatureScene() {
  // decorative meadow flowers (sample has a lush flower bank at the bottom)
  const flowers = [
    { x: 36, y: 560, s: 18, p: '#e4002b', c: '#ffd24a' },
    { x: 74, y: 590, s: 22, p: '#e4002b', c: '#ffd24a' },
    { x: 112, y: 566, s: 16, p: '#ff6b6b', c: '#ffffff' },
    { x: 142, y: 592, s: 20, p: '#ffd24a', c: '#e4002b' },
    { x: 196, y: 578, s: 15, p: '#ffffff', c: '#ffd24a' },
    { x: 58, y: 596, s: 17, p: '#f48fb1', c: '#ffd24a' },
    { x: 166, y: 548, s: 14, p: '#e4002b', c: '#ffd24a' },
    { x: 96, y: 540, s: 13, p: '#ffffff', c: '#ff6b6b' },
    { x: 236, y: 592, s: 16, p: '#e4002b', c: '#ffd24a' },
    { x: 386, y: 574, s: 17, p: '#e4002b', c: '#ffd24a' },
    { x: 408, y: 596, s: 15, p: '#ffd24a', c: '#e4002b' },
    { x: 356, y: 598, s: 14, p: '#f48fb1', c: '#ffd24a' },
  ]
  // painterly overhanging foliage, top corners
  const clumps: [number, number, number, string][] = [
    [400, 20, 78, '#1e6640'],
    [352, 40, 62, '#2c7449'],
    [384, 70, 56, '#3d9c63'],
    [310, 16, 52, '#2c7449'],
    [44, 16, 64, '#245e3c'],
    [8, 46, 56, '#2f7a4e'],
    [30, 74, 48, '#3d9c63'],
  ]
  return (
    <g>
      {/* sky */}
      <rect width="420" height="350" fill="url(#nature-sky)" />
      {/* sun glow */}
      <circle cx="332" cy="84" r="96" fill="url(#nature-glow)" />
      <circle cx="332" cy="84" r="36" fill="#fff8d6" opacity="0.95" />
      <Cloud x={100} y={86} s={130} o={0.95} />
      <Cloud x={230} y={52} s={95} o={0.9} />
      <Cloud x={348} y={150} s={140} o={0.85} />

      {/* far blue mountains */}
      <path
        d="M0 262 L64 160 L112 236 L182 118 L262 252 L320 178 L420 254 L420 330 L0 330 Z"
        fill="#8fbcc0"
      />
      <path
        d="M64 160 L92 196 L78 206 Z M182 118 L212 160 L198 170 Z M320 178 L348 212 L334 222 Z"
        fill="#ffffff"
        opacity="0.85"
      />

      {/* pine treeline on the slopes */}
      <g>
        {Array.from({ length: 15 }).map((_, i) => (
          <Conifer
            key={i}
            x={i * 30 - 4}
            y={238 - (i % 3) * 13}
            h={56 + (i % 3) * 12}
            base="#28714a"
            tip="#2f8a56"
            edge="#1f623e"
          />
        ))}
      </g>
      {/* forest floor band */}
      <rect y="296" width="420" height="44" fill="url(#nature-forest)" />

      {/* overhanging foliage — small, top corners like the sample */}
      <g>
        {clumps.map(([cx, cy, r, col], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.6} fill={col} />
        ))}
        {/* blue jay on a top branch */}
        <Bird x={338} y={44} s={10} c="#2071b8" />
      </g>

      {/* rolling meadow */}
      <path d="M0 330 Q 110 302 210 310 Q 330 318 420 314 L420 400 L0 400 Z" fill="#4aa263" />
      <path d="M0 372 Q 120 340 240 350 Q 350 360 420 392 L420 560 L0 560 Z" fill="#57b06e" />
      {/* darker grass textures */}
      <g opacity="0.22" fill="#1f7a44">
        <ellipse cx={70} cy={392} rx={60} ry={12} />
        <ellipse cx={280} cy={384} rx={90} ry={14} />
        <ellipse cx={390} cy={430} rx={70} ry={12} />
        <ellipse cx={180} cy={430} rx={80} ry={12} />
        <ellipse cx={300} cy={490} rx={100} ry={14} />
      </g>

      {/* winding stream (bottom, like the sample) */}
      <path
        d="M104 600 Q 82 556 132 522 Q 190 486 280 478 Q 356 472 420 466 L420 600 Z"
        fill="url(#nature-water)"
      />
      {/* stream highlights */}
      <g stroke="#e4f6ff" strokeWidth="2.6" strokeLinecap="round" opacity="0.9">
        <path d="M150 540 h36 M186 512 h44 M280 494 h52 M330 484 h44 M128 574 h30 M150 596 h28" />
      </g>
      {/* lily pads */}
      <ellipse cx={330} cy={520} rx={22} ry={8} fill="#2e7d4f" />
      <ellipse cx={286} cy={556} rx={18} ry={7} fill="#3d9c63" />
      <circle cx={332} cy={518} r={4} fill="#f7b2d0" />

      {/* heron in the stream gap between logo and author box */}
      <Heron x={228} y={548} s={46} />

      {/* fish jumping */}
      <path d="M252 566 Q 264 556 276 566 Q 264 576 252 566 Z" fill="#f6a623" />
      <path d="M252 566 L244 560 L246 566 L244 572 Z" fill="#e08c1c" />

      {/* deer family (left, like the sample) */}
      <Deer x={62} y={432} s={58} c="#c98a4b" darker="#a06a35" />
      <Deer x={146} y={452} s={38} c="#b97c42" darker="#94602f" />
      {/* fox trotting by the stream */}
      <Fox x={172} y={500} s={40} c="#e2703a" dark="#a34e24" />

      {/* mushrooms */}
      <g>
        <rect x={26} y={598} width={7} height={11} rx={3} fill="#fff" />
        <path d="M18 598 Q 30 578 42 598 Z" fill="#e4002b" />
        <rect x={44} y={604} width={5} height={8} rx={2} fill="#fff" />
        <path d="M38 604 Q 48 590 57 604 Z" fill="#e4002b" opacity="0.9" />
      </g>

      {/* flower bank (bottom edges, like the sample) */}
      <g>
        {flowers.map((f, i) => (
          <Flower key={i} x={f.x} y={f.y} s={f.s} petals={f.p} center={f.c} />
        ))}
        {/* leaves between the flowers */}
        <g fill="#2f7a4e">
          <ellipse cx={52} cy={592} rx={12} ry={5} transform="rotate(30 52 592)" />
          <ellipse cx={126} cy={584} rx={12} ry={5} transform="rotate(-24 126 584)" />
          <ellipse cx={182} cy={596} rx={12} ry={5} transform="rotate(20 182 596)" />
          <ellipse cx={398} cy={586} rx={12} ry={5} transform="rotate(-18 398 586)" />
        </g>
      </g>

      {/* birds */}
      <Bird x={244} y={254} s={9} c="#c22" />
      <Bird x={272} y={240} s={11} c="#2071b8" />
      <Bird x={206} y={262} s={7} c="#c22" />
      {/* butterfly */}
      <Butterfly x={210} y={300} s={14} c1="#f6a623" c2="#e4002b" />
      {/* pollen sparkles */}
      <g fill="#fff">
        <circle cx={250} cy={420} r={2.2} opacity={0.9} />
        <circle cx={292} cy={444} r={1.8} opacity={0.8} />
        <circle cx={370} cy={410} r={2} opacity={0.7} />
        <circle cx={120} cy={480} r={1.8} opacity={0.75} />
      </g>
    </g>
  )
}

function OceanScene() {
  return (
    <g>
      <rect width="420" height="280" fill="url(#ocean-sky)" />
      <circle cx="90" cy="70" r="60" fill="url(#nature-glow)" />
      <circle cx="90" cy="70" r="26" fill="#fff8d6" />
      <Cloud x={300} y={64} s={110} o={0.9} />
      <Cloud x={160} y={100} s={80} o={0.8} />
      <path d="M0 236 Q 110 210 210 224 Q 320 240 420 222 L420 320 L0 320 Z" fill="#2e9bb5" />
      <path d="M0 280 Q 140 260 260 276 Q 350 286 420 278 L420 380 L0 380 Z" fill="#1f86a6" />
      {/* island + palms */}
      <ellipse cx={310} cy={382} rx={70} ry={20} fill="#e8d08b" />
      <rect
        x={330}
        y={318}
        width={7}
        height={64}
        rx={3}
        fill="#8a5a2b"
        transform="rotate(4 333 350)"
      />
      <path d="M333 320 Q 300 300 272 306 Q 300 316 312 336 Z" fill="#2f7a4e" />
      <path d="M333 320 Q 366 300 394 306 Q 366 316 354 336 Z" fill="#2f7a4e" />
      <path d="M333 320 Q 334 284 318 272 Q 344 286 338 322 Z" fill="#3d9c63" />
      <circle cx={340} cy={268} r={7} fill="#e4002b" />
      {/* sea to shore */}
      <path
        d="M0 380 Q 120 358 210 372 Q 330 388 420 372 L420 470 L0 470 Z"
        fill="url(#ocean-water)"
      />
      <g stroke="#dff6ff" strokeWidth="2.4" strokeLinecap="round" opacity="0.9">
        <path d="M60 400 h40 M300 396 h44 M110 424 h50 M240 420 h40 M90 448 h44 M320 444 h40" />
      </g>
      {/* beach */}
      <path
        d="M0 600 L0 452 Q 100 432 180 452 Q 260 472 420 458 L420 600 Z"
        fill="url(#ocean-sand)"
      />
      <circle cx={360} cy={530} r={12} fill="#fff" opacity={0.7} />
      <circle cx={352} cy={528} r={12} fill="#f0b45c" />
      {/* starfish */}
      <path
        d="M110 540 l6 -16 6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 Z"
        fill="#ff6b6b"
        transform="translate(-6 -14)"
      />
      {/* dolphin */}
      <path d="M250 340 Q 274 320 300 334 Q 276 336 258 350 Q 268 336 250 340 Z" fill="#5a7fa5" />
      <path d="M262 352 Q 288 348 306 360 Q 282 360 264 362 Z" fill="#7ba3c4" />
      {/* fish */}
      <path d="M130 420 Q 142 412 154 420 Q 142 428 130 420 Z" fill="#f6a623" />
      <path d="M130 420 L122 414 L124 420 L122 426 Z" fill="#e08c1c" />
      {/* crab */}
      <g>
        <ellipse cx={80} cy={500} rx={16} ry={9} fill="#e4573e" />
        <circle cx={64} cy={492} r={5} fill="#e4573e" />
        <path d="M60 488 q -8 -10 -14 -6" stroke="#e4573e" strokeWidth="3" fill="none" />
        <path d="M66 486 q -2 -10 4 -14" stroke="#e4573e" strokeWidth="3" fill="none" />
        <circle cx={65} cy={489} r={1.4} fill="#222" />
      </g>
      {/* volcano far left */}
      <path d="M0 226 L52 160 L104 236 Z" fill="#5c7a8c" opacity="0.6" />
      {/* birds */}
      <Bird x={220} y={90} s={9} c="#fff" />
      <Bird x={252} y={78} s={7} c="#e8d08b" />
      {/* coral bottom right */}
      <g fill="#f48fb1">
        <path
          d="M400 560 q -4 -26 8 -40 M400 560 q 12 -22 22 -28 M400 560 q -16 -18 -26 -20"
          stroke="#f48fb1"
          strokeWidth="7"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </g>
  )
}

function SunsetScene() {
  return (
    <g>
      <rect width="420" height="360" fill="url(#sunset-sky)" />
      <circle cx={200} cy={190} r={190} fill="url(#nature-glow)" />
      {/* warm sun */}
      <circle cx={200} cy={210} r={64} fill="#ffdb63" />
      <circle cx={200} cy={210} r={48} fill="#fff3b8" />
      <Cloud x={80} y={90} s={120} o={0.35} />
      <Cloud x={330} y={140} s={110} o={0.45} />
      {/* hills */}
      <path
        d="M0 260 Q 100 190 220 254 Q 330 300 420 236 L420 400 L0 400 Z"
        fill="#b8623a"
        opacity="0.8"
      />
      <path
        d="M0 306 Q 120 240 240 300 Q 340 342 420 306 L420 440 L0 440 Z"
        fill="#a3532e"
        opacity="0.85"
      />
      {/* meadow */}
      <path d="M0 400 Q 140 360 260 380 Q 350 394 420 386 L420 520 L0 520 Z" fill="#5a9440" />
      <path d="M0 480 Q 130 448 250 462 Q 350 474 420 470 L420 560 L0 560 Z" fill="#6aa64c" />
      {/* wheat field front */}
      <path
        d="M0 600 L0 520 Q 110 496 220 512 Q 330 526 420 516 L420 600 Z"
        fill="url(#sunset-wheat)"
      />
      {/* big tree right */}
      <rect x={330} y={330} width={16} height={90} rx={6} fill="#6b4423" />
      <ellipse cx={338} cy={318} rx={66} ry={46} fill="#2f7a4e" />
      <ellipse cx={316} cy={300} rx={44} ry={32} fill="#3d9c63" />
      <ellipse cx={368} cy={306} rx={38} ry={28} fill="#4aa263" />
      {/* cottage */}
      <g>
        <rect x={70} y={470} width={72} height={50} fill="#f4ead8" />
        <path d="M64 472 L106 438 L148 472 Z" fill="#b8542e" />
        <rect x={96} y={494} width={20} height={26} rx={2} fill="#6b4423" />
        <rect x={80} y={480} width={12} height={12} rx={2} fill="#8fc3e8" />
        <rect x={124} y={480} width={12} height={12} rx={2} fill="#8fc3e8" />
        <circle cx={106} cy={462} r={5} fill="#FFD24A" />
      </g>
      {/* fireflies */}
      <g fill="#fff3b8">
        <circle cx={260} cy={420} r={2.4} opacity={0.95} />
        <circle cx={300} cy={452} r={2} opacity={0.8} />
        <circle cx={180} cy={430} r={2.2} opacity={0.9} />
        <circle cx={90} cy={560} r={2} opacity={0.8} />
        <circle cx={330} cy={540} r={2.4} opacity={0.85} />
      </g>
      {/* flowers front */}
      <Flower x={56} y={572} s={18} petals="#f48fb1" center="#FFD24A" />
      <Flower x={120} y={588} s={16} petals="#e4002b" center="#fff" />
      <Flower x={300} y={584} s={17} petals="#ffb64b" center="#fff" />
      {/* deer family */}
      <Deer x={250} y={500} s={42} c="#c98a4b" darker="#a06a35" />
      {/* birds returning home */}
      <Bird x={100} y={200} s={8} c="#5a3b2b" />
      <Bird x={132} y={186} s={10} c="#5a3b2b" />
    </g>
  )
}

function NightScene() {
  return (
    <g>
      <rect width="420" height="360" fill="url(#night-sky)" />
      <circle cx={110} cy={90} r={40} fill="#fdfbe4" />
      <circle cx={92} cy={78} r={40} fill="url(#night-sky)" />
      {Array.from({ length: 46 }).map((_, i) => (
        <circle
          key={i}
          cx={((i * 83) % 410) + 6}
          cy={((i * 61) % 300) + 10}
          r={(i % 3) * 0.7 + 0.9}
          fill="#fff"
          opacity={0.5 + (i % 5) * 0.1}
        />
      ))}
      {/* mountains */}
      <path
        d="M0 300 L90 180 L170 280 L250 160 L340 280 L420 200 L420 420 L0 420 Z"
        fill="#1c2a4a"
      />
      <path
        d="M90 180 L128 226 L112 238 Z M250 160 L292 212 L276 224 Z"
        fill="#dfe8ff"
        opacity="0.9"
      />
      {/* rolling hills */}
      <path d="M0 400 Q 120 350 240 380 Q 340 402 420 372 L420 520 L0 520 Z" fill="#24365c" />
      {/* forest silhouettes */}
      <g>
        {Array.from({ length: 11 }).map((_, i) => (
          <Conifer
            key={i}
            x={i * 38 - 6}
            y={400 - (i % 3) * 8}
            h={58 + (i % 3) * 8}
            base="#152238"
            tip="#1e2f4d"
            edge="#101a2e"
          />
        ))}
      </g>
      {/* lamp post */}
      <rect x={50} y={470} width={5} height={80} fill="#0e1524" />
      <circle cx={52} cy={466} r={10} fill="#ffe08a" />
      <circle cx={52} cy={466} r={20} fill="url(#nature-glow)" opacity={0.6} />
      {/* exam paper floating */}
      <g transform="rotate(-6 300 460)">
        <rect x={252} y={408} width={96} height={132} rx={8} fill="#fff" />
        <g stroke="#9db4d8" strokeWidth={4} strokeLinecap="round">
          <path d="M264 432 h66 M264 448 h72 M264 464 h60 M264 480 h70" />
        </g>
        <rect x={264} y={500} width={44} height={16} rx={4} fill="#E4002B" opacity={0.85} />
        <path
          d="M320 508 l8 8 14 -18"
          stroke="#00A859"
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
      </g>
      {/* pencil */}
      <g transform="rotate(24 360 540)">
        <rect x={348} y={520} width={14} height={80} rx={3} fill="#FFD24A" />
        <path d="M348 600 L355 620 L362 600 Z" fill="#e8c48f" />
        <rect x={348} y={516} width={14} height={10} rx={2} fill="#E4002B" />
      </g>
      {/* grass */}
      <path
        d="M0 600 L0 542 Q 90 528 170 546 Q 260 566 340 552 Q 380 548 420 556 L420 600 Z"
        fill="#101a2e"
      />
      {/* shooting star */}
      <path
        d="M330 60 L378 22"
        stroke="#fff"
        strokeWidth={2.5}
        strokeLinecap="round"
        opacity={0.9}
      />
      <circle cx={378} cy={22} r={3} fill="#fff" />
    </g>
  )
}

/* ─────────────────────────── exports ─────────────────────────── */

const SCENES: Record<Exclude<CoverTheme, 'custom'>, () => React.ReactNode> = {
  nature: () => <NatureScene />,
  ocean: () => <OceanScene />,
  sunset: () => <SunsetScene />,
  night: () => <NightScene />,
}

export const COVER_THEMES: { id: CoverTheme; name: string; tagline: string }[] = [
  { id: 'nature', name: 'Nature Green', tagline: 'Forest stream — the signature style' },
  { id: 'ocean', name: 'Ocean Blue', tagline: 'Beach, palms & coral' },
  { id: 'sunset', name: 'Meadow Sunset', tagline: 'Warm golden meadow' },
  { id: 'night', name: 'Study Night', tagline: 'Dusk mountains & paper' },
  { id: 'custom', name: 'Custom image', tagline: 'Upload your own artwork' },
]

export default function CoverArt({ theme }: { theme: CoverTheme | string }) {
  if (theme === 'custom') return null
  return (
    <svg
      viewBox="0 0 420 600"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <defs>
        <linearGradient id="nature-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#87c8ec" />
          <stop offset="1" stopColor="#bfe6f5" />
        </linearGradient>
        <radialGradient id="nature-glow">
          <stop offset="0" stopColor="#fff8d6" stopOpacity={0.9} />
          <stop offset="1" stopColor="#fff8d6" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="nature-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fbcc0" stopOpacity="0.2" />
          <stop offset="1" stopColor="#3d9c63" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="nature-forest" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c7449" />
          <stop offset="1" stopColor="#1f5d3c" />
        </linearGradient>
        <linearGradient id="nature-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fd8ef" />
          <stop offset="1" stopColor="#4fa3c7" />
        </linearGradient>
        <linearGradient id="ocean-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4ba3d8" />
          <stop offset="1" stopColor="#a5d8f0" />
        </linearGradient>
        <linearGradient id="ocean-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#37a3c4" />
          <stop offset="1" stopColor="#5cc3d8" />
        </linearGradient>
        <linearGradient id="ocean-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5deb4" />
          <stop offset="1" stopColor="#eed096" />
        </linearGradient>
        <linearGradient id="sunset-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbab7e" />
          <stop offset="0.6" stopColor="#f77a5c" />
          <stop offset="1" stopColor="#ee6055" />
        </linearGradient>
        <linearGradient id="sunset-wheat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0c25c" />
          <stop offset="1" stopColor="#cfa53f" />
        </linearGradient>
        <linearGradient id="night-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1b3d" />
          <stop offset="1" stopColor="#2b4374" />
        </linearGradient>
      </defs>
      {(SCENES as Record<string, () => React.ReactNode>)[theme]?.()}
    </svg>
  )
}
