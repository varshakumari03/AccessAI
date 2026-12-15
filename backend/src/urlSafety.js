
import dns from "node:dns/promises";
import net from "node:net";

function isPrivateIPv4(ip) {
  const p = ip.split(".").map(Number);

  return (
    p[0] === 0 ||
    p[0] === 10 ||
    p[0] === 127 ||
    (p[0] === 100 && p[1] >= 64 && p[1] <= 127) ||
    (p[0] === 169 && p[1] === 254) ||
    (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
    (p[0] === 192 && p[1] === 168) ||
    (p[0] === 192 && p[1] === 0) ||
    (p[0] === 198 && (p[1] === 18 || p[1] === 19)) ||
    p[0] >= 224
  );
}

function isPrivateIPv6(ip) {
  const x = ip.toLowerCase();

  return (
    x === "::" ||
    x === "::1" ||
    x.startsWith("fc") ||
    x.startsWith("fd") ||
    x.startsWith("fe80:") ||
    x.startsWith("::ffff:")
  );
}

function isPrivateAddress(ip) {
  if (net.isIPv4(ip)) return isPrivateIPv4(ip);
  if (net.isIPv6(ip)) return isPrivateIPv6(ip);
  return true;
}

export async function assertSafePublicUrl(input) {
  let parsed;

  try {
    if (typeof input !== "string") {
      throw new Error("URL must be a string.");
    }

    parsed = new URL(input.trim());

  } catch {
    throw new Error(
      "Enter a valid URL, including https://."
    );
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported.");
  }

  if (parsed.username || parsed.password) {
    throw new Error("URLs containing credentials are not allowed.");
  }

  const host = parsed.hostname.toLowerCase();

  if (
    host === "localhost" ||
    host === "localhost.localdomain" ||
    host.endsWith(".local")
  ) {
    throw new Error(
      "Local and private network addresses cannot be scanned."
    );
  }

  // Check IP address directly
  if (net.isIP(host)) {
    if (isPrivateAddress(host)) {
      throw new Error(
        "Local and private network addresses cannot be scanned."
      );
    }

    return parsed.toString();
  }

  // Resolve hostname
  const records = await dns
    .lookup(host, { all: true, verbatim: true })
    .catch(() => []);

  if (!records.length) {
    throw new Error("The hostname could not be resolved.");
  }

  // Block hostnames resolving to private addresses
  if (records.some((record) => isPrivateAddress(record.address))) {
    throw new Error(
      "The hostname resolves to a private network address and cannot be scanned."
    );
  }

  return parsed.toString();
}
