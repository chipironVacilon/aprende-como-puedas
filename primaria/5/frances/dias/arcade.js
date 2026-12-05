/*
 * "Atrapa el día" — the arcade mini-game of the days activity.
 *
 * The objective shows one day in Spanish. French day words fall down the
 * stage; the player slides the bar at the bottom and catches the French word
 * that means the target. Catching the right one scores and changes the
 * target; catching a wrong one or letting the target fall costs a life.
 *
 * Plain canvas 2D, no engine and no dependency: the activity stays a single
 * self-contained folder that opens with a double click, offline.
 *
 * Usage from the page:
 *   const game = window.DiasArcade.mount(rootElement, {
 *     days: DAYS,                    // dataset of datos.js
 *     play: (day) => Sonido.play(day.fr),
 *     onFinish: ({ score, stars, bestStreak }) => { … }
 *   });
 *   game.destroy();                  // when the screen changes
 *
 * The returned handle also exposes a read-only snapshot of the game
 * (game.state(), used by verificar.mjs and handy while debugging) and is left
 * on the root element as `root.__arcade`.
 *
 * Controls: ← → or A / D, the on-screen buttons, or dragging a finger over the
 * stage. Space pauses.
 */
(function () {
  "use strict";

  const WIDTH = 480;
  const HEIGHT = 380;
  const LIVES = 3;
  const PADDLE_W = 92;
  const PADDLE_H = 20;
  const PADDLE_Y = HEIGHT - 48;
  const PADDLE_SPEED = 430;
  const HITS_PER_LEVEL = 6;
  const MAX_LEVEL = 6;
  const CARD_FONT = '900 19px ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif';

  const COLOR = {
    skyTop: "#fff7e8",
    skyBottom: "#ffe3ad",
    lane: "rgba(27, 36, 80, 0.08)",
    ink: "#1b2450",
    card: "#fffdf7",
    shadow: "rgba(27, 36, 80, 0.22)",
    paddle: "#7b5cff",
    paddleTop: "#ffc93c",
    good: "#23c6a8",
    bad: "#ff5c8a",
    gold: "#ffc93c"
  };

  const random = (limit) => Math.floor(Math.random() * limit);
  const pick = (list) => list[random(list.length)];

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function mount(root, api) {
    if (!root) return { destroy() {} };
    const days = (api && api.days) || [];
    if (days.length < 2) return { destroy() {} };

    const canvas = root.querySelector("[data-arcade-canvas]");
    const stage = root.querySelector("[data-arcade-stage]");
    const targetEl = root.querySelector("[data-arcade-target]");
    const scoreEl = root.querySelector("[data-arcade-score]");
    const livesEl = root.querySelector("[data-arcade-lives]");
    const levelEl = root.querySelector("[data-arcade-level]");
    const overlay = root.querySelector("[data-arcade-overlay]");
    const overlayTitle = root.querySelector("[data-arcade-overlay-title]");
    const overlayNote = root.querySelector("[data-arcade-overlay-note]");
    const startButton = root.querySelector("[data-arcade-start]");
    const pauseButton = root.querySelector("[data-arcade-pause]");
    const statusEl = root.querySelector("[data-arcade-status]");
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const keys = new Set();
    let state = null;
    let frame = 0;
    let last = 0;
    let destroyed = false;

    /* ---------- canvas size ---------- */

    function sizeCanvas() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(WIDTH * ratio);
      canvas.height = Math.round(HEIGHT * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    /* ---------- game state ---------- */

    function pickTarget(previous) {
      const pool = previous ? days.filter((day) => day.fr !== previous.fr) : days;
      return pick(pool);
    }

    function freshState() {
      return {
        running: true,
        paused: false,
        over: false,
        score: 0,
        lives: LIVES,
        level: 1,
        hits: 0,
        streak: 0,
        bestStreak: 0,
        paddleX: WIDTH / 2,
        drops: [],
        particles: [],
        spawnIn: 900,
        shake: 0,
        target: pickTarget(null),
        announcement: ""
      };
    }

    function fallSpeed(st) {
      return 58 + (st.level - 1) * 13;
    }

    function spawnGap(st) {
      return Math.max(740, 1650 - (st.level - 1) * 150);
    }

    function cardWidth(text) {
      ctx.font = CARD_FONT;
      return Math.max(80, ctx.measureText(text).width + 30);
    }

    function spawnDrop(st) {
      const hasTarget = st.drops.some((drop) => drop.day.fr === st.target.fr);
      const showTarget = !hasTarget || Math.random() < 0.55;
      const day = showTarget
        ? st.target
        : pick(days.filter((item) => item.fr !== st.target.fr));
      const w = cardWidth(day.fr);
      st.drops.push({
        day,
        w,
        x: w / 2 + 10 + Math.random() * Math.max(1, WIDTH - w - 20),
        y: -30,
        vy: fallSpeed(st) + Math.random() * 16
      });
    }

    function addParticles(st, x, y, color) {
      if (reducedMotion) return;
      for (let i = 0; i < 8; i += 1) {
        st.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 180,
          vy: -Math.random() * 150 - 20,
          life: 0.6,
          color
        });
      }
    }

    function announce(message) {
      if (statusEl) statusEl.textContent = message;
    }

    function paintHud(st) {
      if (!st) return;
      if (targetEl) targetEl.textContent = st.target.es;
      if (scoreEl) scoreEl.textContent = String(st.score);
      if (levelEl) levelEl.textContent = String(st.level);
      if (livesEl) {
        const hearts = "❤️".repeat(Math.max(0, st.lives)) + "🖤".repeat(LIVES - Math.max(0, st.lives));
        livesEl.textContent = hearts;
        livesEl.setAttribute("aria-label", `Vidas: ${Math.max(0, st.lives)} de ${LIVES}`);
      }
      if (pauseButton) pauseButton.textContent = st.paused ? "Seguir" : "Pausa";
    }

    function showOverlay(title, note, buttonLabel) {
      if (overlayTitle) overlayTitle.textContent = title;
      if (overlayNote) {
        overlayNote.textContent = note || "";
        overlayNote.hidden = !note;
      }
      if (startButton) startButton.textContent = buttonLabel;
      if (overlay) overlay.hidden = false;
    }

    function hideOverlay() {
      if (overlay) overlay.hidden = true;
    }

    /* ---------- rules ---------- */

    function catchDrop(st, drop) {
      const dropIndex = st.drops.indexOf(drop);
      if (dropIndex > -1) st.drops.splice(dropIndex, 1);

      if (drop.day.fr === st.target.fr) {
        st.score += 1;
        st.hits += 1;
        st.streak += 1;
        st.bestStreak = Math.max(st.bestStreak, st.streak);
        addParticles(st, drop.x, PADDLE_Y, COLOR.good);
        if (api && typeof api.play === "function") api.play(drop.day);
        announce(`¡Bien! ${drop.day.fr} es ${drop.day.es}.`);
        st.target = pickTarget(drop.day);
        const level = Math.min(MAX_LEVEL, 1 + Math.floor(st.hits / HITS_PER_LEVEL));
        if (level > st.level) {
          st.level = level;
          announce(`¡Nivel ${level}! Ahora caen más deprisa.`);
        }
        paintHud(st);
        return;
      }

      loseLife(st, `Ese era ${drop.day.fr} (${drop.day.es}). Buscabas ${st.target.es}.`);
    }

    function loseLife(st, message) {
      st.lives -= 1;
      st.streak = 0;
      st.shake = reducedMotion ? 0 : 0.35;
      addParticles(st, st.paddleX, PADDLE_Y, COLOR.bad);
      announce(`${message} ${st.lives > 0 ? `Te quedan ${st.lives} vidas.` : "Sin vidas."}`);
      paintHud(st);
      if (st.lives <= 0) finish(st);
    }

    function starsFor(score) {
      if (score >= 16) return 3;
      if (score >= 9) return 2;
      if (score >= 4) return 1;
      return 0;
    }

    function finish(st) {
      st.running = false;
      st.over = true;
      st.paused = false;
      const stars = starsFor(st.score);
      if (api && typeof api.onFinish === "function") {
        api.onFinish({ score: st.score, stars, bestStreak: st.bestStreak });
      }
      const note = stars === 3
        ? "¡Memoria de campeón!"
        : stars === 2
          ? "¡Muy bien!"
          : stars === 1
            ? "Buen comienzo."
            : "Otra vez, ya verás.";
      showOverlay(`¡Fin! ${st.score} punto${st.score === 1 ? "" : "s"}`, `${note} ${"⭐".repeat(stars) || "Sin estrellas esta vez."}`, "Otra vez");
      paintHud(st);
    }

    /* ---------- loop ---------- */

    function update(st, dt) {
      let direction = 0;
      if (keys.has("left")) direction -= 1;
      if (keys.has("right")) direction += 1;
      st.paddleX += direction * PADDLE_SPEED * dt;
      const half = PADDLE_W / 2;
      st.paddleX = Math.max(half + 6, Math.min(WIDTH - half - 6, st.paddleX));

      st.spawnIn -= dt * 1000;
      if (st.spawnIn <= 0) {
        spawnDrop(st);
        st.spawnIn = spawnGap(st) * (0.75 + Math.random() * 0.5);
      }

      const started = st.drops.slice();
      for (const drop of started) {
        drop.y += drop.vy * dt;
        const reach = (drop.w + PADDLE_W) / 2 - 8;
        if (drop.y + 26 >= PADDLE_Y && drop.y <= PADDLE_Y + PADDLE_H + 10 &&
            Math.abs(drop.x - st.paddleX) < reach) {
          catchDrop(st, drop);
          if (!st.running) return;
          continue;
        }
        if (drop.y > HEIGHT + 40) {
          st.drops.splice(st.drops.indexOf(drop), 1);
          if (drop.day.fr === st.target.fr) {
            loseLife(st, `Se escapó ${drop.day.fr}. Era ${st.target.es}.`);
            if (!st.running) return;
          }
        }
      }

      if (st.shake > 0) st.shake = Math.max(0, st.shake - dt);

      for (const particle of st.particles) {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 420 * dt;
        particle.life -= dt;
      }
      st.particles = st.particles.filter((particle) => particle.life > 0);
    }

    function drawStage(st) {
      const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      gradient.addColorStop(0, COLOR.skyTop);
      gradient.addColorStop(1, COLOR.skyBottom);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      ctx.strokeStyle = COLOR.lane;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 12]);
      for (let lane = 1; lane < 4; lane += 1) {
        const x = (WIDTH / 4) * lane;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, HEIGHT);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      ctx.fillStyle = COLOR.gold;
      ctx.fillRect(0, HEIGHT - 10, WIDTH, 10);

      if (!st) return;
      for (const particle of st.particles) {
        ctx.globalAlpha = Math.max(0, particle.life / 0.6);
        ctx.fillStyle = particle.color;
        roundRect(ctx, particle.x - 4, particle.y - 4, 8, 8, 3);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (const drop of st.drops) drawCard(drop);
      drawPaddle(st);
    }

    function drawCard(drop) {
      const x = drop.x - drop.w / 2;
      const y = drop.y;
      ctx.fillStyle = COLOR.shadow;
      roundRect(ctx, x + 4, y + 4, drop.w, 40, 14);
      ctx.fill();
      ctx.fillStyle = COLOR.card;
      roundRect(ctx, x, y, drop.w, 40, 14);
      ctx.fill();
      ctx.strokeStyle = COLOR.ink;
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, drop.w, 40, 14);
      ctx.stroke();
      ctx.fillStyle = COLOR.ink;
      ctx.font = CARD_FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(drop.day.fr, drop.x, y + 21);
    }

    function drawPaddle(st) {
      const x = st.paddleX - PADDLE_W / 2;
      ctx.save();
      if (st.shake > 0) ctx.translate((Math.random() - 0.5) * 8 * st.shake, 0);
      ctx.fillStyle = COLOR.shadow;
      roundRect(ctx, x + 4, PADDLE_Y + 4, PADDLE_W, PADDLE_H + 8, 12);
      ctx.fill();
      ctx.fillStyle = COLOR.paddle;
      roundRect(ctx, x, PADDLE_Y, PADDLE_W, PADDLE_H + 8, 12);
      ctx.fill();
      ctx.fillStyle = COLOR.paddleTop;
      roundRect(ctx, x + 8, PADDLE_Y + 4, PADDLE_W - 16, 7, 4);
      ctx.fill();
      ctx.strokeStyle = COLOR.ink;
      ctx.lineWidth = 2;
      roundRect(ctx, x, PADDLE_Y, PADDLE_W, PADDLE_H + 8, 12);
      ctx.stroke();
      // Dos ojos y una sonrisa: la barra también es un personaje.
      ctx.fillStyle = COLOR.card;
      ctx.beginPath();
      ctx.arc(x + PADDLE_W / 2 - 12, PADDLE_Y + 16, 3.4, 0, Math.PI * 2);
      ctx.arc(x + PADDLE_W / 2 + 12, PADDLE_Y + 16, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLOR.card;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(x + PADDLE_W / 2, PADDLE_Y + 16, 7, 0.45, Math.PI - 0.45);
      ctx.stroke();
      ctx.restore();
    }

    function tick(now) {
      if (destroyed) return;
      // El tiempo real se reparte en pasos fijos de 1/60 s: así la partida va
      // igual de rápida a 60 fotogramas por segundo que en un navegador que
      // llega tarde (headless, pestaña cargada), y las colisiones siguen siendo
      // precisas aunque un fotograma tarde mucho.
      const elapsed = Math.min(0.5, (now - last) / 1000 || 0);
      last = now;
      if (state && state.running && !state.paused) {
        let remaining = elapsed;
        while (remaining > 0) {
          const slice = Math.min(1 / 60, remaining);
          update(state, slice);
          remaining -= slice;
          if (!state.running) break;
        }
      }
      drawStage(state);
      frame = window.requestAnimationFrame(tick);
    }

    /* ---------- controls ---------- */

    function startGame() {
      state = freshState();
      hideOverlay();
      paintHud(state);
      announce("¡Ya! Atrapa el día que pide el objetivo.");
      if (canvas && typeof canvas.focus === "function") canvas.focus({ preventScroll: true });
    }

    function togglePause() {
      if (!state || !state.running) return;
      state.paused = !state.paused;
      if (state.paused) {
        showOverlay("Pausa", "El juego está parado.", "Seguir");
        announce("Juego en pausa.");
      } else {
        hideOverlay();
        announce("¡Sigue!");
      }
      paintHud(state);
    }

    function move(direction) {
      if (!state) return;
      if (direction === -1) keys.add("left");
      if (direction === 1) keys.add("right");
    }

    function stopMove(direction) {
      if (direction === -1) keys.delete("left");
      if (direction === 1) keys.delete("right");
    }

    function onKeyDown(event) {
      const code = event.key;
      // Con el arcade en pantalla las flechas no deben desplazar la página,
      // ni antes de jugar ni durante la partida.
      if (state) event.preventDefault();
      if (code === "ArrowLeft" || code === "a" || code === "A") {
        keys.add("left");
      } else if (code === "ArrowRight" || code === "d" || code === "D") {
        keys.add("right");
      } else if (code === " " || code === "Spacebar") {
        if (state && state.running) togglePause();
      }
    }

    function onKeyUp(event) {
      const code = event.key;
      if (code === "ArrowLeft" || code === "a" || code === "A") keys.delete("left");
      if (code === "ArrowRight" || code === "d" || code === "D") keys.delete("right");
    }

    function onVisibility() {
      if (document.hidden && state && state.running && !state.paused) togglePause();
    }

    function onPointer(event) {
      if (!state || !state.running || state.paused || !stage) return;
      const box = stage.getBoundingClientRect();
      if (!box.width) return;
      const x = ((event.clientX - box.left) / box.width) * WIDTH;
      const half = PADDLE_W / 2;
      state.paddleX = Math.max(half + 6, Math.min(WIDTH - half - 6, x));
    }

    const padButtons = Array.from(root.querySelectorAll("[data-arcade-move]"));
    const releasePad = (event) => {
      const button = event.currentTarget;
      stopMove(Number(button.dataset.arcadeMove));
    };

    if (startButton) {
      startButton.addEventListener("click", () => {
        if (state && state.paused) {
          togglePause();
          return;
        }
        startGame();
      });
    }
    if (pauseButton) {
      pauseButton.addEventListener("click", () => {
        if (!state || state.over) {
          startGame();
          return;
        }
        togglePause();
      });
    }
    padButtons.forEach((button) => {
      const direction = Number(button.dataset.arcadeMove);
      let usedPointer = false;
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        usedPointer = true;
        move(direction);
      });
      button.addEventListener("pointerup", releasePad);
      button.addEventListener("pointercancel", releasePad);
      button.addEventListener("pointerleave", releasePad);
      button.addEventListener("blur", () => stopMove(direction));
      // Un clic sin puntero (teclado, lector de pantalla) empuja la barra un poco.
      button.addEventListener("click", () => {
        if (usedPointer) {
          usedPointer = false;
          return;
        }
        move(direction);
        window.setTimeout(() => stopMove(direction), 220);
      });
    });

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    document.addEventListener("visibilitychange", onVisibility);
    if (stage) {
      stage.addEventListener("pointerdown", onPointer);
      stage.addEventListener("pointermove", (event) => {
        if (event.buttons > 0 || event.pointerType === "touch") onPointer(event);
      });
    }

    sizeCanvas();
    state = freshState();
    state.running = false;
    paintHud(state);
    showOverlay("Atrapa el día", "Lee el día en español, atrapa su palabra en francés y no dejes que se escape.", "Jugar");
    announce("Pulsa Jugar para empezar.");
    frame = window.requestAnimationFrame(tick);

    const handle = {
      state() {
        if (!state) return null;
        return {
          running: state.running,
          paused: state.paused,
          over: state.over,
          score: state.score,
          lives: state.lives,
          level: state.level,
          paddleX: Math.round(state.paddleX),
          target: { fr: state.target.fr, es: state.target.es },
          drops: state.drops.map((drop) => ({ fr: drop.day.fr, x: Math.round(drop.x), y: Math.round(drop.y) }))
        };
      },
      destroy() {
        destroyed = true;
        window.cancelAnimationFrame(frame);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        document.removeEventListener("visibilitychange", onVisibility);
      }
    };

    root.__arcade = handle;
    return handle;
  }

  window.DiasArcade = { mount };
})();
