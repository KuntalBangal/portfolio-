import { useEffect, useRef } from 'react';

// A continuously rotating dotted Earth. No packages needed.
// Land shapes: Natural Earth (public domain), packed as a 240 x 120 on/off grid.
const LAND = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj/z////3EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/++f///wcAAPADgAEAAOADAAAAAAAAAAAAAAAg3N4f/v///wcAAB8AAAAAAAA4AAAAAAAAAAAAAAADAOAH/P///wcAAA4AAAAAAAAwAAAAAAAAAAAAAAC8cQwBAP///wcAAAAAAIAHAMD/DwDwAAAAAAAAAOAAAAAAAPz//wMAAAAAAGAAAPz/AQAAAAAAAAAAAOBdc/MDAPj//wEAAAAAABjAwP///z9gAAAAA4AAAED8A/P/AOD//wEAAAAAADjg/v///z//HwCAAPj/A0/8X4PwB/D//wAAAOA/AADh/v///////wM+A/7///8Pw56BB+D/DwAAAPz/Y+zf/f//////////N/D///////+Bf/D/AQAAAP7/x////v//////////GP7//////7/wJ+AfAH4AAD9++P//////////////AOD//////88GH8AfAAwAwJ////////////////9/APz//////wNxDIAPAAAA8M///////////////98/APzf/////wHwAwAGAAAA+M///////////////+ADAPAB+P///wHwMwAAAAAA8A//////////////ZBgAAIACgP///wPgfwAAAAAQAAf///////////8fAA4AACAAAP///z/gfwAAAAAwYMf///////////8PAB8AAAQAAP7////5/wMAAABoQOj///////////8DAA8AAAAAgPz////5/wcAAADs+P////////////9/AAcAAAAAAPj////7/wMAAADg+f////////////9/AAEAAAAAAPj/////zwAAAAAw/v////////////+/AAAAAAAAAPD/////Gw4AAACg//////////////8fAAAAAAAAAOD/////HxAAAADA//////////////8fAAAAAAAAAOD//////wAAAACA//9P/vj///////8PAAAAAAAAAOD/////EwAAAACA//wHfPz////////HAAAAAAAAAOD/////AQAAAAD8g/EH8Pj////////gAAAAAAAAAOD/////AAAAAAD8Aebn+fH//////z8AAAAAAAAAAOD///9/AAAAAAD8AGT8//H//////xpgAAAAAAAAAMD///8/AAAAAAD8AMT8//H/////fzggAAAAAAAAAID///8fAAAAAABwdAD8/////////zE4AAAAAAAAAID///8fAAAAAACwfwBD/////////zA/AAAAAAAAAAD+//8PAAAAAAD4fwAA/////////wAHAAAAAAAAAAD8//8DAAAAAAD8/2OA/////////4EAAAAAAAAAAADo//8DAAAAAAD8/+///////////wEAAAAAAAAAAADo/wkCAAAAAAD+//////z//////wEAAAAAAAAAAADYfwACAAAAAID///8///n//////wEAAAAAAAAAAACgfwAWAAAAAMD///9//+H//////wAAAAAAAAAAAAAgfwAAAAAAAMD///9//jPg////fwAAAAAAAAAAAAAAfgAAAAAAAOD//////H/A////PwEAAAAAAAAAAAAAfAAIAAAAAOD//////f/A/+f/BwAAAAAAAAAAAAAAfDBwAAAAAOD/////+X8A/sN/AAAAAAAAAAAAAAAA+DgAAwAAAOD/////+T8A/oB/AwAAAAAAAAAAAAAA4B8AAAAAAOD/////8x8AfoB/AAMAAAAAAAAAAAAAgPwAAAAAAOD/////8wcAPoD+AAEAAAAAAAAAAAAAAPgBAAAAAOD/////7wEAHAD+AQEAAAAAAAAAAAAAAMAAAAAAAOD/////PwAAHAD8AQQAAAAAAAAAAAAAAICAAgAAAMD/////HwMAGADgAAoAAAAAAAAAAAAAAADBfgAAAID//////wMAGABAAAAAAAAAAAAAAAAAAADy/wAAAID//////wEAIAAGAAwAAAAAAAAAAAAAAADw/wEAAAD//////wEAIAAIAAgAAAAAAAAAAAAAAADw/x8AAAD8+P///wAAAAAZYAAAAAAAAAAAAAAAAADg/z8AAAAAwP///wAAAAAbMAAAAAAAAAAAAAAAAADw/z8AAAAAwP//fwAAAAAWfAAAAAAAAAAAAAAAAAD4/38AAAAAwP//HwAAAAAcficAAAAAAAAAAAAAAAD8//8BAAAAwP//DwAAAAAYPiABAAAAAAAAAAAAAAD8//8DAAAAwP//BwAAAAA4vgEaAAAAAAAAAAAAAAD8//8/AAAAgP//BwAAAABwEBL+AAAAAAAAAAAAAAD8////AAAAAP//AwAAAABgAADwAQAAAAAAAAAAAAD8////AQAAAP//AwAAAADABADyAwEAAAAAAAAAAAD4////AQAAAP7/AwAAAAAAHADwBgQAAAAAAAAAAADw////AAAAAP7/BwAAAAAAAAQADAAAAAAAAAAAAADw//9/AAAAAP7/BwAAAAAAAAAAAAAAAAAAAAAAAADg//9/AAAAAP7/BwAAAAAAAICHAAAAAAAAAAAAAADg//8/AAAAAP//BwEAAAAAANDHAAAAAAAAAAAAAADA//8/AAAAAP//hwMAAAAAAPjHAQAAAAAAAAAAAAAA//8/AAAAAP//4QEAAAAAAPzfAQAAAAAAAAAAAAAA/v8/AAAAAP//4AEAAAAAAP7/AwAAAAAAAAAAAAAA/v8fAAAAAP5/wAAAAAAAgP//ByAAAAAAAAAAAAAA/v8fAAAAAP7/4AAAAAAA4P//D0AAAAAAAAAAAAAA/v8HAAAAAPz/4AAAAAAA8P//HwAAAAAAAAAAAAAA/v8AAAAAAPx/YAAAAAAA8P//PwAAAAAAAAAAAAAA/v8AAAAAAPw/AAAAAAAA8P//PwAAAAAAAAAAAAAA/v8AAAAAAPw/AAAAAAAA8P//PwAAAAAAAAAAAAAA/38AAAAAAPgfAAAAAAAA4P//PwAAAAAAAAAAAAAA/z8AAAAAAPAPAAAAAAAA4P//PwAAAAAAAAAAAAAA/x8AAAAAAPAHAAAAAAAA4B/+PwAAAAAAAAAAAAAA/w8AAAAAAPABAAAAAAAA4Af0HwAAAAAAAAAAAAAA/wMAAAAAAAAAAAAAAAAAAADwDwAIAAAAAAAAAACA/wMAAAAAAAAAAAAAAAAAAADgDwAQAAAAAAAAAACA/wEAAAAAAAAAAAAAAAAAAADAAgBwAAAAAAAAAACAfwAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAACAHwAAAAAAAAAAAAAAAAAAAAAABgAQAAAAAAAAAACAHwAAAAAAAAAAAAAAAAAAAAAABgAMAAAAAAAAAADADwAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAADABwAAAAAAAAAAAAAAAAAAAAAAAIADAAAAAAAAAADADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAgwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAAADwAAAR4Pv4HAAAAAAAAAAAAAAAACAAAAAAAAAAA4P8/4P//////BwAAAAAAAAAAAAAAPwAAAAAAAADg//8//P///////wMAAAAAAAAAAACAewAAAADI/v////8///////////8BAAAAAAAAABAAeAAAAID///////////////////8DAAAAAAAe4P//fwAAAMD//////////////////38AAADA////////BwAAAPz//////////////////x8AAEDz//////8/AAAA8P///////////////////x8AABj///////8PAIAH/////////////////////38AAADA//////8/gPAD4P///////////////////wcAAAD+////////P4Dx/////////////////////w8AAAD8//////////////////////////////////8A/wMA/v//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////';

const SECONDS_PER_TURN = 60; // smaller number = faster spin
const MAX_RADIUS = 315; // globe size in pixels, as in the Figma desktop frame
const TILT = 18; // degrees of latitude facing the viewer

const COLORS = {
  dark: { core: '#05070f', edge: '#0b1024', dot: '170, 190, 225', city: '#7cc4ff', glow: 0.8 },
  light: { core: '#e6e3ea', edge: '#d9d8e6', dot: '90, 100, 145', city: '#5c6fb0', glow: 0.35 },
};

const CITIES = [
  [40.7, -74], [43.7, -79.4], [34, -118.2], [19.4, -99.1], [4.7, -74.1], [-23.5, -46.6],
  [51.5, -0.1], [30, 31.2], [-1.3, 36.8], [19.1, 72.9], [22.6, 88.4], [35.7, 139.7], [-33.9, 151.2],
];

const RAD = Math.PI / 180;

// Turn [latitude, longitude] into the values needed on every frame.
const toPoint = ([lat, lon]) => ({ sin: Math.sin(lat * RAD), cos: Math.cos(lat * RAD), lon: lon * RAD });

function landPoints() {
  const bits = atob(LAND);
  const points = [];
  for (let lat = -84; lat <= 84; lat += 2) {
    // Fewer dots near the poles keeps the spacing even.
    const count = Math.round(180 * Math.cos(lat * RAD));
    for (let k = 0; k < count; k++) {
      const lon = -180 + (k * 360) / count;
      const x = Math.min(239, Math.floor((lon + 180) / 1.5));
      const y = Math.min(119, Math.floor((90 - lat) / 1.5));
      const i = y * 240 + x;
      if (bits.charCodeAt(i >> 3) & (1 << (i & 7))) points.push(toPoint([lat, lon]));
    }
  }
  return points;
}

// The sphere and its coloured rim never change, so they are drawn only once per size.
function drawSphere(width, height, dpr, cx, cy, r, colors) {
  const layer = document.createElement('canvas');
  layer.width = width * dpr;
  layer.height = height * dpr;
  const g = layer.getContext('2d');
  g.scale(dpr, dpr);

  const fill = g.createRadialGradient(cx, cy, 0, cx, cy, r);
  fill.addColorStop(0, colors.core);
  fill.addColorStop(1, colors.edge);
  g.fillStyle = fill;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();

  const rim = g.createLinearGradient(cx - r, cy + r, cx + r, cy - r);
  rim.addColorStop(0, '#7b3fe4');
  rim.addColorStop(0.5, '#3b4cb8');
  rim.addColorStop(1, '#2bb3e6');
  g.globalAlpha = colors.glow;
  g.strokeStyle = rim;
  g.shadowBlur = 40 * dpr;
  for (const [lineWidth, shadow] of [[6, '#6a45d8'], [3, '#2f8fd0'], [1, '#7b3fe4']]) {
    g.lineWidth = lineWidth;
    g.shadowColor = shadow;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.stroke();
  }
  return layer;
}

export default function EarthBackground({ theme = 'dark', desktopOnly = true }) {
  const canvasRef = useRef(null);
  const angleRef = useRef(-75); // longitude facing the viewer; survives theme changes

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const colors = COLORS[theme] ?? COLORS.dark;
    const land = landPoints();
    const cities = CITIES.map(toPoint);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sinTilt = Math.sin(TILT * RAD);
    const cosTilt = Math.cos(TILT * RAD);
    let size, sphere, frame, last;

    function project(p) {
      const lon = p.lon - angleRef.current * RAD;
      const cosLon = Math.cos(lon);
      const z = sinTilt * p.sin + cosTilt * p.cos * cosLon; // above 0 = front side
      return {
        z,
        x: size.cx + size.r * p.cos * Math.sin(lon),
        y: size.cy - size.r * (cosTilt * p.sin - sinTilt * p.cos * cosLon),
      };
    }

    function draw() {
      if (!size) return;
      ctx.clearRect(0, 0, size.width, size.height);
      ctx.drawImage(sphere, 0, 0, size.width, size.height);
      const dot = Math.max(1.2, size.r / 170);
      for (const p of land) {
        const { x, y, z } = project(p);
        if (z <= 0) continue;
        ctx.fillStyle = `rgba(${colors.dot}, ${0.2 + 0.65 * z})`;
        ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot);
      }
      ctx.fillStyle = colors.city;
      for (const p of cities) {
        const { x, y, z } = project(p);
        if (z <= 0.1) continue;
        for (const [radius, alpha] of [[8, 0.25], [3.5, 1]]) {
          ctx.globalAlpha = alpha * Math.min(1, z * 2);
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    function resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) {
        size = undefined;
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = Math.min(MAX_RADIUS, width * 0.42, height * 0.42);
      size = { width, height, cx: width / 2, cy: height / 2, r };
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sphere = drawSphere(width, height, dpr, size.cx, size.cy, r, colors);
      draw();
    }

    function animate(now) {
      // The Earth turns west to east, so the facing longitude goes down.
      const seconds = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      angleRef.current = (angleRef.current - (360 / SECONDS_PER_TURN) * seconds) % 360;
      draw();
      frame = requestAnimationFrame(animate);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!still) frame = requestAnimationFrame(animate);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [theme, desktopOnly]);

  // The tablet and mobile frames have no globe. Pass desktopOnly={false} to show it there too.
  return (
    <>
      {desktopOnly && <style>{'@media (max-width: 1199px) { .earth-bg { display: none; } }'}</style>}
      <canvas
        ref={canvasRef}
        className="earth-bg"
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      />
    </>
  );
}

