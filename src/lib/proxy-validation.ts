import { isIP } from "node:net";

export function isPrivateAddress(address: string): boolean {
  if (isIP(address) === 4) {
    const octets = address.split(".").map(Number);
    const [a, b] = octets;
    return a === 0 || a === 10 || a === 127 ||
      (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) ||
      (a >= 224);
  }

  const normalized = address.toLowerCase().split("%", 1)[0];
  return normalized === "::" || normalized === "::1" ||
    normalized.startsWith("fc") || normalized.startsWith("fd") ||
    /^fe[89ab]/.test(normalized) || normalized.startsWith("ff") ||
    normalized.startsWith("::ffff:");
}

export function isAllowedHttpUrl(rawUrl: string): boolean {
  try {
    const url = new URL(rawUrl);
    const hostname = url.hostname.replace(/^\[|\]$/g, "");
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password &&
      hostname !== "localhost" && !hostname.endsWith(".localhost") && !hostname.endsWith(".local");
  } catch {
    return false;
  }
}
