class MemoryGalaxy {
  constructor(canvas, photos, age) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.photos = photos;
    this.age = age;

    this.rotY = 0;
    this.rotX = 0.28;
    this.zoom = 1;
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this.running = false;
    this.currentShape = "galaxy";
    this.projectedCards = [];

    this.captions = {
      galaxy: "",
      flower: "Gửi tặng Oanh bông hoa 🌸",
      bunny: "Ok người bạn thân thương 🐰",
      age: `Chúc Oanh tuổi ${this.age} đẹp rực rỡ ✨`
    };

    this.resize();
    window.addEventListener("resize", () => this.resize());

    this.loadPhotoCards();
    this.initParticles(2400);
    this.bindEvents();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    if (this.particles) this.setShape(this.currentShape);
  }

  loadPhotoCards() {
    const pastelColors = ["#ffcad4", "#ffd6a5", "#fdffb6", "#caffbf", "#bdb2ff", "#ffc6ff"];
    this.cards = this.photos.map((item, i) => {
      const fallback = document.createElement("canvas");
      fallback.width = 180;
      fallback.height = 210;
      const fctx = fallback.getContext("2d");
      fctx.fillStyle = "#ffffff";
      fctx.fillRect(0, 0, 180, 210);
      fctx.fillStyle = pastelColors[i % pastelColors.length];
      fctx.fillRect(14, 14, 152, 152);
      fctx.font = "46px sans-serif";
      fctx.textAlign = "center";
      fctx.fillText(["🐰", "💖", "🎂", "🌷", "✨", "🧸"][i % 6], 90, 102);
      fctx.fillStyle = "#5c4351";
      fctx.font = "bold 13px sans-serif";
      fctx.fillText(item.date, 90, 190);

      const img = new Image();
      img.src = item.src;

      return {
        ...item,
        img,
        fallback,
        angle: (i / this.photos.length) * Math.PI * 2,
        radius: 230 + (i % 2) * 55,
        yOffset: ((i % 4) - 1.5) * 32
      };
    });
  }

  initParticles(count) {
    this.particles = Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 800,
      y: (Math.random() - 0.5) * 800,
      tx: 0,
      ty: 0,
      size: Math.random() * 2 + 1,
      color: i % 5 === 0 ? "#ff85a1" : i % 3 === 0 ? "#ffd6e7" : "#ffffff"
    }));
    this.setShape("galaxy");
  }

  setShape(shape) {
    this.currentShape = shape;
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2 + 25;
    document.getElementById("galaxyMorphCaption").textContent = this.captions[shape] || "";

    document.querySelectorAll(".morph-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.shape === shape);
    });

    if (shape === "galaxy") {
      this.particles.forEach((p, i) => {
        const angle = i * 0.14;
        const r = (i / this.particles.length) * Math.min(cx, cy) * 0.85;
        p.tx = cx + Math.cos(angle) * r;
        p.ty = cy + Math.sin(angle) * r * 0.55;
        p.color = i % 5 === 0 ? "#ff85a1" : i % 3 === 0 ? "#ffd6e7" : "#ffffff";
      });
      return;
    }

    if (shape === "flower") {
      const maxR = Math.min(cx, cy) * 0.52;
      this.particles.forEach((p, i) => {
        const theta = (i / this.particles.length) * Math.PI * 20;
        const r = maxR * Math.cos(5 * theta) * (0.4 + 0.6 * Math.random());
        p.tx = cx + Math.cos(theta) * r;
        p.ty = cy + Math.sin(theta) * r;
        p.color = Math.abs(r) < maxR * 0.25 ? "#ffbe0b" : "#ff85a1";
      });
      return;
    }

    const off = document.createElement("canvas");
    off.width = 360;
    off.height = 360;
    const octx = off.getContext("2d");
    octx.fillStyle = "#fff";
    octx.textAlign = "center";
    octx.textBaseline = "middle";

    if (shape === "bunny") {
      octx.beginPath();
      octx.ellipse(140, 95, 24, 68, -0.15, 0, Math.PI * 2);
      octx.ellipse(220, 95, 24, 68, 0.15, 0, Math.PI * 2);
      octx.arc(180, 210, 88, 0, Math.PI * 2);
      octx.fill();
    } else if (shape === "age") {
      octx.font = "900 175px Quicksand, sans-serif";
      octx.fillText(String(this.age), 180, 190);
    }

    const imgData = octx.getImageData(0, 0, 360, 360).data;
    const targets = [];
    for (let y = 0; y < 360; y += 3) {
      for (let x = 0; x < 360; x += 3) {
        if (imgData[(y * 360 + x) * 4 + 3] > 128) {
          targets.push({ x: cx + (x - 180) * 1.4, y: cy + (y - 180) * 1.4 });
        }
      }
    }

    this.particles.forEach((p, i) => {
      const t = targets[i % targets.length] || { x: cx, y: cy };
      p.tx = t.x + (Math.random() - 0.5) * 3;
      p.ty = t.y + (Math.random() - 0.5) * 3;
      p.color = shape === "bunny" && t.y < cy - 55 && t.x > cx + 25 ? "#ff5c8a" : "#ffffff";
    });
  }

  bindEvents() {
    this.canvas.addEventListener("pointerdown", (e) => {
      this.isDragging = true;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener("pointermove", (e) => {
      if (!this.isDragging) return;
      this.rotY += (e.clientX - this.lastMouse.x) * 0.006;
      this.rotX += (e.clientY - this.lastMouse.y) * 0.004;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener("pointerup", () => {
      this.isDragging = false;
    });

    this.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.zoom = Math.min(1.8, Math.max(0.6, this.zoom - e.deltaY * 0.0008));
    }, { passive: false });

    this.canvas.addEventListener("click", (e) => {
      if (this.currentShape !== "galaxy") return;
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      for (let i = this.projectedCards.length - 1; i >= 0; i--) {
        const c = this.projectedCards[i];
        if (mx >= c.x - c.w / 2 && mx <= c.x + c.w / 2 && my >= c.y - c.h / 2 && my <= c.y + c.h / 2) {
          const modal = document.getElementById("polaroidModal");
          const imgEl = document.getElementById("polaroidImg");
          imgEl.src = c.data.img.complete && c.data.img.naturalWidth > 0
            ? c.data.src
            : c.data.fallback.toDataURL();
          document.getElementById("polaroidDate").textContent = c.data.date;
          document.getElementById("polaroidCaption").textContent = c.data.caption;
          modal.classList.remove("hidden");
          break;
        }
      }
    });

    document.getElementById("closePolaroidBtn").addEventListener("click", () => {
      document.getElementById("polaroidModal").classList.add("hidden");
    });

    document.querySelectorAll(".morph-btn").forEach((btn) => {
      btn.addEventListener("click", () => this.setShape(btn.dataset.shape));
    });
  }

  start() {
    if (this.running) return;
    this.running = true;
    const loop = () => {
      if (!document.getElementById("screen-galaxy").classList.contains("active")) {
        this.running = false;
        return;
      }
      this.draw();
      requestAnimationFrame(loop);
    };
    loop();
  }

  draw() {
    const { ctx, canvas } = this;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2 + 25;

    ctx.fillStyle = "rgba(6, 4, 13, 0.32)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    this.particles.forEach((p) => {
      p.x += (p.tx - p.x) * 0.08;
      p.y += (p.ty - p.y) * 0.08;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });

    if (this.currentShape === "galaxy") {
      if (!this.isDragging) this.rotY += 0.004;

      ctx.save();
      ctx.font = `${Math.round(58 * this.zoom)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "#ff4d88";
      ctx.shadowBlur = 28;
      ctx.fillText("💗", cx, cy);
      ctx.restore();

      this.projectedCards = this.cards
        .map((card) => {
          const theta = card.angle + this.rotY;
          const x3d = Math.cos(theta) * card.radius;
          const z3d = Math.sin(theta) * card.radius;
          const y3d = card.yOffset + z3d * Math.sin(this.rotX);

          const scale = (460 / (460 + z3d)) * this.zoom;
          return {
            data: card,
            z: z3d,
            x: cx + x3d * scale,
            y: cy + y3d * scale,
            w: 58 * scale,
            h: 68 * scale
          };
        })
        .sort((a, b) => b.z - a.z);

      this.projectedCards.forEach((c) => {
        const source =
          c.data.img.complete && c.data.img.naturalWidth > 0 ? c.data.img : c.data.fallback;
        ctx.drawImage(source, c.x - c.w / 2, c.y - c.h / 2, c.w, c.h);
      });
    }
  }
}

window.MemoryGalaxy = MemoryGalaxy;