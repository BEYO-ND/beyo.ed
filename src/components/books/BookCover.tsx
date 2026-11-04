'use client'

import CoverArt from './CoverArt'
import type { CoverConfig } from '@/lib/types'

/**
 * BookCover renders an A4 (210:297 ratio) book jacket that matches the
 * Beyond Education sample cover: full-bleed illustration, big red
 * outlined headline, gold subtitle, white rounded author box and the
 * BEYOND logo in the bottom-left corner.
 */
export default function BookCover({ cover }: { cover: CoverConfig }) {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#2c7449]"
      style={{ containerType: 'inline-size' }}
    >
      {/* background art */}
      {cover.theme === 'custom' && cover.customImage ? (
        <img
          src={cover.customImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />
      ) : (
        <CoverArt theme={cover.theme} />
      )}

      {/* subtle vignette so text pops over busy art */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.28)_100%)]" />

      {/* ── title ─────────────────────────────────────────────── */}
      <div
        className="absolute left-0 right-0 flex justify-center"
        style={{ top: '7.5%' }}
      >
        <span
          className="whitespace-nowrap px-2 text-center font-black uppercase leading-none"
          style={{
            color: cover.titleColor,
            fontSize: 'clamp(22px, 11cqw, 88px)',
            letterSpacing: '0.01em',
            WebkitTextStroke: 'clamp(2px, 0.9cqw, 5px) #ffffff',
            paintOrder: 'stroke fill',
            textShadow: '0 4px 14px rgba(0,0,0,0.45)',
            filter: 'drop-shadow(0 3px 2px rgba(0,0,0,0.35))',
          }}
        >
          {cover.title || 'TITLE'}
        </span>
      </div>

      {/* ── subtitle (gold, like the sample) ──────────────────── */}
      <div className="absolute left-[7%]" style={{ top: '20.5%' }}>
        {cover.subtitle && (
          <span
            className="whitespace-nowrap font-extrabold leading-none"
            style={{
              color: cover.subtitleColor,
              fontSize: 'clamp(12px, 5.4cqw, 42px)',
              WebkitTextStroke: 'clamp(1px, 0.5cqw, 2.4px) #ffffff',
              paintOrder: 'stroke fill',
              textShadow: '0 3px 8px rgba(0,0,0,0.4)',
            }}
          >
            {cover.subtitle}
          </span>
        )}
      </div>

      {/* ── wooden arrow sign (right, like the sample) ─────────── */}
      {cover.showSign && (
        <svg
          viewBox="0 0 130 150"
          className="absolute right-0"
          style={{ top: '50%', width: '26%' }}
          aria-hidden
        >
          {/* post */}
          <rect x="92" y="4" width="12" height="142" rx="5" fill="#8a5a2b" />
          <rect x="95" y="4" width="3.6" height="142" fill="#a06a35" opacity="0.8" />
          {/* arrow board pointing left, slightly tilted like the sample */}
          <g transform="rotate(-14 60 44)">
            <path
              d="M38 24 Q 66 18 108 21 Q 124 36 110 56 Q 70 66 40 58 L14 40 Z"
              fill="#bb8851"
            />
            <path
              d="M38 24 Q 66 18 108 21 Q 124 36 110 56 Q 70 66 40 58 L14 40 Z"
              fill="none"
              stroke="#8a5a2b"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <g stroke="#a06a35" strokeWidth="2.6" strokeLinecap="round" opacity="0.9">
              <path d="M40 33 h58 M38 42 h70 M42 51 h54" />
            </g>
          </g>
        </svg>
      )}

      {/* ── author box (white rounded, bottom-right, sample style) */}
      {cover.authorLabel && (
        <div
          className="absolute text-center"
          style={{ right: '3%', bottom: '16%', width: '42%' }}
        >
          <div className="inline-block rounded-2xl bg-white/95 px-[9%] py-[9%] shadow-[0_4px_12px_rgba(0,0,0,0.35)]">
            <span
              className="font-extrabold leading-snug"
              style={{ color: cover.titleColor, fontSize: 'clamp(9px, 3.1cqw, 30px)' }}
            >
              By : {cover.authorLabel}
            </span>
          </div>
        </div>
      )}

      {/* ── Beyond lockup (bottom-left, sample style) ─────────── */}
      {cover.showLogo && (
        <>
          <div
            className="absolute left-[3%] bottom-[4%] flex flex-col"
            style={{ width: '44%' }}
          >
            <img
              src="/beyond-logo.png"
              alt="BEYOND · N-Dimensional"
              className="w-full mix-blend-screen"
              style={{ filter: 'brightness(1.35) drop-shadow(0 2px 6px rgba(0,0,0,0.4))' }}
              draggable={false}
            />
          </div>
          {/* small sparkle gem like the sample star */}
          <svg
            viewBox="0 0 40 40"
            className="absolute"
            style={{ width: '9%', left: '13%', bottom: '13%' }}
            aria-hidden
          >
            <path
              d="M20 2 L23 16 L37 20 L23 24 L20 38 L17 24 L3 20 L17 16 Z"
              fill="#fff"
              opacity={0.95}
            />
            <path d="M20 8 L21 18 L31 20 L21 22 L20 32 L19 22 L9 20 L19 18 Z" fill="#7cc4f0" />
          </svg>
        </>
      )}
    </div>
  )
}
