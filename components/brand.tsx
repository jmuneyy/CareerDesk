import { ComponentProps } from 'react'
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="CareerDesk home">
      <svg width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden>
        <rect width="40" height="40" rx="11" fill="#12614f" />
        <path d="M8 27V15l7-4v16z" fill="#a6d3ad" />
        <path d="M17 27V13l7-4v18z" fill="#ddf4ba" />
        <path d="M26 27V16l6-3v14z" fill="#fff" />
      </svg>
      CareerDesk
    </a>
  )
}
const logos: Record<string, [string, string, React.ReactNode]> = {
  solace: [
    '#ff642c',
    'white',
    Array.from({ length: 12 }, (_, i) => (
      <path key={i} d="M21.9 5h4.3l-1.2 13h-2z" transform={'rotate(' + 30 * i + ' 24 24)'} />
    )),
  ],
  layers: [
    '#5155e9',
    'white',
    <g key="forma">
      <path d="M9 19 24 10l15 9-15 9z" />
      <path d="m9 24 4-2 11 6 11-6 4 2-15 9z" opacity=".7" transform="translate(0 2)" />
      <path d="m9 31 4-2 11 6 11-6 4 2-15 9z" opacity=".45" transform="translate(0 2)" />
    </g>,
  ],
  orbit: [
    '#202327',
    '#ccfa7c',
    <g key="orbit" stroke="currentColor" fill="none" strokeWidth="2.5" transform="rotate(-38 24 24)">
      <ellipse cx="24" cy="24" rx="18" ry="8" />
      <ellipse cx="24" cy="24" rx="11" ry="14" />
    </g>,
  ],
  canopy: [
    '#dbefdf',
    '#147952',
    <path
      key="canopy"
      d="M23 39V22Q8 24 8 10q15-1 16 10Q25 7 40 9q0 13-14 13v7q2-9 13-8 1 12-13 12v6z"
    />,
  ],
  north: ['#3576e8', '#f7fbff', <path key="north" d="m24 5 4 15 15 4-15 4-4 15-4-15-15-4 15-4z" />],
  signal: [
    '#ffe26b',
    '#27252b',
    [12, 21, 30].map((x, i) => (
      <rect
        key={x}
        x={x}
        y={19 - i * 5}
        width="6"
        height={14 + i * 5}
        rx="2"
        transform="skewX(-9) translate(4)"
      />
    )),
  ],
  tile: [
    '#ffe6e0',
    '#c0496f',
    Array.from({ length: 4 }, (_, i) => (
      <rect
        key={i}
        x="10"
        y="10"
        width="13"
        height="13"
        rx="4"
        transform={'rotate(' + 90 * i + ' 24 24)'}
      />
    )),
  ],
  bloom: [
    '#edb8d4',
    '#642857',
    Array.from({ length: 6 }, (_, i) => (
      <ellipse key={i} cx="24" cy="15" rx="6" ry="8" transform={'rotate(' + 60 * i + ' 24 24)'} />
    )),
  ],
}
export function Logo({ job, size = 44 }: { job: { company: string; logo?: string }; size?: number }) {
  const logo = logos[job.logo ?? '']
  return (
    <span
      aria-hidden
      className="company-mark"
      style={{
        width: size,
        height: size,
        background: logo?.[0],
        color: logo?.[1],
        fontSize: size * 0.4,
      }}
    >
      {logo ? (
        <svg viewBox="0 0 48 48" fill="currentColor">
          {logo[2]}
        </svg>
      ) : (
        job.company.slice(0, 2).toUpperCase()
      )}
    </span>
  )
}
export function External({ children, ...props }: ComponentProps<'a'>) {
  return (
    <a target="_blank" rel="noreferrer noopener" {...props}>
      {children}
    </a>
  )
}
