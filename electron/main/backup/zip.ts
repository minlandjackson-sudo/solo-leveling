/**
 * SOLO LEVELING - ZIP Codec
 *
 * Dependency-free ZIP archive writer/reader built on Node's built-in zlib.
 * - Write: deflate (configurable level) via deflateRawSync, CRC-32 per entry,
 *          central directory, and end-of-central-directory record.
 * - Read: central-directory parsing + inflateRawSync extraction.
 *
 * Supports "store" (method 0) and "deflate" (method 8) entries.
 * Extraction verifies size and CRC-32 for each entry.
 */

import { deflateRawSync, inflateRawSync } from 'zlib'
import { Buffer } from 'buffer'

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const LOCAL_HEADER_SIZE = 30
const CENTRAL_HEADER_SIZE = 46
const EOCD_MIN_SIZE = 22
const EOCD_SIGNATURE = 0x06054b50
const LOCAL_SIGNATURE = 0x04034b50
const CENTRAL_SIGNATURE = 0x02014b50

const METHOD_STORE = 0
const METHOD_DEFLATE = 8

// -----------------------------------------------------------------------------
// CRC-32
// -----------------------------------------------------------------------------

const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c >>> 0
  }
  return table
})()

/** Computes the CRC-32 checksum of a byte buffer */
export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff
  for (let i = 0; i < data.length; i++) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

// -----------------------------------------------------------------------------
// DOS date/time encoding
// -----------------------------------------------------------------------------

function dosDateTime(date: Date): { time: number; date: number } {
  const time =
    (date.getHours() << 11) |
    (date.getMinutes() << 5) |
    (date.getSeconds() >> 1)
  const d =
    ((Math.max(date.getFullYear(), 1980) - 1980) << 9) |
    ((date.getMonth() + 1) << 5) |
    date.getDate()
  return { time: time & 0xffff, date: d & 0xffff }
}

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/** Input file for archive creation */
export interface ZipFileInput {
  /** Path inside the archive (forward slashes) */
  path: string
  /** File contents */
  data: Buffer
  /** Compression level 0-9 (0 = store) */
  level?: number
}

/** Central-directory metadata for an entry */
export interface ZipEntryInfo {
  path: string
  method: number
  crc32: number
  compressedSize: number
  uncompressedSize: number
  localHeaderOffset: number
}

/** A fully extracted ZIP entry */
export interface ZipEntry extends ZipEntryInfo {
  data: Buffer
}

/** Thrown when a buffer is not a valid ZIP archive */
export class ZipParseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ZipParseError'
  }
}

// -----------------------------------------------------------------------------
// Writing
// -----------------------------------------------------------------------------

/**
 * Builds a ZIP archive buffer from the given files.
 * Files are stored in the provided order; each entry is deflated
 * (or stored when level is 0).
 */
export function createZip(files: ZipFileInput[]): Buffer {
  const chunks: Buffer[] = []
  const central: Buffer[] = []
  const now = new Date()
  const { time, date } = dosDateTime(now)
  let offset = 0

  for (const file of files) {
    const nameBuffer = Buffer.from(file.path, 'utf-8')
    const method = file.level && file.level > 0 ? METHOD_DEFLATE : METHOD_STORE
    const compressed =
      method === METHOD_DEFLATE
        ? deflateRawSync(file.data, { level: file.level ?? 9 })
        : file.data
    const checksum = crc32(file.data)

    // --- Local file header ---
    const localHeader = Buffer.alloc(LOCAL_HEADER_SIZE)
    localHeader.writeUInt32LE(LOCAL_SIGNATURE, 0)
    localHeader.writeUInt16LE(20, 4) // version needed
    localHeader.writeUInt16LE(0, 6) // general purpose flag
    localHeader.writeUInt16LE(method, 8)
    localHeader.writeUInt16LE(time, 10)
    localHeader.writeUInt16LE(date, 12)
    localHeader.writeUInt32LE(checksum, 14)
    localHeader.writeUInt32LE(compressed.length, 18)
    localHeader.writeUInt32LE(file.data.length, 22)
    localHeader.writeUInt16LE(nameBuffer.length, 26)
    localHeader.writeUInt16LE(0, 28) // extra field length

    chunks.push(localHeader, nameBuffer, compressed)

    // --- Central directory header ---
    const centralHeader = Buffer.alloc(CENTRAL_HEADER_SIZE)
    centralHeader.writeUInt32LE(CENTRAL_SIGNATURE, 0)
    centralHeader.writeUInt16LE(20, 4) // version made by
    centralHeader.writeUInt16LE(20, 6) // version needed
    centralHeader.writeUInt16LE(0, 8) // flags
    centralHeader.writeUInt16LE(method, 10)
    centralHeader.writeUInt16LE(time, 12)
    centralHeader.writeUInt16LE(date, 14)
    centralHeader.writeUInt32LE(checksum, 16)
    centralHeader.writeUInt32LE(compressed.length, 20)
    centralHeader.writeUInt32LE(file.data.length, 24)
    centralHeader.writeUInt16LE(nameBuffer.length, 28)
    centralHeader.writeUInt16LE(0, 30) // extra field length
    centralHeader.writeUInt16LE(0, 32) // comment length
    centralHeader.writeUInt16LE(0, 34) // disk number start
    centralHeader.writeUInt16LE(0, 36) // internal attributes
    centralHeader.writeUInt32LE(0, 38) // external attributes
    centralHeader.writeUInt32LE(offset, 42) // local header offset

    central.push(centralHeader, nameBuffer)

    offset += LOCAL_HEADER_SIZE + nameBuffer.length + compressed.length
  }

  const centralStart = chunks.reduce((sum, b) => sum + b.length, 0)
  const centralBuffer = Buffer.concat(central)

  // --- End of central directory record ---
  const eocd = Buffer.alloc(EOCD_MIN_SIZE)
  eocd.writeUInt32LE(EOCD_SIGNATURE, 0)
  eocd.writeUInt16LE(0, 4) // disk number
  eocd.writeUInt16LE(0, 6) // disk with central directory
  eocd.writeUInt16LE(files.length, 8) // entries on this disk
  eocd.writeUInt16LE(files.length, 10) // total entries
  eocd.writeUInt32LE(centralBuffer.length, 12) // central directory size
  eocd.writeUInt32LE(centralStart, 16) // central directory offset
  eocd.writeUInt16LE(0, 20) // comment length

  return Buffer.concat([...chunks, centralBuffer, eocd])
}

// -----------------------------------------------------------------------------
// Reading
// -----------------------------------------------------------------------------

/** Locates the end-of-central-directory record offset */
function findEOCD(buffer: Buffer): number {
  const start = Math.max(0, buffer.length - EOCD_MIN_SIZE - 65535)
  for (let i = buffer.length - EOCD_MIN_SIZE; i >= start; i--) {
    if (buffer.readUInt32LE(i) === EOCD_SIGNATURE) {
      return i
    }
  }
  throw new ZipParseError('End of central directory record not found')
}

/** Lists central-directory entries without extracting data */
export function listZipEntries(buffer: Buffer): ZipEntryInfo[] {
  if (buffer.length < EOCD_MIN_SIZE) {
    throw new ZipParseError('Not a ZIP archive (too small)')
  }

  const eocd = findEOCD(buffer)
  const totalEntries = buffer.readUInt16LE(eocd + 10)
  const cdOffset = buffer.readUInt32LE(eocd + 16)

  const entries: ZipEntryInfo[] = []
  let cursor = cdOffset

  for (let i = 0; i < totalEntries; i++) {
    if (cursor + CENTRAL_HEADER_SIZE > buffer.length) {
      throw new ZipParseError('Central directory out of bounds')
    }
    if (buffer.readUInt32LE(cursor) !== CENTRAL_SIGNATURE) {
      throw new ZipParseError(`Invalid central directory signature at offset ${cursor}`)
    }

    const method = buffer.readUInt16LE(cursor + 10)
    const crc = buffer.readUInt32LE(cursor + 16)
    const compressedSize = buffer.readUInt32LE(cursor + 20)
    const uncompressedSize = buffer.readUInt32LE(cursor + 24)
    const nameLength = buffer.readUInt16LE(cursor + 28)
    const localOffset = buffer.readUInt32LE(cursor + 42)

    const path = buffer.toString('utf-8', cursor + CENTRAL_HEADER_SIZE, cursor + CENTRAL_HEADER_SIZE + nameLength)

    entries.push({
      path,
      method,
      crc32: crc,
      compressedSize,
      uncompressedSize,
      localHeaderOffset: localOffset
    })

    cursor += CENTRAL_HEADER_SIZE + nameLength
  }

  return entries
}

/**
 * Extracts all entries from a ZIP archive buffer.
 * Returns decompressed data for each entry.
 */
export function extractZip(buffer: Buffer): ZipEntry[] {
  const entries = listZipEntries(buffer)
  const result: ZipEntry[] = []

  for (const entry of entries) {
    // Seek to the local file header
    const cursor = entry.localHeaderOffset
    if (cursor + LOCAL_HEADER_SIZE > buffer.length) {
      throw new ZipParseError('Local file header out of bounds')
    }
    if (buffer.readUInt32LE(cursor) !== LOCAL_SIGNATURE) {
      throw new ZipParseError(`Invalid local header signature at offset ${cursor}`)
    }

    const nameLength = buffer.readUInt16LE(cursor + 26)
    const extraLength = buffer.readUInt16LE(cursor + 28)
    const dataStart = cursor + LOCAL_HEADER_SIZE + nameLength + extraLength

    if (dataStart + entry.compressedSize > buffer.length) {
      throw new ZipParseError('Compressed data out of bounds')
    }

    const compressedData = buffer.subarray(dataStart, dataStart + entry.compressedSize)

    let data: Buffer
    if (entry.method === METHOD_DEFLATE) {
      try {
        data = inflateRawSync(compressedData)
      } catch (error) {
        throw new ZipParseError(
          `Failed to decompress '${entry.path}': ${error instanceof Error ? error.message : 'Unknown error'}`
        )
      }
    } else if (entry.method === METHOD_STORE) {
      data = Buffer.from(compressedData)
    } else {
      throw new ZipParseError(`Unsupported compression method ${entry.method} for '${entry.path}'`)
    }

    // Verify uncompressed size
    if (entry.uncompressedSize !== 0 && data.length !== entry.uncompressedSize) {
      throw new ZipParseError(
        `Size mismatch for '${entry.path}': expected ${entry.uncompressedSize}, got ${data.length}`
      )
    }

    // Verify CRC-32
    const computedCrc = crc32(new Uint8Array(data))
    if (computedCrc !== entry.crc32) {
      throw new ZipParseError(
        `CRC-32 mismatch for '${entry.path}': expected 0x${entry.crc32.toString(16)}, got 0x${computedCrc.toString(16)}`
      )
    }

    result.push({
      ...entry,
      data
    })
  }

  return result
}
