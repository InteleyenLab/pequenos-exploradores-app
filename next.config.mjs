const raiz = import.meta.dirname;
const esDesarrollo = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${esDesarrollo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export default {
  turbopack: { root: raiz },
  poweredByHeader: false,
  // Un asistente que pide la portada en Markdown recibe la versión en texto
  async rewrites() {
    return { beforeFiles: [{ source: "/", has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }], destination: "/index.md" }] };
  },
  // La antigua «Zona Exploradora» pasó a «Explorar»
  async redirects() {
    return [
      { source: "/aprende", destination: "/explorar", permanent: true },
      { source: "/aprende/herramientas/:slug", destination: "/explorar/herramientas/:slug", permanent: true },
      { source: "/aprende/blog/:slug", destination: "/explorar/blog/:slug", permanent: true },
      { source: "/aprende/:slug", destination: "/explorar/lecciones/:slug", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/",
        headers: [
          { key: "Link", value: '</llms.txt>; rel="describedby"; type="text/markdown", </index.md>; rel="alternate"; type="text/markdown", </sitemap.xml>; rel="sitemap"' },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};
