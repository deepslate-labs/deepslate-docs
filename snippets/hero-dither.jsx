export const HeroDither = () => {
  useEffect(() => {
    const header = document.querySelector('[data-layout-item="page-header"]');
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!header || !context) return;

    const COLS = 180;
    const ROWS = 140;
    const LEVELS = 4;
    const ORIGIN_X = COLS / 2 / ROWS;
    const ORIGIN_Y = -0.08;
    const FRAME_MS = 1000 / 30;
    const PAINT_BUDGET_MS = 10;
    const BUDGET_SAMPLE_PAINTS = 10;
    const LOGO_SCALE = 0.14;
    const LOGO_CENTER = [428.7, 429.1];
    const PLATE_BASE = 0.72;
    const PLATE_INK = 0.16;
    const HALO_GAIN = 0.55;
    const SHINE_GAIN = 0.4;
    const SHINE_WIDTH = 0.07;
    const SHINE_FIRST_SECONDS = 1.2;
    const SHINE_SWEEP_SECONDS = 1.8;
    const PLATES = [
      { shade: 1, d: "M107.8 312.9L462.4 604.6L631.4 489.8L658.2 471.5C659.1 470.9 712.3 434.2 752.6 383.8C778.5 347.7 794.9 304.8 798.4 260.4C802.2 210.3 786.1 158.3 751.7 121.2C720 87.8 678 65.5 634.4 52.1C569.2 31.6 498.9 30.6 432.3 44.3C394.9 52.1 358.7 65.3 325.2 83.8C291 104.6 258.4 128 225.3 150.6C167.6 190.8 112.3 229.2 54.5996 269.3L107.7 313L107.8 312.9Z" },
      { shade: 0.92, d: "M462.4 714.7L640.7 591.3L674.2 568C674.4 567.9 677 566 681.5 562.6C696.2 551.3 730.9 523.1 761.7 485C785.6 452.2 807 409 806.9 359.6C765.8 436.1 680.9 494.6 676.2 497.8L462.4 644.8L100.2 348.1L51 382.1L144.3 458L462.4 714.7Z" },
      { shade: 0.85, d: "M692.5 594.3L462.4 754.7L98.8998 462.5L50.7998 494.3L462.4 827.2C517.8 788.7 571 750.2 625 711.8C645.7 698.4 663.7 685.5 679.3 673.3C738.5 627.3 764.3 591.4 774.5 574C782.1 560 788.8 544.3 793.9 526.9C798.6 510.6 800.1 498.1 800.1 487.8C788.4 504.7 779.1 515.2 763.1 532.2C727.2 570.1 693.9 593.4 692.5 594.3Z" },
    ];

    const fract = (x) => x - Math.floor(x);
    const smoothstep = (edge0, edge1, x) => {
      const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };
    const bayer2 = (x, y) => fract(0.5 * Math.floor(x) + 0.75 * Math.floor(y) * Math.floor(y));
    const bayer4 = (x, y) => bayer2(0.5 * x, 0.5 * y) * 0.25 + bayer2(x, y);
    const bayer8 = (x, y) => bayer4(0.5 * x, 0.5 * y) * 0.25 + bayer2(x, y);
    const hash = (px, py) => {
      let x = fract(px * 123.34);
      let y = fract(py * 456.21);
      const shift = x * (x + 45.32) + y * (y + 45.32);
      x += shift;
      y += shift;
      return fract(x * y);
    };
    const noise = (px, py) => {
      const ix = Math.floor(px), iy = Math.floor(py);
      const fx = px - ix, fy = py - iy;
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const bottom = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * ux;
      const top = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * ux;
      return bottom + (top - bottom) * uy;
    };
    const fbm = (px, py) => {
      let value = 0, amplitude = 0.5;
      for (let octave = 0; octave < 4; octave++) {
        value += amplitude * noise(px, py);
        const rx = 1.6 * px - 1.2 * py;
        py = 1.2 * px + 1.6 * py;
        px = rx;
        amplitude *= 0.5;
      }
      return value;
    };

    const cells = COLS * ROWS;
    const plate = new Float32Array(cells);
    const halo = new Float32Array(cells);
    const shineAxis = new Float32Array(cells);
    const angle = new Float32Array(cells);
    const radius = new Float32Array(cells);
    const reach = new Float32Array(cells);
    const threshold = new Float32Array(cells);

    const prepare = () => {
      const coverageOf = (paths) => {
        const layer = document.createElement("canvas");
        layer.width = COLS;
        layer.height = ROWS;
        const layerContext = layer.getContext("2d");
        layerContext.setTransform(LOGO_SCALE, 0, 0, LOGO_SCALE, COLS / 2 - LOGO_CENTER[0] * LOGO_SCALE, ROWS / 2 - LOGO_CENTER[1] * LOGO_SCALE);
        for (const { d, shade } of paths) {
          layerContext.fillStyle = `rgba(0, 0, 0, ${shade})`;
          layerContext.fill(new Path2D(d));
        }
        return layerContext.getImageData(0, 0, COLS, ROWS).data;
      };
      const plateCoverage = coverageOf(PLATES);

      for (let y = 0; y < ROWS; y++) {
        const cellY = ROWS - 1 - y;
        for (let x = 0; x < COLS; x++) {
          const i = y * COLS + x;
          const dx = (x + 0.5) / ROWS - ORIGIN_X;
          const dy = (cellY + 0.5) / ROWS - ORIGIN_Y;
          const edge = Math.hypot((x + 0.5 - COLS / 2) / (COLS / 2), (y + 0.5 - ROWS / 2) / (ROWS / 2));
          plate[i] = plateCoverage[i * 4 + 3] / 255;
          halo[i] = HALO_GAIN * (1 - smoothstep(0.55, 1, edge));
          shineAxis[i] = (x - 0.6 * y) / (COLS + 0.6 * ROWS) + 0.6 * ROWS / (COLS + 0.6 * ROWS);
          angle[i] = Math.atan2(dy, dx);
          radius[i] = Math.hypot(dx, dy);
          reach[i] = Math.exp(-radius[i] * radius[i]);
          threshold[i] = bayer8(x, cellY);
        }
      }

      const touchesPlate = (x, y) => {
        for (let ny = Math.max(0, y - 1); ny <= Math.min(ROWS - 1, y + 1); ny++) {
          for (let nx = Math.max(0, x - 1); nx <= Math.min(COLS - 1, x + 1); nx++) {
            if (plate[ny * COLS + nx] > 0) return true;
          }
        }
        return false;
      };
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (touchesPlate(x, y)) halo[y * COLS + x] = 0;
        }
      }
    };

    const image = context.createImageData(COLS, ROWS);
    let palette = [];
    let shineDirection = 1;

    const readPalette = () => {
      const probe = document.createElement("span");
      header.appendChild(probe);
      palette = [1, 2, 3, 4].map((level) => {
        probe.style.color = `var(--ds-dither-${level})`;
        return (getComputedStyle(probe).color.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
      });
      shineDirection = Number(getComputedStyle(probe).getPropertyValue("--ds-dither-shine")) || 1;
      probe.remove();
    };

    const shineCenter = (time) => {
      const sinceFirst = time - SHINE_FIRST_SECONDS;
      if (sinceFirst < 0) return null;
      const phase = sinceFirst;
      if (phase > SHINE_SWEEP_SECONDS) return null;
      return -0.15 + 1.3 * smoothstep(0, 1, phase / SHINE_SWEEP_SECONDS);
    };

    const paint = (time) => {
      const pixels = image.data;
      const shine = shineCenter(time);
      for (let i = 0; i < cells; i++) {
        let value = 0;
        if (plate[i] > 0 || halo[i] * reach[i] > 0.004) {
          const sx = angle[i] * 1.7;
          const sy = radius[i] * 2.2 - time * 0.08;
          const warpX = fbm(sx, sy + time * 0.02);
          const warpY = fbm(sx + 5.2, sy + 1.3);
          const ink = smoothstep(0.35, 0.8, fbm(sx + 1.2 * warpX + 1.7, sy + 1.2 * warpY + 9.2));
          const cloud = reach[i] * reach[i] * (0.35 + 0.5 * ink) + reach[i] * ink * 0.08;
          let surface = plate[i] * (PLATE_BASE + PLATE_INK * ink);
          if (shine !== null && plate[i] > 0) {
            const offset = (shineAxis[i] - shine) / SHINE_WIDTH;
            surface += shineDirection * SHINE_GAIN * plate[i] * Math.exp(-offset * offset);
          }
          value = Math.max(surface, halo[i] * cloud);
        }
        const tone = Math.min(LEVELS, Math.floor(value * LEVELS + threshold[i]));
        const o = i * 4;
        if (tone <= 0) {
          pixels[o + 3] = 0;
          continue;
        }
        const color = palette[tone - 1];
        pixels[o] = color[0];
        pixels[o + 1] = color[1];
        pixels[o + 2] = color[2];
        pixels[o + 3] = 255;
      }
      context.putImageData(image, 0, 0);
    };

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paintDurations = [];
    let time = 0, lastFrameAt = 0, lastPaintAt = 0, frame = 0;
    let onScreen = false, prepared = false, overBudget = false;

    const paintAndMeasure = () => {
      const start = performance.now();
      paint(time);
      if (paintDurations.length === BUDGET_SAMPLE_PAINTS) return;
      paintDurations.push(performance.now() - start);
      if (paintDurations.length < BUDGET_SAMPLE_PAINTS) return;
      const median = [...paintDurations].sort((a, b) => a - b)[BUDGET_SAMPLE_PAINTS / 2];
      overBudget = median > PAINT_BUDGET_MS;
    };

    const tick = (now) => {
      if (lastFrameAt) time += Math.min(now - lastFrameAt, 80) / 1000;
      lastFrameAt = now;
      if (now - lastPaintAt >= FRAME_MS) {
        lastPaintAt = now;
        paintAndMeasure();
      }
      frame = overBudget ? 0 : requestAnimationFrame(tick);
    };

    const showCanvas = () => {
      prepare();
      readPalette();
      paint(time);
      canvas.dataset.live = "";
      prepared = true;
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrameAt = 0;
      if (motion.matches && prepared) {
        time = 0;
        paint(time);
      }
      if (motion.matches || overBudget || !onScreen || document.hidden) return;
      if (!prepared) showCanvas();
      frame = requestAnimationFrame(tick);
    };

    const onThemeChange = () => {
      if (!prepared) return;
      readPalette();
      paint(time);
    };

    canvas.className = "ds-hero-canvas";
    canvas.width = COLS;
    canvas.height = ROWS;
    canvas.setAttribute("aria-hidden", "true");
    header.appendChild(canvas);

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    const theme = new MutationObserver(onThemeChange);
    visibility.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      theme.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      canvas.remove();
    };
  }, []);

  return null;
};
