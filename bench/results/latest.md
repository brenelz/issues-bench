# Results

2026-12-19T05:10:05.337Z, Node v24.21.0, Apple M2, 15 interleaved rounds. Times are medians with the middle half of runs in brackets. Sizes are brotli bytes over the wire.

## Transferred per page load

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| / | JS | 133.7 KB | 52.7 KB | 43.4 KB |
| / | HTML document | 6.5 KB | 4.9 KB | 4.9 KB |
| / | CSS | 1.8 KB | 1.8 KB | 1.8 KB |
| / | Prefetched data | 3.7 KB | 0.0 KB | 0.0 KB |
| / | Total | 145.7 KB | 59.4 KB | 50.1 KB |
| / | Requests | 15 | 6 | 8 |
| /issues/5280 | JS | 133.7 KB | 55.9 KB | 42.7 KB |
| /issues/5280 | HTML document | 7.0 KB | 5.8 KB | 5.9 KB |
| /issues/5280 | CSS | 1.8 KB | 1.8 KB | 1.8 KB |
| /issues/5280 | Prefetched data | 2.1 KB | 0.0 KB | 0.0 KB |
| /issues/5280 | Total | 144.7 KB | 63.4 KB | 50.4 KB |
| /issues/5280 | Requests | 12 | 6 | 8 |

## Server response

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| list cold | First byte | 4.9 ms (4.2–5.3) | 4.4 ms (3.9–5.2) | 3.5 ms (2.9–5.1) |
| list cold | Main content | 71 ms (68–73) | 60 ms (59–61) | 60 ms (59–61) |
| list cold | Last byte | 79 ms (75–81) | 60 ms (59–61) | 60 ms (59–61) |
| list cold | HTML, uncompressed | 47.1 KB | 16.3 KB | 20.3 KB |
| list warm | First byte | 1.0 ms (0.9–1.4) | 1.9 ms (1.6–2.4) | 1.5 ms (1.3–1.7) |
| list warm | Main content | 4.7 ms (4.4–5.2) | 1.9 ms (1.6–2.4) | 1.5 ms (1.3–1.7) |
| list warm | Last byte | 7.5 ms (6.7–8.4) | 1.9 ms (1.7–2.5) | 1.5 ms (1.4–1.8) |
| list warm | HTML, uncompressed | 47.0 KB | 14.3 KB | 18.4 KB |
| issue cold | First byte | 6.1 ms (5.4–6.5) | 5.4 ms (4.4–5.8) | 5.2 ms (4.7–5.6) |
| issue cold | Main content | 70 ms (69–72) | 64 ms (63–66) | 64 ms (63–65) |
| issue cold | Comments | 216 ms (215–217) | 209 ms (208–210) | 210 ms (209–211) |
| issue cold | Last byte | 225 ms (222–226) | 210 ms (209–210) | 210 ms (209–211) |
| issue cold | HTML, uncompressed | 28.6 KB | 10.9 KB | 13.9 KB |
| issue warm | First byte | 6.2 ms (5.5–6.5) | 6.9 ms (6.2–7.2) | 5.7 ms (5.2–6.2) |
| issue warm | Main content | 14 ms (12–15) | 6.9 ms (6.2–7.2) | 5.7 ms (5.3–6.2) |
| issue warm | Comments | 216 ms (215–218) | 211 ms (210–212) | 210 ms (209–211) |
| issue warm | Last byte | 225 ms (223–226) | 211 ms (210–212) | 210 ms (209–211) |
| issue warm | HTML, uncompressed | 28.3 KB | 10.7 KB | 13.7 KB |

## Throughput, warm, 50 connections, uncompressed

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| list, 25 rows | Server CPU per request | 3.51 ms | 0.61 ms | 0.61 ms |
| list, 25 rows | Requests per second | 420 | 2,355 | 2,454 |
| list, 25 rows | Median latency | 115 ms (113–123) | 20 ms (20–22) | 20 ms (20–21) |
| list, 25 rows | 99th percentile latency | 360 ms (343–422) | 34 ms (34–38) | 42 ms (42–45) |
| list, 500 rows | Server CPU per request | 28.61 ms | 3.11 ms | 4.67 ms |
| list, 500 rows | Requests per second | 47 | 421 | 263 |
| list, 500 rows | Median latency | 663 ms (628–724) | 108 ms (108–108) | 161 ms (159–183) |
| list, 500 rows | 99th percentile latency | 4248 ms (4216–4480) | 605 ms (550–618) | 1522 ms (1087–1526) |
| issue | Server CPU per request | 3.79 ms | 2.15 ms | 2.06 ms |
| issue | Requests per second | 225 | 181 | 180 |
| issue | Median latency | 212 ms (211–212) | 277 ms (274–278) | 278 ms (277–278) |
| issue | 99th percentile latency | 317 ms (308–347) | 287 ms (283–289) | 285 ms (284–285) |

## Page load, no throttling

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| / | First contentful paint | 20 ms (20–24) | 32 ms (28–32) | 28 ms (28–32) |
| / | Largest contentful paint | 352 ms (344–352) | 32 ms (28–32) | 28 ms (28–32) |
| / | Script time | 17 ms (16–17) | 6.1 ms (6.0–6.2) | 5.6 ms (5.6–5.7) |
| /issues/5280 | First contentful paint | 20 ms (20–20) | 28 ms (28–32) | 28 ms (28–32) |
| /issues/5280 | Largest contentful paint | 348 ms (348–348) | 28 ms (28–32) | 28 ms (28–32) |
| /issues/5280 | Script time | 11 ms (11–11) | 9.6 ms (9.4–9.7) | 8.4 ms (8.3–8.4) |

## Page load, slow 4G and 4x CPU slowdown

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| / | First contentful paint | 396 ms (392–400) | 416 ms (408–416) | 420 ms (416–428) |
| / | Largest contentful paint | 700 ms (676–708) | 416 ms (408–416) | 420 ms (416–428) |
| / | Script time | 50 ms (49–51) | 24 ms (24–25) | 22 ms (22–23) |
| /issues/5280 | First contentful paint | 396 ms (388–396) | 420 ms (412–420) | 420 ms (416–428) |
| /issues/5280 | Largest contentful paint | 712 ms (440–720) | 420 ms (412–420) | 420 ms (416–428) |
| /issues/5280 | Script time | 45 ms (42–46) | 35 ms (34–36) | 33 ms (31–34) |

## Client navigation, no throttling

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| list to issue | Click to content | 57 ms (54–64) | 50 ms (48–53) | 52 ms (50–54) |
| list to issue | Click to comments | 353 ms (347–362) | 230 ms (230–232) | 231 ms (231–234) |
| list to issue | JS | 0.0 KB | 4.0 KB | 1.0 KB |
| list to issue | Data | 4.2 KB | 2.3 KB | 3.6 KB |
| list to issue | Requests | 1 | 2 | 3 |
| filter to open | Click to content | 45 ms (43–47) | 33 ms (31–34) | 33 ms (32–34) |
| filter to open | JS | 0.0 KB | 4.0 KB | 0.0 KB |
| filter to open | Data | 3.4 KB | 3.2 KB | 2.3 KB |
| filter to open | Requests | 1 | 3 | 1 |

## Client navigation, slow 4G and 4x CPU slowdown

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| list to issue | Click to content | 349 ms (348–352) | 225 ms (224–227) | 214 ms (213–218) |
| list to issue | Click to comments | 349 ms (348–353) | 234 ms (232–236) | 232 ms (230–235) |
| list to issue | JS | 0.0 KB | 4.0 KB | 1.0 KB |
| list to issue | Data | 3.8 KB | 2.3 KB | 3.6 KB |
| list to issue | Requests | 1 | 2 | 3 |
| filter to open | Click to content | 222 ms (219–225) | 215 ms (215–218) | 191 ms (186–198) |
| filter to open | JS | 0.0 KB | 4.0 KB | 0.0 KB |
| filter to open | Data | 2.2 KB | 3.2 KB | 2.3 KB |
| filter to open | Requests | 1 | 3 | 1 |
