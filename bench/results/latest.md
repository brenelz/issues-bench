# Results

2026-12-22T00:39:23.078Z, Node v24.21.0, Apple M2, 7 interleaved rounds. Times are medians with the middle half of runs in brackets. Sizes are brotli bytes over the wire.

## Transferred per page load

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| / | JS | 134.0 KB | 68.0 KB | 45.9 KB |
| / | HTML document | 7.2 KB | 6.1 KB | 6.0 KB |
| / | CSS | 2.6 KB | 2.5 KB | 2.5 KB |
| / | Prefetched data | 33.7 KB | 17.7 KB | 17.6 KB |
| / | Total | 177.5 KB | 94.3 KB | 72.0 KB |
| / | Requests | 24 | 14 | 23 |
| /issues/5280 | JS | 134.0 KB | 67.2 KB | 44.2 KB |
| /issues/5280 | HTML document | 7.6 KB | 6.2 KB | 6.3 KB |
| /issues/5280 | CSS | 2.6 KB | 2.5 KB | 2.5 KB |
| /issues/5280 | Prefetched data | 1.8 KB | 0.0 KB | 0.0 KB |
| /issues/5280 | Total | 145.9 KB | 75.8 KB | 53.0 KB |
| /issues/5280 | Requests | 12 | 6 | 8 |

## Server response

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| list cold | First byte | 1.0 ms (1.0–1.1) | 1.3 ms (1.2–1.5) | 1.1 ms (1.0–1.2) |
| list cold | Main content | 5.2 ms (5.1–5.7) | 2.0 ms (1.9–2.3) | 1.6 ms (1.6–1.8) |
| list cold | Last byte | 9.2 ms (8.9–9.7) | 2.1 ms (1.9–2.3) | 1.7 ms (1.7–1.9) |
| list cold | HTML, uncompressed | 62.9 KB | 21.9 KB | 25.9 KB |
| list warm | First byte | 0.9 ms (0.9–1.1) | 1.2 ms (1.1–1.4) | 1.1 ms (1.0–1.2) |
| list warm | Main content | 4.4 ms (4.2–4.4) | 1.9 ms (1.8–2.1) | 1.6 ms (1.5–1.7) |
| list warm | Last byte | 6.8 ms (6.6–7.2) | 1.9 ms (1.8–2.2) | 1.7 ms (1.6–1.8) |
| list warm | HTML, uncompressed | 62.8 KB | 21.9 KB | 25.9 KB |
| issue cold | First byte | 1.1 ms (1.0–1.2) | 1.1 ms (1.0–1.2) | 1.0 ms (0.9–1.2) |
| issue cold | Main content | 4.9 ms (4.7–5.4) | 2.5 ms (2.2–2.9) | 2.2 ms (2.0–2.6) |
| issue cold | Comments | 4.7 ms (4.6–5.2) | 2.6 ms (2.2–2.9) | 2.3 ms (2.0–2.7) |
| issue cold | Last byte | 8.5 ms (8.2–9.0) | 2.6 ms (2.2–2.9) | 2.3 ms (2.1–2.7) |
| issue cold | HTML, uncompressed | 40.0 KB | 14.2 KB | 17.5 KB |
| issue warm | First byte | 1.0 ms (1.0–1.2) | 1.1 ms (1.0–1.1) | 1.0 ms (0.9–1.0) |
| issue warm | Main content | 4.0 ms (3.8–4.2) | 2.5 ms (2.1–2.7) | 2.1 ms (1.8–2.4) |
| issue warm | Comments | 4.2 ms (4.0–4.3) | 2.5 ms (2.1–2.7) | 2.2 ms (1.8–2.5) |
| issue warm | Last byte | 7.7 ms (7.4–8.0) | 2.5 ms (2.1–2.7) | 2.2 ms (1.9–2.5) |
| issue warm | HTML, uncompressed | 39.7 KB | 14.2 KB | 17.5 KB |

## Throughput, warm, 50 connections, uncompressed

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| list, 25 rows | Server CPU per request | 4.12 ms | 1.05 ms | 0.90 ms |
| list, 25 rows | Requests per second | 361 | 1,484 | 1,703 |
| list, 25 rows | Median latency | 135 ms (130–139) | 34 ms (33–35) | 29 ms (29–30) |
| list, 25 rows | 99th percentile latency | 419 ms (205–429) | 49 ms (46–50) | 41 ms (40–42) |
| list, 500 rows | Server CPU per request | 29.51 ms | 3.65 ms | 6.02 ms |
| list, 500 rows | Requests per second | 45 | 357 | 227 |
| list, 500 rows | Median latency | 788 ms (661–814) | 134 ms (133–137) | 213 ms (213–215) |
| list, 500 rows | 99th percentile latency | 4328 ms (4179–4412) | 336 ms (305–378) | 952 ms (886–987) |
| issue | Server CPU per request | 3.73 ms | 2.01 ms | 1.79 ms |
| issue | Requests per second | 379 | 613 | 665 |
| issue | Median latency | 129 ms (127–138) | 80 ms (80–83) | 73 ms (73–73) |
| issue | 99th percentile latency | 299 ms (269–362) | 98 ms (98–107) | 96 ms (91–106) |

## Page load, no throttling

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| / | First contentful paint | 24 ms (24–32) | 24 ms (24–24) | 24 ms (24–24) |
| / | Largest contentful paint | 352 ms (352–356) | 40 ms (40–44) | 44 ms (40–48) |
| / | Script time | 18 ms (18–19) | 12 ms (12–12) | 11 ms (11–11) |
| /issues/5280 | First contentful paint | 24 ms (20–24) | 20 ms (20–20) | 20 ms (20–24) |
| /issues/5280 | Largest contentful paint | 360 ms (360–364) | 48 ms (44–48) | 44 ms (40–44) |
| /issues/5280 | Script time | 13 ms (12–13) | 11 ms (11–11) | 9.5 ms (9.4–9.5) |

## Page load, slow 4G and 4x CPU slowdown

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| / | First contentful paint | 404 ms (396–404) | 404 ms (396–404) | 400 ms (396–412) |
| / | Largest contentful paint | 716 ms (716–724) | 428 ms (420–428) | 436 ms (420–436) |
| / | Script time | 57 ms (56–57) | 43 ms (43–44) | 37 ms (36–38) |
| /issues/5280 | First contentful paint | 392 ms (368–396) | 388 ms (384–392) | 396 ms (392–400) |
| /issues/5280 | Largest contentful paint | 708 ms (700–724) | 432 ms (424–432) | 432 ms (432–440) |
| /issues/5280 | Script time | 44 ms (44–46) | 42 ms (40–44) | 36 ms (35–36) |

## Client navigation, no throttling

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| list to issue | Click to content | 46 ms (46–49) | 48 ms (46–49) | 45 ms (44–47) |
| list to issue | Click to comments | 60 ms (49–62) | 48 ms (46–49) | 45 ms (44–47) |
| list to issue | JS | 0.0 KB | 0.0 KB | 0.0 KB |
| list to issue | Data | 5.0 KB | 0.0 KB | 0.0 KB |
| list to issue | Requests | 1 | 0 | 0 |
| filter to open | Click to content | 48 ms (46–50) | 47 ms (47–48) | 30 ms (30–32) |
| filter to open | JS | 0.0 KB | 0.0 KB | 0.0 KB |
| filter to open | Data | 13.2 KB | 10.5 KB | 9.6 KB |
| filter to open | Requests | 4 | 4 | 5 |

## Client navigation, slow 4G and 4x CPU slowdown

| | Metric | Next | Solid SC | Solid SPA |
| --- | --- | ---: | ---: | ---: |
| list to issue | Click to content | 68 ms (65–70) | 60 ms (59–62) | 57 ms (56–57) |
| list to issue | Click to comments | 203 ms (200–205) | 60 ms (59–62) | 57 ms (56–57) |
| list to issue | JS | 0.0 KB | 0.0 KB | 0.0 KB |
| list to issue | Data | 3.2 KB | 0.0 KB | 0.0 KB |
| list to issue | Requests | 1 | 0 | 0 |
| filter to open | Click to content | 207 ms (205–216) | 196 ms (188–198) | 190 ms (184–192) |
| filter to open | JS | 0.0 KB | 0.0 KB | 0.0 KB |
| filter to open | Data | 8.4 KB | 10.5 KB | 9.6 KB |
| filter to open | Requests | 4 | 4 | 5 |
