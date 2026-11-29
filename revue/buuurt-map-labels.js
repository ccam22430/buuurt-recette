"use strict";

// The display rectangle must fit one polygon component, including its interior rings.
function mapLabelFootprint(map, geometry) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.map(polygon => {
    const rings = polygon.map(ring => ring.map(([lon, lat]) => map.latLngToContainerPoint([lat, lon])));
    const bounds = L.bounds(rings[0]);
    const edges = rings.flatMap(ring => ring.slice(1).map((end, i) => {
      const start = ring[i];
      return {start, end, left: Math.min(start.x, end.x), right: Math.max(start.x, end.x),
        top: Math.min(start.y, end.y), bottom: Math.max(start.y, end.y)};
    }));
    return {bounds, edges};
  });
}

function mapLabelContains(part, rect) {
  const {bounds, edges} = part;
  const {left, right, top, bottom} = rect;
  if (left <= bounds.min.x || top <= bounds.min.y || right >= bounds.max.x || bottom >= bounds.max.y) return false;
  const x = (left + right) / 2;
  const y = (top + bottom) / 2;
  let inside = false;
  for (const edge of edges) {
    const {start:a, end:b} = edge;
    const dx = b.x-a.x, dy = b.y-a.y;
    if ((a.y > y) !== (b.y > y) && x < a.x + (y-a.y)*dx/dy) inside = !inside;
    if (edge.right < left || edge.left > right || edge.bottom < top || edge.top > bottom) continue;
    // Clip the segment parameter to the box's x and y intervals.
    const xs = dx ? [(left-a.x)/dx, (right-a.x)/dx] : [0, 1];
    const ys = dy ? [(top-a.y)/dy, (bottom-a.y)/dy] : [0, 1];
    if (Math.max(0, Math.min(...xs), Math.min(...ys)) <= Math.min(1, Math.max(...xs), Math.max(...ys))) return false;
  }
  return inside;
}

function createMapLabelLayout(map, frame, pin) {
  const canvas = document.createElement("canvas").getContext("2d");
  const measurements = new Map();
  document.fonts.ready.then(() => measurements.clear());
  function variants(label) {
    const cached = measurements.get(label);
    if (cached) return cached;
    canvas.font = "700 12px Nunito, sans-serif";
    const words = label.split(/\s+/);
    const choices = [[label]];
    for (let first = 1; first < words.length; first++) {
      choices.push([words.slice(0,first).join(" "), words.slice(first).join(" ")]);
      for (let second = first + 1; second < words.length; second++) {
        choices.push([words.slice(0,first).join(" "), words.slice(first,second).join(" "), words.slice(second).join(" ")]);
      }
    }
    const result = choices.map(lines => ({lines, width:Math.ceil(Math.max(...lines.map(line => canvas.measureText(line).width)))+4,
      height:lines.length * 14 + 4})).sort((a,b) => a.lines.length-b.lines.length || a.width-b.width);
    measurements.set(label,result);
    return result;
  }

  return function layout(entries, circles) {
    const view = map.getContainer().getBoundingClientRect();
    const screen = map.getSize();
    const occupied = [pin.getElement(),frame.querySelector(".map-tools"),map.getContainer().querySelector(".leaflet-control-attribution")]
      .filter(Boolean).map(element => {
        const r = element.getBoundingClientRect();
        return {left:r.left-view.left, right:r.right-view.left, top:r.top-view.top, bottom:r.bottom-view.top};
      });
    function find(parts, anchor, options) {
      const candidates = [];
      for (const {bounds} of parts) {
        const x0 = Math.max(0,bounds.min.x), x1 = Math.min(screen.x,bounds.max.x);
        const y0 = Math.max(0,bounds.min.y), y1 = Math.min(screen.y,bounds.max.y);
        if (x1-x0 < 12 || y1-y0 < 12) continue;
        candidates.push(L.point((x0+x1)/2,(y0+y1)/2));
        for (let y=y0+5; y<y1; y+=8) for (let x=x0+5; x<x1; x+=8) candidates.push(L.point(x,y));
      }
      if (!candidates.length) return null;
      candidates.push(anchor);
      candidates.sort((a,b)=>a.distanceTo(anchor)-b.distanceTo(anchor));
      for (const option of options) {
        for (const point of candidates) {
          const rect = {left:point.x-option.width/2,right:point.x+option.width/2,
            top:point.y-option.height/2,bottom:point.y+option.height/2};
          if (rect.left < 2 || rect.top < 2 || rect.right > screen.x-2 || rect.bottom > screen.y-2 ||
              occupied.some(r=>rect.left<r.right+2 && rect.right>r.left-2 && rect.top<r.bottom+2 && rect.bottom>r.top-2)) continue;
          if (!parts.some(part=>mapLabelContains(part,rect))) continue;
          occupied.push(rect);
          return {point,option};
        }
      }
      return null;
    }
    for (const {feature, marker, label} of entries) {
      const placed = find(mapLabelFootprint(map,feature.geometry), map.latLngToContainerPoint(feature.properties.label),
        variants(feature.properties.buurtnaam));
      label.hidden = !placed;
      if (!placed) continue;
      const text = placed.option.lines.join("\n");
      if (label.textContent !== text) label.textContent = text;
      marker.setLatLng(map.containerPointToLatLng(placed.point));
    }
    for (const {feature, marker, anchor} of circles) {
      const element = marker.getElement();
      const placed = find(mapLabelFootprint(map,feature.geometry),map.latLngToContainerPoint(anchor),[{width:28,height:28}]);
      element.style.visibility = placed ? "" : "hidden";
      if (placed) marker.setLatLng(map.containerPointToLatLng(placed.point));
    }
  };
}
