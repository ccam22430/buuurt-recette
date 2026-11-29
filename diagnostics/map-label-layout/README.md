# COM-PUB-SPON-003 mobile map labels

Baseline: recipe commit `e3e2dba`. The change is enabled only by COM-PUB-SPON-003. The map starts in the district view, centred on the shop, and fits the current free radius inside the available map frame at the closest readable quarter zoom. The commercial settings, official GeoJSON, circle colours, eligibility, selected IDs and pricing dialog were left intact.

Labels use 12 CSS pixels of Nunito with fixed line height. The layout tries one to three lines at spaces, and searches the visible part of each real polygon. Every accepted rectangle has its centre inside the component and clears every exterior or interior ring segment. A ring wholly inside a label rectangle also rejects that candidate. The extra padding covers Leaflet pixel rounding and the text outline. Multicomponent geometry is checked one component at a time. Priority is green, yellow, authorized orange and grey, then distance to the shop. Selection circles use the same collision checks and keep their existing state, colours and size. Pan, zoom, map mode, fullscreen, resize and loaded fonts schedule one layout per animation frame.

## Initial labels and captures

| Viewport | Before | After |
| --- | ---: | ---: |
| 320 × 568 | [1](before-320.png) | [4](after-320.png) |
| 375 × 667 | [1](before-375.png) | [4](after-375.png) |
| 390 × 844 | [1](before-390.png) | [4](after-390.png) |
| 430 × 932 | [2](before-430.png) | [10](after-430.png) |
| 768 × 1024 | [2](before-768.png) | [11](after-768.png) |
| 1440 × 1000 | [2](before-1440.png) | [11](after-1440.png) |

All captures use the Dolores fixture and the same recipe shell. The layout is deterministic and greedy rather than an exhaustive packing solver. Very narrow territories and long labels without spaces can stay hidden until there is enough space. A label can leave the viewport on zoom if its territory also leaves the viewport. No physical handset was used.

## Browser verification

Chromium passed at all six sizes in the table. The scenario exercised the two map levels, zoom, fullscreen, recentering and the Budget round trip with selection retained. Visible names stayed at 12 CSS pixels. An independent browser test computed the geographic rectangle from each visible DOM label and subtracted its official polygon using polygon-clipping. It found no escaping label rectangle or overlap with another label, visible circle, store marker or map control in the Dolores, pilot, border and canal fixtures, across the initial view, zoom, pan, area mode and landscape resize. The initial 1 km radius fit all four fixture frames at 390 × 844. Additional names became visible on zoom when the territory remained in the frame.
