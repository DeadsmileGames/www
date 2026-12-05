const PLATFORM_UNKNOWN = "unknown";

export function detectRuntimePlatform({
  userAgent = "",
  platform = "",
  userAgentDataPlatform = "",
} = {}) {
  const normalized = `${userAgentDataPlatform} ${platform} ${userAgent}`.toLowerCase();

  // Android user agents commonly contain "Linux"; check Android first.
  if (/android/.test(normalized)) return "android";
  if (/windows|win32|win64/.test(normalized)) return "windows";
  if (/macintosh|macintel|macos|mac os|darwin/.test(normalized)) return "macos";
  if (/linux|x11/.test(normalized)) return "linux";
  return PLATFORM_UNKNOWN;
}