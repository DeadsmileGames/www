const PUBLIC_PAGE_ROUTES = [
  ["/", "home"], ["/launcher", "launcher"], ["/games", "games"],
  ["/newswire", "newswire"], ["/news", "newswire"], ["/videos", "videos"],
  ["/soundtracks", "soundtracks"], ["/whatsnew", "whatsnew"], ["/new", "whatsnew"],
  ["/careers", "careers"], ["/support", "support"], ["/about", "about"],
  ["/specialthanks", "specialthanks"], ["/search", "search"], ["/presskit", "presskit"],
  ["/privacy", "privacy"], ["/terms", "terms"], ["/cookies", "cookies"],
  ["/accessibility", "accessibility"], ["/wishlist", "wishlist"],
  ["/library", "library"], ["/account", "account"],
];

export function resolveSitePageKey(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/profile/")) return "publicProfile";
  if (path.startsWith("/whatsnew/")) return "whatsnew";
  if (path.startsWith("/careers/")) return "careers";
  if (path === "/admin" || path.startsWith("/admin/")) return null;
  if (["/login", "/register", "/verify-email", "/forgot-password", "/reset-password", "/itch-callback"].some((prefix) => path === prefix || path.startsWith(prefix + "/"))) return null;
  if (path.startsWith("/newsletter/")) return null;
  if (path === "/games" || path.startsWith("/games/")) return "games";
  if (path === "/newswire" || path.startsWith("/newswire/") || path === "/news" || path.startsWith("/news/")) return "newswire";
  return PUBLIC_PAGE_ROUTES.find(([route]) => path === route)?.[1] || null;
}

