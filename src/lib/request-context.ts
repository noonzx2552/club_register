const MAX_CONTEXT_LENGTH = 120;

type RequestContext = {
  ip: string;
  userAgent: string;
  browser: string;
  device: string;
};

function header(request: Headers, name: string): string {
  return request.get(name)?.trim() ?? "";
}

function truncate(value: string): string {
  return value.slice(0, MAX_CONTEXT_LENGTH) || "ไม่ระบุ";
}

function parseBrowser(userAgent: string, clientHints: string): string {
  if (clientHints) return clientHints;
  const match = userAgent.match(
    /(Firefox|Edg|OPR|Chrome|Safari)\/[\d.]+|MSIE [\d.]+|Trident\/[\d.]+/,
  );
  if (!match) return truncate("ไม่ทราบเบราว์เซอร์");
  const token = match[0];
  const browser = token.startsWith("Edg")
    ? "Microsoft Edge"
    : token.startsWith("OPR")
      ? "Opera"
      : token.split("/")[0];
  return `${browser} ${token.split("/")[1] ?? ""}`.trim();
}

function parseDevice(userAgent: string): string {
  if (/iPhone|iPod/.test(userAgent)) return "iPhone";
  if (/iPad|Tablet/i.test(userAgent)) return "แท็บเล็ต";
  if (/Android/i.test(userAgent)) return "โทรศัพท์ Android";
  if (/Windows/i.test(userAgent)) return "Windows";
  if (/Macintosh|Mac OS/i.test(userAgent)) return "macOS";
  if (/Linux/i.test(userAgent)) return "Linux";
  return "ไม่ทราบอุปกรณ์";
}

export function getRequestContext(request: Request): RequestContext {
  const forwardedFor = header(request.headers, "x-forwarded-for");
  const ip =
    forwardedFor.split(",")[0]?.trim() || header(request.headers, "x-real-ip");
  const userAgent = header(request.headers, "user-agent");
  const browser = parseBrowser(userAgent, header(request.headers, "sec-ch-ua"));
  const device = parseDevice(userAgent);

  return {
    ip: truncate(ip || "ไม่ระบุ IP"),
    userAgent: truncate(userAgent),
    browser: truncate(browser),
    device,
  };
}
