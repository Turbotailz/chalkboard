#!/usr/bin/env node
/**
 * Generates simple Chalkboard PWA icons (black bg, white "C").
 * Uses only Node built-ins — writes valid PNG via minimal raster encoding.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = join(__dirname, '../public/icons')
mkdirSync(outDir, { recursive: true })

function crc32(buf) {
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i]
    for (let j = 0; j < 8; j++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeBuf = Buffer.from(type)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

function drawIcon(size) {
  const pixels = Buffer.alloc(size * size * 4, 0) // RGBA black

  const cx = size / 2
  const cy = size / 2
  const outerR = size * 0.36
  const innerR = size * 0.22
  const stroke = Math.max(2, size * 0.07)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - cx
      const dy = y + 0.5 - cy
      const dist = Math.hypot(dx, dy)
      const angle = Math.atan2(dy, dx)

      // C shape: arc from ~60° to ~300°, open on the right
      const inRing = dist >= innerR - stroke / 2 && dist <= outerR + stroke / 2
      const inArc = angle > (50 * Math.PI) / 180 || angle < (-50 * Math.PI) / 180
      const onStroke = inRing && inArc && (dist <= innerR + stroke / 2 || dist >= outerR - stroke / 2)

      const idx = (y * size + x) * 4
      if (onStroke) {
        pixels[idx] = 255
        pixels[idx + 1] = 255
        pixels[idx + 2] = 255
        pixels[idx + 3] = 255
      } else {
        pixels[idx + 3] = 255
      }
    }
  }

  const raw = Buffer.alloc(size * (1 + size * 4))
  let offset = 0
  for (let y = 0; y < size; y++) {
    raw[offset++] = 0
    pixels.copy(raw, offset, y * size * 4, (y + 1) * size * 4)
    offset += size * 4
  }

  const compressed = deflateSync(raw)
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

for (const size of [192, 512]) {
  writeFileSync(join(outDir, `icon-${size}.png`), drawIcon(size))
  console.log(`Wrote icon-${size}.png`)
}
