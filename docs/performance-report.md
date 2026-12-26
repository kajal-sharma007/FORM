# Browser verification and performance

## Build and browser checks

- ESLint, TypeScript and the Next.js production export passed.
- All 12 Playwright checks passed against the static export in Chrome. Desktop and phone tests exercised chapter and hash navigation, reverse camera progress, the room panel toggle, the pivot door and lighting controls. Separate checks covered keyboard menu dismissal, reduced motion, WebGL fallback, and the downloadable project brief.
- The layout suite checked widths 360, 390, 430, 768, 1024, 1280, 1440 and 1920. The separate live visual pass captured the drawing, assembly, every stop, and the enquiry at all five requested reference dimensions. No horizontal overflow occurred in those captures.
- The final live pass recorded no page errors or failed asset requests. Three.js emitted one upstream Clock deprecation warning per context through React Three Fiber.

## Profile

Chrome rendered through ANGLE and Apple Metal on Apple M4. All five runs used device pixel ratio 1. Each warm scroll sample moved from the assembly section to the pool over 4.6 seconds. Frame intervals come from requestAnimationFrame. Three.js renderer counters sampled the displayed scene. Startup timings include local asset loading, decoding and shader warm-up.

| Viewport | Scene ready | Mean rAF rate | 95th percentile frame interval | Intervals over 33.3 ms | Main-thread long tasks | Peak draw calls | Peak triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1920 × 1080 | 3.90 s | 58.0 | 16.8 ms | 5 | 0 | 117 | 212,256 |
| 1440 × 900 | 1.33 s | 59.8 | 16.7 ms | 0 | 0 | 118 | 213,012 |
| 1280 × 800 | 1.33 s | 60.0 | 16.8 ms | 0 | 0 | 117 | 212,256 |
| 768 × 1024 | 1.35 s | 60.0 | 16.7 ms | 0 | 0 | 117 | 212,256 |
| 390 × 844 | 1.34 s | 60.0 | 16.7 ms | 0 | 0 | 96 | 138,652 |

The first 1920 × 1080 pass before instancing averaged 51.4 rAF frames per second with 170 peak draw calls. In the final pass it averaged 58.0 with 117 peak draw calls. The final run reached 10.6 MiB in scene-related transfers, including model files, PBR maps, the environment and decoders. The renderer reported up to 68 resident texture objects and 60 programs during the sampled route. Texture count measures objects, while GPU memory in bytes was unavailable through the renderer counters.

The shell GLB has 9,100 triangles. Repeated outdoor assets and seats use instancing, with lower-detail trees outside the courtyard. Furniture comes with Meshopt-compressed geometry and KTX2 textures. The site renders on demand, adjusts device pixel ratio during sustained frame pressure, updates the shadow map only when needed and draws the pool reflection only while the route reaches the pool. The static hero displays while the live assets load.

## Known limitations

- The runtime is an architectural study with physically based materials and realtime lighting. The photographic concept stills are separate visualizations with finer material and landscape detail than the WebGL model.
- This profile covers one hardware-accelerated Chrome environment. Higher-density phone displays, other GPUs and slower connections may yield different timings.
- The project exports as a static site. The enquiry downloads a brief by default. Setting `NEXT_PUBLIC_FORM_EMAIL` changes the same form to compose an email draft in the visitor’s mail app.
