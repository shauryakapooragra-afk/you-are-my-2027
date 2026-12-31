(() => {
  const canvas = document.getElementById("skyCanvas");
  const ctx = canvas.getContext("2d");

  const steps = {
    hero: document.getElementById("step-hero"),
    note: document.getElementById("step-note"),
    wishes: document.getElementById("step-wishes"),
    promises: document.getElementById("step-promises"),
    toast: document.getElementById("step-toast"),
    closing: document.getElementById("step-closing"),
  };

  let currentStep = "hero";

  /* ---------------- Starfield + Canvas Fireworks ---------------- */
  let stars = [];
  let particles = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    stars = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.6 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
      gold: Math.random() > 0.72,
    }));
  }

  function launchFireworkBurst(x, y) {
    const colors = ["#f5d076", "#fff4cc", "#ff8fab", "#c77dff", "#ffd166"];
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.2;
      const speed = 1.8 + Math.random() * 4.2;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.01,
        color: colors[Math.floor(Math.random() * colors.length)],
        r: 1.5 + Math.random() * 1.8,
      });
    }
  }

  function animateSky() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const s of stars) {
      s.phase += s.speed;
      const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.gold
        ? `rgba(245, 208, 118, ${alpha.toFixed(2)})`
        : `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.fill();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(animateSky);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  animateSky();

  /* ---------------- Navigation ---------------- */
  function goToStep(key) {
    if (!steps[key] || currentStep === key) return;
    const prev = steps[currentStep];
    const next = steps[key];

    prev.classList.remove("is-active");
    setTimeout(() => {
      prev.hidden = true;
      next.hidden = false;
      void next.offsetWidth;
      next.classList.add("is-active");
    }, 220);

    currentStep = key;

    if (key === "note" || key === "closing") {
      setTimeout(() => {
        launchFireworkBurst(canvas.width * 0.72, canvas.height * 0.25);
      }, 320);
    }
    if (key === "closing") {
      setTimeout(() => {
        launchFireworkBurst(canvas.width * 0.28, canvas.height * 0.3);
      }, 700);
    }
  }

  document.addEventListener("click", (e) => {
    const nextBtn = e.target.closest("[data-next]");
    if (nextBtn) {
      goToStep(nextBtn.dataset.next);
    }
  });

  /* ---------------- Section 3: 3 Interactive Rockets ---------------- */
  const rockets = Array.from(document.querySelectorAll(".rocket-btn"));
  const wishReveal = document.getElementById("wishReveal");
  const wishProgress = document.getElementById("wishProgress");
  const promisesBtn = document.getElementById("promisesBtn");
  let launchedCount = 0;

  rockets.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("is-launched")) return;
      btn.classList.add("is-launched");
      launchedCount += 1;

      const rect = btn.getBoundingClientRect();
      launchFireworkBurst(rect.left + rect.width / 2, Math.max(90, rect.top - 90));

      wishReveal.textContent = btn.dataset.wish;
      wishProgress.textContent = `${launchedCount} of ${rockets.length} wishes launched ✨`;

      if (launchedCount === rockets.length) {
        promisesBtn.hidden = false;
      }
    });
  });

  /* ---------------- Section 4: Promise Cards ---------------- */
  const promiseList = [
    "Holding your hand, always",
    "Cheering loudest for you",
    "Becoming my best version for you",
  ];
  let promiseIdx = 0;
  const promiseCard = document.getElementById("promiseCard");
  const promiseText = document.getElementById("promiseText");
  const dots = Array.from(document.querySelectorAll("#promiseDots .dot"));

  function nextPromise() {
    promiseIdx = (promiseIdx + 1) % promiseList.length;
    promiseText.textContent = promiseList[promiseIdx];
    dots.forEach((d, idx) => d.classList.toggle("is-active", idx === promiseIdx));
  }

  promiseCard.addEventListener("click", nextPromise);
  promiseCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      nextPromise();
    }
  });

  /* ---------------- Replay ---------------- */
  document.getElementById("replayBtn").addEventListener("click", () => {
    launchedCount = 0;
    rockets.forEach((btn) => btn.classList.remove("is-launched"));
    wishReveal.innerHTML = '<span class="wish-muted">Pick a firework below ✨</span>';
    wishProgress.textContent = "0 of 3 wishes launched";
    promisesBtn.hidden = true;

    promiseIdx = 0;
    promiseText.textContent = promiseList[0];
    dots.forEach((d, idx) => d.classList.toggle("is-active", idx === 0));

    goToStep("hero");
  });
})();
