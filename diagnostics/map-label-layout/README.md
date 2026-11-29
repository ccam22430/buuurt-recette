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

## Adaptive lettering follow-up

The fixed 12 px setting and sparse grid of candidate centres excluded names even where a smaller label would fit. The official GeoJSON contains a nonempty name for all 110 wijken and 25 gebieden. The adaptive layout now searches inside scanline spans, refines the candidate spacing when necessary, and fits each label independently. The font grows with the map zoom, while geometric constraints can reduce its size for smaller portions. Its lower stopping point depends on the actual rasterized ink height of Nunito rather than a preset font size. The three-line wrapping, full-rectangle geographic test and collision exclusions remain in force.

At the same opening camera, the Dolores fixture now displays 20, 20, 21, 20, 21 and 21 names at the six widths listed above. [Adaptive opening at 390 × 844](adaptive-390.png) improves on the four names in the previous revision. At close zoom some territories leave the frame, so the total number of labels can drop even as text grows. Narrow visible fragments can still lack room. The search approximates the best fit among sampled interior positions.

Chromium verified progressive size changes, zoom in/out, recentering, fullscreen, map levels, selection persistence and the Budget round trip. Separate checks used the real official polygons and actual DOM text boxes across four shop fixtures. These tests used browser emulation for mobile, with no physical phone.
