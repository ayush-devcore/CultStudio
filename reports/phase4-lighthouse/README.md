# Phase 4 Lighthouse results

## Final clean runs

Three Lighthouse 13.7.0 audits were captured as full JSON reports in this folder against the production Vite preview at `http://127.0.0.1:4186/`. Chrome was HeadlessChrome 158.0.0.0 on Windows 11. Lighthouse ran in mobile mode with its default 412 × 823 viewport, 1.75 device scale factor, simulated mobile network (150 ms RTT, 1.638 Mbps throughput) and 4× CPU slowdown. Chrome used a fresh headless profile with extensions disabled (`--disable-extensions --no-first-run --no-default-browser-check`). The server was local; no third-party requests were present.

| Run | Performance | Accessibility | Best Practices | SEO | Agentic | FCP | LCP | TBT | CLS | Speed Index | Payload |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 95 | 100 | 100 | 100 | 100 | 1,517 ms | 1,517 ms | 230 ms | 0 | 1,694 ms | 150,605 B |
| 2 | 93 | 100 | 100 | 100 | 100 | 1,615 ms | 1,615 ms | 306 ms | 0 | 1,732 ms | 150,605 B |
| 3 | 95 | 100 | 100 | 100 | 100 | 1,656 ms | 1,656 ms | 232 ms | 0 | 1,656 ms | 150,605 B |
| Median | 95 | 100 | 100 | 100 | 100 | 1,615 ms | 1,615 ms | 232 ms | 0 | 1,694 ms | 150,605 B |

The exact LCP node in the final reports is `p.hero-description` (`main#main-content > section#home > div.hero-copy > p.hero-description`). It is text, so there is no LCP image URL. In run 1, the LCP breakdown reported about 9 ms time to first byte and 516 ms element render delay. The local Space Grotesk and DM Sans font assets are served locally with `font-display: swap`; the report did not flag font-display issues. The main stylesheet is render-blocking (about 307 ms wasted in run 1), but removing critical styles is not justified by these measurements.

All runs reported zero unused-JavaScript savings, zero forced-reflow items, and zero non-composited animations. Lighthouse found 2, 4 and 4 long tasks respectively, attributed to the first-party application JavaScript; these varied and remain a limitation. Total transfer payload was stable across runs. The browser reported no third-party requests. The application JS bundle is 195.91 KB (61.12 KB gzip); the separately loaded OrbitalScene chunk is 9.14 KB (3.83 KB gzip); CSS is 75.92 KB (16.66 KB gzip).

## Earlier clean comparison

A prior clean Lighthouse 13.7.0 / Chrome 158 mobile baseline from before the targeted animation and viewport-pause changes measured median Performance 97, Accessibility 100, Best Practices 100, SEO 100, LCP 931 ms, TBT 205 ms, CLS 0 and Speed Index 1,609 ms. Its median network payload was 150,494 B. These values are recorded from the earlier audit session; its raw JSON files were not available in the current session, so only the final JSON reports are included here. The final score and LCP varied between sessions despite matching audit settings. The earlier supplied Lighthouse 13.5.0 result used a different browser setup with extensions reported, so it is not directly comparable.

## Limitations

These are Lighthouse simulated mobile lab results, not field Core Web Vitals. Chrome 158 is older than the Chrome version Lighthouse 13.7 targets, so results may differ on the intended browser version. Vite preview does not apply `vercel.json` headers: its actual response was checked and returned only Vite preview headers, with no security headers. The new Vercel header configuration therefore still requires response verification on a Vercel preview deployment. No deployment was performed.
