import { deflateSync } from "node:zlib";
import QRCode from "qrcode";

/** Error correction level Q (25%) keeps printed codes readable when scuffed. */
const OPTS = { errorCorrectionLevel: "Q" as const, margin: 2 };

export function warrantyUrl(qrBaseUrl: string, code: string) {
  return `${qrBaseUrl.replace(/\/+$/, "")}/w/${encodeURIComponent(code)}`;
}

// ─────────────── Fast PNG encoder ───────────────
// The qrcode package encodes PNGs in pure JavaScript (~27 ms for 600 px), which made exports of
// thousands of codes take minutes. Here the QR matrix is written straight to a 1-bit greyscale PNG
// and compressed with Node's native zlib: well under 1 ms per image, and every module is an exact
// whole number of pixels, so the result is sharper for printing.

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Black-on-white QR PNG about `width` px wide (rounded down to a whole number of pixels per module). */
export async function qrPng(text: string, width = 600): Promise<Buffer> {
  return qrPngSync(text, width);
}

export function qrPngSync(text: string, width = 600): Buffer {
  const qr = QRCode.create(text, { errorCorrectionLevel: OPTS.errorCorrectionLevel });
  const n = qr.modules.size;
  const total = n + OPTS.margin * 2;
  const scale = Math.max(1, Math.floor(width / total));
  const size = total * scale;
  const rowBytes = Math.ceil(size / 8);
  const stride = rowBytes + 1; // leading filter byte (0 = none) per scanline
  const raw = Buffer.alloc(stride * size, 0xff); // 1 = white in 1-bit greyscale
  for (let y = 0; y < size; y++) raw[y * stride] = 0;

  for (let my = 0; my < n; my++) {
    const line = Buffer.alloc(rowBytes, 0xff);
    for (let mx = 0; mx < n; mx++) {
      if (!qr.modules.get(my, mx)) continue;
      const x0 = (mx + OPTS.margin) * scale;
      for (let x = x0; x < x0 + scale; x++) line[x >> 3] &= ~(0x80 >> (x & 7));
    }
    const y0 = (my + OPTS.margin) * scale;
    for (let y = y0; y < y0 + scale; y++) line.copy(raw, y * stride + 1);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 1; // bit depth
  ihdr[9] = 0; // greyscale
  ihdr[10] = 0; // deflate
  ihdr[11] = 0; // adaptive filtering
  ihdr[12] = 0; // no interlace
  const phys = Buffer.alloc(9); // 300 dpi, so print software sizes the image sensibly
  phys.writeUInt32BE(11811, 0);
  phys.writeUInt32BE(11811, 4);
  phys[8] = 1;
  return Buffer.concat([PNG_SIGNATURE, chunk("IHDR", ihdr), chunk("pHYs", phys), chunk("IDAT", deflateSync(raw, { level: 6 })), chunk("IEND", Buffer.alloc(0))]);
}

export async function qrSvg(text: string): Promise<string> {
  return QRCode.toString(text, { ...OPTS, type: "svg" });
}

export async function qrDataUrl(text: string, width = 480, dark = "#0B1F3A"): Promise<string> {
  return QRCode.toDataURL(text, { ...OPTS, width, color: { dark, light: "#FFFFFF" } });
}
