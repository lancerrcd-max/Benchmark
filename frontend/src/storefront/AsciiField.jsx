import { useEffect, useRef } from "react";

/**
 * Animated ASCII-art background: a rotating wireframe cube (rendered as
 * shaded ASCII characters, a la the classic "donut.c" technique) drawn on
 * a <canvas>, tinted with the site's accent color. Sits behind the hero
 * copy as a decorative, low-opacity layer.
 */
export default function AsciiField({ accent = "#f0812f", reduceMotion = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const CHARS = " .:-=+*#%@";
    const CELL = 11; // px per character cell
    const FIELD_SIZE = 340; // px — fixed square region the cube lives in, regardless of hero height
    let cols = 0;
    let rows = 0;
    let fieldCols = 0;
    let fieldRows = 0;
    let offsetCol = 0;
    let offsetRow = 0;
    let raf = null;
    let angleX = 0.6;
    let angleY = 0.4;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      cols = Math.ceil(canvas.width / CELL);
      rows = Math.ceil(canvas.height / CELL);

      fieldCols = Math.min(cols, Math.ceil(FIELD_SIZE / CELL));
      fieldRows = Math.min(rows, Math.ceil(FIELD_SIZE / CELL));
      offsetCol = Math.floor((cols - fieldCols) / 2);
      offsetRow = Math.floor(Math.min(rows * 0.28, rows - fieldRows) / 1); // bias toward upper hero
      offsetRow = Math.max(0, Math.min(offsetRow, rows - fieldRows));
    }
    resize();
    window.addEventListener("resize", resize);

    // 3D wireframe cube points, sampled densely along edges so we get a
    // continuous ASCII "line" rather than sparse dots.
    const points = [];
    const N = 26;
    const edges = [
      [[-1,-1,-1],[1,-1,-1]], [[1,-1,-1],[1,1,-1]], [[1,1,-1],[-1,1,-1]], [[-1,1,-1],[-1,-1,-1]],
      [[-1,-1,1],[1,-1,1]], [[1,-1,1],[1,1,1]], [[1,1,1],[-1,1,1]], [[-1,1,1],[-1,-1,1]],
      [[-1,-1,-1],[-1,-1,1]], [[1,-1,-1],[1,-1,1]], [[1,1,-1],[1,1,1]], [[-1,1,-1],[-1,1,1]],
    ];
    edges.forEach(([a, b]) => {
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        points.push([
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t,
          a[2] + (b[2] - a[2]) * t,
        ]);
      }
    });

    function draw() {
      const buf = new Array(cols * rows).fill(" ");
      const zbuf = new Array(cols * rows).fill(-Infinity);

      const cx = Math.cos(angleX), sx = Math.sin(angleX);
      const cy = Math.cos(angleY), sy = Math.sin(angleY);

      const scale = Math.min(fieldCols, fieldRows * 2) * 0.62;

      for (const [px, py, pz] of points) {
        // rotate around X then Y
        let y1 = py * cx - pz * sx;
        let z1 = py * sx + pz * cx;
        let x1 = px;

        let x2 = x1 * cy + z1 * sy;
        let z2 = -x1 * sy + z1 * cy;
        let y2 = y1;

        const depth = z2 + 3;
        const persp = 1 / depth;
        const sxp = Math.floor(offsetCol + fieldCols / 2 + x2 * scale * persp * 2);
        const syp = Math.floor(offsetRow + fieldRows / 2 + y2 * scale * persp);

        if (sxp >= 0 && sxp < cols && syp >= 0 && syp < rows) {
          const idx = syp * cols + sxp;
          if (persp > zbuf[idx]) {
            zbuf[idx] = persp;
            const shade = Math.max(2, Math.min(CHARS.length - 1, Math.floor((persp - 0.2) * 22)));
            buf[idx] = CHARS[shade];
          }
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${CELL}px "JetBrains Mono", "Fira Code", monospace`;
      ctx.textBaseline = "top";
      ctx.fillStyle = accent;

      for (let r = 0; r < rows; r++) {
        let rowStr = "";
        for (let c = 0; c < cols; c++) {
          rowStr += buf[r * cols + c];
        }
        if (rowStr.trim().length) {
          ctx.fillText(rowStr, 0, r * CELL);
        }
      }

      if (!reduceMotion) {
        angleX += 0.006;
        angleY += 0.009;
        raf = requestAnimationFrame(draw);
      }
    }

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [accent, reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      style={{ opacity: 0.9 }}
    />
  );
}
