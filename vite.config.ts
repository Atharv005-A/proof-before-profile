// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {plugins:[VitePWA({strategies:'generateSW',outDir:'dist/client',injectRegister:null,registerType:'autoUpdate',devOptions:{enabled:false},manifest:{name:'SkillProof',short_name:'SkillProof',start_url:'/assess',display:'standalone',theme_color:'#24423a',background_color:'#fafaf7',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'}]},workbox:{navigateFallback:null,globPatterns:['**/*.{js,css,png,svg,woff2}'],runtimeCaching:[{urlPattern:({request,url})=>request.mode==='navigate'&&url.origin===self.location.origin&&url.pathname==='/assess',handler:'NetworkFirst',options:{cacheName:'skillproof-assessment'}},{urlPattern:({url})=>url.origin===self.location.origin&&/\/assets\/.*[-.][a-zA-Z0-9_-]{8,}\.(js|css|woff2)$/.test(url.pathname),handler:'CacheFirst',options:{cacheName:'skillproof-assets'}}]}})]},
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
