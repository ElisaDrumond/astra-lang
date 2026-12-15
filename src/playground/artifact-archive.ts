import type { ToolchainArtifacts } from '../core/toolchain';

const encoder = new TextEncoder();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function json(value: unknown): string {
  return JSON.stringify(value, null, 2) + '\n';
}

/** Standard ZIP STORE archive, no compression or external dependency. */
export function archiveArtifacts(
  data: ToolchainArtifacts,
  exportedAt = new Date(),
): Uint8Array {
  const year = exportedAt.getFullYear();
  if (!Number.isFinite(year) || year < 1980 || year > 2107) {
    throw new Error('Export date outside ZIP timestamp range.');
  }
  const dosDate = ((year - 1980) << 9) | ((exportedAt.getMonth() + 1) << 5) | exportedAt.getDate();
  const dosTime =
    (exportedAt.getHours() << 11) |
    (exportedAt.getMinutes() << 5) |
    Math.floor(exportedAt.getSeconds() / 2);
  const files: Record<string, string | Uint8Array> = {
    'tokens.json': json(data.tokens),
    'ast.json': json(data.ast),
    'optimized-ast.json': json(data.optimizedAst),
    'trace.json': json(data.execution.trace),
    'output.txt': data.execution.output.map((value) => `${String(value)}\n`).join(''),
    'program.c': data.c,
    'program.py': data.python,
    'program.wat': data.wat,
    'program.wasm': data.wasm,
    'optimization.json': json(data.optimization),
  };
  const entries = Object.entries(files).map(([name, value]) => ({
    name: encoder.encode(name),
    bytes: typeof value === 'string' ? encoder.encode(value) : value,
  }));
  const localSize = entries.reduce(
    (sum, entry) => sum + 30 + entry.name.length + entry.bytes.length,
    0,
  );
  const centralSize = entries.reduce((sum, entry) => sum + 46 + entry.name.length, 0);
  if (localSize + centralSize + 22 > 0xffffffff) throw new Error('Archive too large.');
  const result = new Uint8Array(localSize + centralSize + 22);
  const view = new DataView(result.buffer);
  const u16 = (offset: number, value: number): void => {
    view.setUint16(offset, value, true);
  };
  const u32 = (offset: number, value: number): void => {
    view.setUint32(offset, value, true);
  };
  let local = 0;
  let central = localSize;
  for (const { name, bytes } of entries) {
    const crc = crc32(bytes);
    u32(local, 0x04034b50);
    u16(local + 4, 20);
    u16(local + 6, 0x0800);
    u16(local + 10, dosTime);
    u16(local + 12, dosDate);
    u32(local + 14, crc);
    u32(local + 18, bytes.length);
    u32(local + 22, bytes.length);
    u16(local + 26, name.length);
    result.set(name, local + 30);
    result.set(bytes, local + 30 + name.length);

    u32(central, 0x02014b50);
    u16(central + 4, 20);
    u16(central + 6, 20);
    u16(central + 8, 0x0800);
    u16(central + 12, dosTime);
    u16(central + 14, dosDate);
    u32(central + 16, crc);
    u32(central + 20, bytes.length);
    u32(central + 24, bytes.length);
    u16(central + 28, name.length);
    u32(central + 42, local);
    result.set(name, central + 46);
    local += 30 + name.length + bytes.length;
    central += 46 + name.length;
  }
  u32(central, 0x06054b50);
  u16(central + 8, entries.length);
  u16(central + 10, entries.length);
  u32(central + 12, centralSize);
  u32(central + 16, localSize);
  return result;
}
