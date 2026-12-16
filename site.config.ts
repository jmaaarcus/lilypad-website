// Single source of truth for the GitHub Pages path.
// Project repo  -> "/lilypad-website/"
// Custom domain or <user>.github.io repo -> "/"
export const REPO_NAME = "lilypad-website";
export const BASE_PATH = `/${REPO_NAME}/`;

// Client routes. Pricing is a section on the homepage, not a separate route. scripts/postbuild.mjs writes one index.html per route.
export const ROUTES = [
  { path: "/", title: "Lilypad for Mac | Handwritten notes, PDF markup and 3D geometry" },
  { path: "/support", title: "Support | Lilypad" },
  { path: "/privacy", title: "Privacy Policy | Lilypad" },
  { path: "/terms", title: "Terms of Service | Lilypad" },
  { path: "/installation-beta", title: "Cài bản beta Lilypad qua TestFlight | Lilypad" },
] as const;
