'use client'

import type { Block, InnerConfig, Section } from '@/lib/types'
import { blockLabel, sectionLabel } from '@/lib/store'

/**
 * InnerPage renders one A4 content page in the style of the sample
 * worksheet: numbered headings with optional bilingual subtitle,
 * lettered items, a page ruler line and the BEYOND watermark.
 */
export default function InnerPage({
  sections,
  inner,
  pageIndex,
}: {
  sections: Section[]
  inner: InnerConfig
  pageIndex: number
}) {
  const fontFamily =
    inner.fontFamily === 'serif'
      ? "Georgia, 'Times New Roman', serif"
      : "var(--font-nunito), 'Noto Sans Sinhala', 'Segoe UI', system-ui, sans-serif"
  const headingBase =
    inner.headingSize === 'large' ? 'text-2xl md:text-[26px]' : 'text-lg'

  return (
    <div
      className="relative flex h-full w-full flex-col rounded-none bg-white p-[10%] pt-[7%]"
      style={{
        fontFamily,
        counterReset: 'section',
        containerType: 'inline-size',
      }}
    >
      {/* content: section fragments assigned to this page */}
      <div className="grow">
        {sections.map((sec, si) => {
          const label = sectionLabel(inner.sectionNumbering, si + 1)
          return (
            <section key={sec.id} className={si > 0 ? 'mt-[0.55em]' : ''}>
              <h2
                className={`font-bold leading-snug text-black ${headingBase}`}
                style={{ fontSize: inner.headingSize === 'large' ? '4.2cqw' : '3.2cqw' }}
              >
                {label ? `${label} ` : ''}
                {sec.title}
                {sec.subtitle ? (
                  <span className="font-semibold text-gray-800"> ({sec.subtitle})</span>
                ) : null}
              </h2>
              <ol className={inner.headingSize === 'large' ? 'mt-[0.4em]' : 'mt-[0.3em]'}>
                {sec.blocks.map((bl, bi) => {
                  const qLabel = blockLabel(inner.questionNumbering, bi + 1)
                  return (
                    <BlockRow
                      key={bl.id}
                      block={bl}
                      label={qLabel}
                      inner={inner}
                    />
                  )
                })}
              </ol>
            </section>
          )
        })}
      </div>

      {/* footer: page number + logo watermark (sample style) */}
      <div className="pointer-events-none absolute left-0 right-0 bottom-[2.2%] flex items-end justify-between px-[8%]">
        <span
          className="mb-[0.6%] text-gray-500"
          style={{ fontSize: '2.6cqw' }}
        >
          {inner.showPageNumbers ? pageIndex : ''}
        </span>
        {inner.showLogoMark && (
          <img
            src="/beyond-logo.png"
            alt=""
            className="opacity-80 mix-blend-multiply"
            style={{ width: '13%', filter: 'grayscale(1) brightness(0.55)' }}
          />
        )}
      </div>
    </div>
  )
}

function BlockRow({ block, label, inner }: { block: Block; label: string | null; inner: InnerConfig }) {
  void inner
  return (
    <li className="mb-[0.35em] flex" style={{ fontSize: '3.1cqw', lineHeight: 1.55 }}>
      {label && (
        <span className="w-[4.5%] shrink-0 grow-0 font-semibold text-black">{label}</span>
      )}
      <span className="text-gray-900 whitespace-pre-wrap">{block.text}</span>
    </li>
  )
}
