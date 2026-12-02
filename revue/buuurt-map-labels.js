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

function mapSelectionPointContains(part, {x,y}, radius) {
  const {bounds,edges} = part;
  if (x-radius < bounds.min.x || y-radius < bounds.min.y ||
      x+radius > bounds.max.x || y+radius > bounds.max.y) return false;
  let inside = false;
  for (const {start:a,end:b,left,right,top,bottom} of edges) {
    const dx = b.x-a.x, dy = b.y-a.y;
    if ((a.y > y) !== (b.y > y) && x < a.x + (y-a.y)*dx/dy) inside = !inside;
    if (right < x-radius || left > x+radius || bottom < y-radius || top > y+radius) continue;
    const length = dx*dx + dy*dy;
    const t = length ? Math.min(1,Math.max(0,((x-a.x)*dx+(y-a.y)*dy)/length)) : 0;
    if ((x-a.x-t*dx)**2 + (y-a.y-t*dy)**2 < radius**2) return false;
  }
  return inside;
}

function createMapLabelLayout(map, frame, pin) {
  const canvas = document.createElement("canvas").getContext("2d");
  const measurements = new Map();
  document.fonts.ready.then(() => measurements.clear());

  function measure(label) {
    if (measurements.has(label)) return measurements.get(label);
    canvas.font = "700 100px Nunito, sans-serif";
    const words = label.split(/\s+/);
    const choices = [[label]];
    for (let first = 1; first < words.length; first++) {
      choices.push([words.slice(0,first).join(" "), words.slice(first).join(" ")]);
      for (let second = first + 1; second < words.length; second++) {
        choices.push([words.slice(0,first).join(" "), words.slice(first,second).join(" "), words.slice(second).join(" ")]);
      }
    }
    const result = {
      variants: choices.map(lines => ({lines, width:Math.max(...lines.map(line => canvas.measureText(line).width))/100}))
        .sort((a,b) => a.lines.length-b.lines.length || a.width-b.width),
      // Stop only when the actual font's lowercase ink would be subpixel.
      pixelSize: 100 / canvas.measureText("x").actualBoundingBoxAscent
    };
    measurements.set(label,result);
    return result;
  }

  return function layout(entries, circles, overview, contextLabels) {
    const view = map.getContainer().getBoundingClientRect();
    const screen = map.getSize();
    const occupied = [pin.getElement(),frame.querySelector(".map-tools"),frame.querySelector(":scope > .level-switch"),map.getContainer().querySelector(".leaflet-control-attribution")]
      .filter(Boolean).map(element => {
        const r = element.getBoundingClientRect();
        return {left:r.left-view.left, right:r.right-view.left, top:r.top-view.top, bottom:r.bottom-view.top};
      });
    const zoomSize = Math.min(24,12 * 2 ** ((map.getZoom()-13.75)/3));

    function sample(parts, anchor, step) {
      const candidates = [];
      for (const part of parts) {
        const {bounds} = part;
        const x0 = Math.max(2,bounds.min.x), x1 = Math.min(screen.x-2,bounds.max.x);
        const y0 = Math.max(2,bounds.min.y), y1 = Math.min(screen.y-2,bounds.max.y);
        if (x1 <= x0 || y1 <= y0) continue;
        const ys = [(y0+y1)/2];
        for (let y=y0+step/2; y<y1; y+=step) ys.push(y);
        for (const y of ys) {
          const intersections = [];
          for (const {start:a,end:b} of part.edges) {
            if ((a.y>y) !== (b.y>y)) intersections.push(a.x + (y-a.y)*(b.x-a.x)/(b.y-a.y));
          }
          intersections.sort((a,b)=>a-b);
          for (let i=1; i<intersections.length; i+=2) {
            const left = Math.max(x0,intersections[i-1]), right = Math.min(x1,intersections[i]);
            if (right <= left) continue;
            candidates.push({part,point:L.point((left+right)/2,y)});
            for (let x=left+step/2; x<right; x+=step) candidates.push({part,point:L.point(x,y)});
          }
        }
        candidates.push({part,point:anchor});
      }
      return candidates.sort((a,b)=>a.point.distanceTo(anchor)-b.point.distanceTo(anchor));
    }

    function find(candidates, options, roundCenter = false) {
      for (const option of options) {
        for (const {point: candidate,part} of candidates) {
          // Leaflet rounds the projected icon center to a whole pixel.
          const point = roundCenter ? candidate.round() : candidate;
          const rect = {left:point.x-option.width/2,right:point.x+option.width/2,
            top:point.y-option.height/2,bottom:point.y+option.height/2};
          if (rect.left < 2 || rect.top < 2 || rect.right > screen.x-2 || rect.bottom > screen.y-2 ||
              occupied.some(r=>rect.left<r.right+2 && rect.right>r.left-2 && rect.top<r.bottom+2 && rect.bottom>r.top-2)) continue;
          const fits = option.size === undefined ? mapLabelContains(part,rect) :
            mapSelectionPointContains(part,point,option.width/2);
          if (fits) return {point,option,rect};
        }
      }
      return null;
    }

    for (const {feature, marker, label} of entries) {
      const parts = mapLabelFootprint(map,feature.geometry);
      const anchor = map.latLngToContainerPoint(feature.properties.label);
      const measured = measure(feature.properties.buurtnaam);
      const atSize = (candidates,size) => find(candidates, measured.variants.map(({lines,width}) => ({
        lines, width:Math.ceil(width*size)+3, height:lines.length*size*1.16+3
      })));
      let candidates = sample(parts,anchor,6);
      let placed = atSize(candidates,zoomSize);
      let size = zoomSize;
      if (!placed) {
        let low = measured.pixelSize, high = zoomSize;
        placed = atSize(candidates,low);
        if (!placed && candidates.length) {
          candidates = sample(parts,anchor,2);
          placed = atSize(candidates,low);
        }
        if (placed) {
          while (high-low > .25) {
            const mid = (low+high)/2;
            const fit = atSize(candidates,mid);
            if (fit) {
              low = mid;
              placed = fit;
            } else high = mid;
          }
        }
        size = low;
      }
      label.hidden = !placed;
      if (!placed) continue;
      occupied.push(placed.rect);
      label.style.fontSize = size+"px";
      label.style.lineHeight = "1.16";
      const text = placed.option.lines.join("\n");
      if (label.textContent !== text) label.textContent = text;
      marker.setLatLng(map.containerPointToLatLng(placed.point));
    }
    const points = [];
    for (const {feature, marker, anchor} of circles) {
      const element = marker.getElement();
      const parts = mapLabelFootprint(map,feature.geometry);
      const origin = map.latLngToContainerPoint(anchor);
      const candidates = sample(parts,origin,6);
      const placed = overview ? null : find(candidates,[{width:28,height:28}],true);
      if (!placed) {
        // Only the yellow portion can host a compact selection point.
        element.hidden = true;
        if (feature.properties.category === "direct") points.push({element,marker,parts,origin,candidates});
        continue;
      }
      element.classList.remove("is-selection-point");
      element.hidden = false;
      occupied.push(placed.rect);
      marker.setLatLng(map.containerPointToLatLng(placed.point));
    }
    for (const element of contextLabels) {
      const r = element.getBoundingClientRect();
      occupied.push({left:r.left-view.left,right:r.right-view.left,top:r.top-view.top,bottom:r.bottom-view.top});
    }
    const diameter = Math.min(12, 6 + Math.max(0,map.getZoom()-map.getMinZoom())*1.5);
    const sizes = diameter > 6 ? [diameter, 6] : [6];
    const options = sizes.map(size => ({size,width:size+2,height:size+2}));
    for (const {element,marker,parts,origin,candidates} of points) {
      const placed = find(candidates,options,true) || find(sample(parts,origin,2),options,true);
      element.hidden = !placed;
      if (!placed) continue;
      occupied.push(placed.rect);
      element.classList.add("is-selection-point");
      element.style.setProperty("--selection-point-size",placed.option.size+"px");
      marker.setLatLng(map.containerPointToLatLng(placed.point));
    }
  };
}
