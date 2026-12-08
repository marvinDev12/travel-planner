/** Architecture rules, see docs/engineering/architecture.md. Run with `pnpm deps`. */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Circular imports are prohibited.",
      from: {},
      to: { circular: true },
    },
    {
      name: "shared-must-not-import-features-or-app",
      severity: "error",
      comment: "lib/ and components/ are shared; they must not depend on features/ or app/.",
      from: { path: "^(lib|components)/" },
      to: { path: "^(features|app)/" },
    },
    {
      name: "features-must-not-import-app",
      severity: "error",
      comment: "Features must not depend on the routing layer.",
      from: { path: "^features/" },
      to: { path: "^app/" },
    },
    {
      name: "business-logic-is-framework-free",
      severity: "error",
      comment: "Engine and data are plain TypeScript: no React, Next.js or Supabase.",
      from: { path: "^features/[^/]+/(engine|data)/", pathNot: "\\.test\\.ts$" },
      to: { path: "node_modules/(@types/)?(react|react-dom|next|@supabase/[^/]+)/" },
    },
  ],
  options: {
    tsConfig: { fileName: "tsconfig.json" },
    doNotFollow: { path: "node_modules" },
    exclude: { path: "(^|/)\\.next/" },
  },
};
