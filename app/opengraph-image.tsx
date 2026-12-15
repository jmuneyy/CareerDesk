import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const alt = 'Role Trail'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

function artwork(svg: Buffer) {
  return 'data:image/svg+xml;base64,' + svg.toString('base64')
}

// The share card is static. It never reads a profile or private workspace.
export default async function ShareCard() {
  const [logo, valley] = await Promise.all([
    readFile(join(process.cwd(), 'app/icon.svg')),
    readFile(join(process.cwd(), 'public/valley.svg')),
  ])
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        backgroundColor: '#f3f6ed',
        color: '#123e33',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', height: 315, gap: 30 }}>
        <img src={artwork(logo)} width={120} height={120} alt="" />
        <div style={{ fontSize: 118, fontWeight: 700, letterSpacing: '-6px' }}>Role Trail</div>
      </div>
      <img src={artwork(valley)} width={1357} height={315} alt="" />
    </div>,
    size,
  )
}
