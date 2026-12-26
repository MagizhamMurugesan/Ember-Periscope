(() => {
  "use strict";

  const WIDTH = 1200;
  const HEIGHT = 675;
  const PLAYER_MIN_X = 58;
  const PLAYER_MAX_X = 1142;
  const PLAYER_GROUND_Y = 548;
  const PLAYER_SPEED = 245;
  const MOVEMENT_KEYS = new Set(["ArrowLeft", "KeyA", "ArrowRight", "KeyD"]);
  const canvas = document.getElementById("game-canvas");
  const context = canvas.getContext("2d");
  const menuScreen = document.getElementById("main-menu");
  const gameScreen = document.getElementById("game-screen");
  const playButton = document.getElementById("play-button");
  const controlsButton = document.getElementById("controls-button");
  const controlsDialog = document.getElementById("controls-dialog");
  const closeControlsButton = document.getElementById("close-controls");
  const doneControlsButton = document.getElementById("done-controls");
  const backButton = document.getElementById("back-button");
  const levelTitle = document.getElementById("level-title");
  const levelDescription = document.getElementById("level-description");
  const levelDepth = document.getElementById("level-depth");
  const selectedLevelLabel = document.getElementById("selected-level-label");
  const levelButtons = [...document.querySelectorAll(".level-card")];
  const button = document.getElementById("bellows-button");
  const heatValue = document.getElementById("heat-value");
  const heatFill = document.getElementById("heat-fill");
  const heatTrack = document.querySelector(".heat-track");
  const heatCaption = document.getElementById("heat-caption");

  let pixelRatio = 1;
  let heat = 68;
  let bellowsPulse = 0;
  let lastTime = 0;
  let particles = [];
  let embers = [];
  let selectedLevel = "bellows";
  let heldKeys = new Set();
  const player = {
    x: 700,
    facing: 1,
    walkPhase: 0,
    isMoving: false
  };

  const levels = {
    bellows: {
      label: "01 / THE BELLOWS ROOM",
      title: "The Bellows Room",
      depth: "DEPTH 03",
      description: "Keep the heart of the forge alive."
    },
    anvil: {
      label: "02 / THE ANVIL CHAMBER",
      title: "The Anvil Chamber",
      depth: "DEPTH 05",
      description: "Strike true. Let the old iron sing."
    },
    cinder: {
      label: "03 / THE CINDER VAULT",
      title: "The Cinder Vault",
      depth: "DEPTH 09",
      description: "Follow the emberlight into the deep."
    }
  };

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(bounds.width * pixelRatio);
    canvas.height = Math.round(bounds.height * pixelRatio);
    context.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
    draw(performance.now());
  }

  function roundedRect(x, y, width, height, radius) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
  }

  function drawWall(time) {
    const wall = context.createLinearGradient(0, 0, 0, 500);
    wall.addColorStop(0, "#252624");
    wall.addColorStop(.6, "#292522");
    wall.addColorStop(1, "#373027");
    context.fillStyle = wall;
    context.fillRect(0, 0, WIDTH, 505);

    const warmHaze = context.createRadialGradient(910, 355, 10, 910, 355, 420);
    warmHaze.addColorStop(0, "rgba(224, 97, 39, .25)");
    warmHaze.addColorStop(.45, "rgba(166, 73, 35, .10)");
    warmHaze.addColorStop(1, "rgba(166, 73, 35, 0)");
    context.fillStyle = warmHaze;
    context.fillRect(0, 0, WIDTH, 520);

    context.strokeStyle = "rgba(9, 10, 10, .45)";
    context.lineWidth = 2;
    for (let row = 0; row < 5; row++) {
      const y = 93 + row * 73;
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(WIDTH, y);
      context.stroke();
      const offset = row % 2 ? 68 : 0;
      for (let x = offset; x < WIDTH; x += 138) {
        context.beginPath();
        context.moveTo(x, y - 73);
        context.lineTo(x, y);
        context.stroke();
      }
    }

    context.fillStyle = "rgba(150, 143, 126, .12)";
    for (let x = 26; x < WIDTH; x += 138) {
      for (let y = 56; y < 430; y += 73) {
        context.beginPath();
        context.arc(x, y, 2, 0, Math.PI * 2);
        context.fill();
      }
    }

    const beam = context.createLinearGradient(0, 62, 0, 83);
    beam.addColorStop(0, "#373630");
    beam.addColorStop(.5, "#4a443b");
    beam.addColorStop(1, "#252522");
    context.fillStyle = beam;
    context.fillRect(0, 57, WIDTH, 27);
    context.fillStyle = "rgba(207, 177, 130, .2)";
    context.fillRect(0, 83, WIDTH, 2);

    const smoke = .025 + Math.sin(time * .00035) * .012;
    context.fillStyle = `rgba(15, 17, 17, ${smoke})`;
    context.fillRect(0, 84, WIDTH, 420);
  }

  function drawFurnace(time) {
    const glow = .84 + Math.sin(time * .003) * .08 + bellowsPulse * .22;
    const halo = context.createRadialGradient(920, 363, 18, 920, 363, 320);
    halo.addColorStop(0, `rgba(255, 116, 46, ${.25 * glow})`);
    halo.addColorStop(.42, `rgba(218, 74, 28, ${.1 * glow})`);
    halo.addColorStop(1, "rgba(180, 59, 24, 0)");
    context.fillStyle = halo;
    context.fillRect(570, 95, 630, 440);

    context.fillStyle = "#141615";
    roundedRect(770, 205, 310, 281, 7);
    context.fill();
    context.fillStyle = "#554a3b";
    roundedRect(790, 218, 270, 247, 3);
    context.fill();
    context.fillStyle = "#211f1a";
    roundedRect(812, 237, 226, 217, 2);
    context.fill();
    context.fillStyle = "#111311";
    roundedRect(831, 251, 188, 195, 4);
    context.fill();

    const fire = context.createRadialGradient(923, 420, 10, 923, 407, 125);
    fire.addColorStop(0, `rgba(255, 229, 153, ${.92 * glow})`);
    fire.addColorStop(.22, `rgba(255, 150, 63, ${.9 * glow})`);
    fire.addColorStop(.58, `rgba(210, 63, 24, ${.78 * glow})`);
    fire.addColorStop(1, "rgba(104, 35, 22, .08)");
    context.fillStyle = fire;
    context.fillRect(835, 275, 180, 172);

    context.save();
    context.globalCompositeOperation = "screen";
    context.fillStyle = `rgba(255, 167, 83, ${.25 * glow})`;
    for (let i = 0; i < 5; i++) {
      const x = 857 + i * 36 + Math.sin(time * .0017 + i * 2) * 9;
      const height = 50 + ((Math.sin(time * .002 + i * 1.8) + 1) * 31);
      context.beginPath();
      context.moveTo(x - 15, 440);
      context.quadraticCurveTo(x - 21, 440 - height * .58, x + Math.sin(time * .002 + i) * 9, 440 - height);
      context.quadraticCurveTo(x + 24, 440 - height * .62, x + 17, 440);
      context.closePath();
      context.fill();
    }
    context.restore();

    context.fillStyle = "#756650";
    context.fillRect(790, 465, 270, 15);
    context.fillStyle = "#9c8767";
    context.fillRect(790, 465, 270, 3);
    context.fillStyle = "#262724";
    context.fillRect(767, 481, 318, 12);
    for (const x of [800, 1049]) {
      context.fillStyle = "#b5a080";
      context.beginPath();
      context.arc(x, 227, 3, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawBellows(time) {
    const squeeze = bellowsPulse > 0 ? Math.sin((1 - bellowsPulse) * Math.PI) * 16 : 0;
    context.save();
    context.translate(331, 0);

    context.fillStyle = "rgba(0,0,0,.3)";
    context.beginPath();
    context.ellipse(0, 500, 140, 18, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#292723";
    context.fillRect(-8, 448, 16, 51);
    context.fillStyle = "#454037";
    context.fillRect(-47, 489, 94, 10);
    context.fillStyle = "#77664d";
    context.fillRect(-39, 497, 10, 30);
    context.fillRect(29, 497, 10, 30);
    context.fillRect(-49, 524, 98, 6);

    context.save();
    context.translate(0, 414);
    context.rotate(-.08 - squeeze * .003);
    context.fillStyle = "#b68b5c";
    context.beginPath();
    context.moveTo(-92, -18 - squeeze);
    context.lineTo(-57, -42 - squeeze * .65);
    context.lineTo(72, -35 - squeeze * .65);
    context.lineTo(96, -8);
    context.lineTo(75, 35);
    context.lineTo(-71, 32);
    context.closePath();
    context.fill();

    context.fillStyle = "#4c382c";
    context.beginPath();
    context.moveTo(-69, -11 - squeeze);
    context.lineTo(-47, -25 - squeeze * .6);
    context.lineTo(62, -21 - squeeze * .6);
    context.lineTo(76, -6);
    context.lineTo(62, 21);
    context.lineTo(-63, 20);
    context.closePath();
    context.fill();

    context.strokeStyle = "rgba(219, 172, 117, .55)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(-82, -16);
    context.lineTo(-71, 25);
    context.moveTo(82, -5);
    context.lineTo(68, 24);
    context.stroke();
    context.fillStyle = "#262725";
    context.fillRect(-105, -25 - squeeze, 214, 8);
    context.fillStyle = "#a69272";
    context.fillRect(-109, -28 - squeeze, 218, 5);
    context.restore();

    context.fillStyle = "#38352d";
    context.fillRect(-8, 408, 16, 35);
    context.strokeStyle = "#a9906c";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, 408);
    context.lineTo(0, 387);
    context.lineTo(51, 374);
    context.stroke();
    context.fillStyle = "#c59b63";
    context.beginPath();
    context.arc(52, 374, 5, 0, Math.PI * 2);
    context.fill();
    context.restore();

    if (bellowsPulse > 0) {
      context.save();
      context.globalAlpha = bellowsPulse * .28;
      context.strokeStyle = "#ffd18b";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(410, 410);
      context.quadraticCurveTo(540, 397, 671, 418);
      context.stroke();
      context.restore();
    }
  }

  function drawAnvil() {
    context.fillStyle = "rgba(0,0,0,.35)";
    context.beginPath();
    context.ellipse(608, 551, 165, 18, 0, 0, Math.PI * 2);
    context.fill();

    const anvil = context.createLinearGradient(0, 433, 0, 531);
    anvil.addColorStop(0, "#777873");
    anvil.addColorStop(.18, "#3c403f");
    anvil.addColorStop(1, "#222625");
    context.fillStyle = anvil;
    context.beginPath();
    context.moveTo(533, 480);
    context.lineTo(569, 493);
    context.lineTo(642, 493);
    context.lineTo(675, 479);
    context.lineTo(657, 523);
    context.lineTo(647, 531);
    context.lineTo(555, 531);
    context.lineTo(544, 522);
    context.closePath();
    context.fill();

    const top = context.createLinearGradient(0, 435, 0, 488);
    top.addColorStop(0, "#a2a19a");
    top.addColorStop(.28, "#696d6a");
    top.addColorStop(1, "#3d4241");
    context.fillStyle = top;
    context.beginPath();
    context.moveTo(474, 472);
    context.lineTo(525, 457);
    context.lineTo(565, 443);
    context.lineTo(684, 443);
    context.lineTo(713, 456);
    context.lineTo(730, 468);
    context.lineTo(686, 482);
    context.lineTo(550, 484);
    context.lineTo(502, 480);
    context.closePath();
    context.fill();
    context.fillStyle = "#c0b9a9";
    context.beginPath();
    context.moveTo(565, 443);
    context.lineTo(684, 443);
    context.lineTo(713, 456);
    context.lineTo(583, 454);
    context.closePath();
    context.fill();
    context.fillStyle = "#292d2c";
    context.fillRect(577, 530, 55, 10);
    context.fillStyle = "#514a3e";
    context.fillRect(552, 539, 105, 8);
  }

  function drawLimb(startX, startY, endX, endY, color, outlineWidth, width) {
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(startX, startY);
    context.lineTo(endX, endY);
    context.strokeStyle = "#202321";
    context.lineWidth = outlineWidth;
    context.stroke();
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  }

  function drawPlayer(time, isMoving) {
    const bob = isMoving
      ? Math.abs(Math.sin(player.walkPhase * 2)) * 2.2
      : Math.sin(time * .0024) * 1.4;
    const legSwing = isMoving ? Math.sin(player.walkPhase) * 9 : Math.sin(time * .0018) * .5;
    const armSwing = isMoving ? Math.sin(player.walkPhase + Math.PI) * 8 : Math.sin(time * .0015) * 1.2;

    context.save();
    context.translate(player.x, PLAYER_GROUND_Y - bob);
    context.scale(player.facing, 1);

    context.fillStyle = "rgba(0, 0, 0, .38)";
    context.beginPath();
    context.ellipse(0, 2, 24, 5, 0, 0, Math.PI * 2);
    context.fill();

    for (const phase of [Math.PI, 0]) {
      const step = Math.sin(player.walkPhase + phase) * (isMoving ? 9 : .5);
      const footX = -7 + step;
      drawLimb(-7, -43, footX, -16, "#4a4036", 13, 8);
      context.fillStyle = "#201f1d";
      roundedRect(footX - 8, -15, 20, 10, 3);
      context.fill();
      context.fillStyle = "#9c6c47";
      context.fillRect(footX + 5, -8, 6, 1.5);
    }

    drawLimb(-12, -82, -19 + armSwing, -58, "#66503d", 13, 8);
    context.fillStyle = "#c17a4f";
    context.beginPath();
    context.arc(-19 + armSwing, -56, 5, 0, Math.PI * 2);
    context.fill();

    const coat = context.createLinearGradient(-15, -90, 15, -43);
    coat.addColorStop(0, "#625a4d");
    coat.addColorStop(.55, "#393b36");
    coat.addColorStop(1, "#292d2a");
    context.fillStyle = coat;
    roundedRect(-16, -91, 32, 49, 7);
    context.fill();

    context.fillStyle = "#8b6040";
    context.beginPath();
    context.moveTo(-12, -77);
    context.lineTo(12, -77);
    context.lineTo(11, -47);
    context.lineTo(-11, -47);
    context.closePath();
    context.fill();
    context.fillStyle = "#5b4735";
    roundedRect(-11, -73, 22, 24, 3);
    context.fill();
    context.fillStyle = "#d69a58";
    context.fillRect(-10, -76, 20, 3);
    context.fillStyle = "#ddaa68";
    context.fillRect(-2, -74, 4, 3);
    context.strokeStyle = "rgba(227, 185, 123, .48)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-7, -69);
    context.lineTo(-7, -54);
    context.moveTo(7, -69);
    context.lineTo(7, -54);
    context.stroke();

    context.fillStyle = "#262a28";
    roundedRect(-19, -71, 7, 17, 2);
    context.fill();
    context.fillStyle = "#bd8754";
    context.fillRect(-17, -69, 3, 10);

    drawLimb(12, -82, 19 + armSwing, -60, "#786044", 13, 8);
    context.fillStyle = "#d18b58";
    context.beginPath();
    context.arc(19 + armSwing, -57, 5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#e3a565";
    context.beginPath();
    context.arc(19 + armSwing, -58, 2, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#c98f67";
    context.beginPath();
    context.ellipse(2, -103, 10, 13, -.04, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#342d27";
    roundedRect(-11, -116, 25, 10, 4);
    context.fill();
    context.fillStyle = "#746044";
    roundedRect(-8, -119, 18, 5, 2);
    context.fill();
    context.fillStyle = "#272724";
    context.beginPath();
    context.ellipse(-5, -102, 5, 10, -.25, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#bd8059";
    context.beginPath();
    context.moveTo(10, -103);
    context.lineTo(15, -100);
    context.lineTo(10, -98);
    context.closePath();
    context.fill();
    context.fillStyle = "#2d2823";
    context.beginPath();
    context.arc(6, -105, 1.3, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#e1a468";
    context.fillRect(-8, -91, 20, 5);
    context.fillStyle = "#9d5639";
    context.beginPath();
    context.moveTo(4, -87);
    context.lineTo(10, -82);
    context.lineTo(3, -79);
    context.closePath();
    context.fill();

    context.restore();
  }

  function updatePlayer(delta) {
    const left = heldKeys.has("ArrowLeft") || heldKeys.has("KeyA");
    const right = heldKeys.has("ArrowRight") || heldKeys.has("KeyD");
    const direction = Number(right) - Number(left);
    const previousX = player.x;
    if (direction !== 0) {
      player.facing = direction;
      player.x = clamp(player.x + direction * PLAYER_SPEED * delta / 1000, PLAYER_MIN_X, PLAYER_MAX_X);
    }
    player.isMoving = player.x !== previousX;
    if (player.isMoving) player.walkPhase += delta * .012;
    return player.isMoving;
  }

  function drawAmbient(time) {
    const floor = context.createLinearGradient(0, 488, 0, HEIGHT);
    floor.addColorStop(0, "#29251f");
    floor.addColorStop(.35, "#201f1c");
    floor.addColorStop(1, "#121616");
    context.fillStyle = floor;
    context.fillRect(0, 488, WIDTH, HEIGHT - 488);

    context.strokeStyle = "rgba(167, 146, 115, .1)";
    context.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const y = 516 + i * i * 2.2;
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(WIDTH, y);
      context.stroke();
    }

    context.fillStyle = "rgba(231, 122, 57, .14)";
    for (let i = 0; i < 15; i++) {
      const x = 40 + ((i * 197 + time * .004) % 1150);
      const y = 274 + ((i * 83 + time * .013) % 224);
      const radius = 1 + (i % 3) * .6;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }

    const vignette = context.createRadialGradient(600, 310, 200, 600, 330, 760);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,.62)");
    context.fillStyle = vignette;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    const lowerFade = context.createLinearGradient(0, 0, 0, HEIGHT);
    lowerFade.addColorStop(.6, "rgba(9, 11, 11, 0)");
    lowerFade.addColorStop(1, "rgba(9, 11, 11, .38)");
    context.fillStyle = lowerFade;
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }

  function addSparks() {
    for (let i = 0; i < 15; i++) {
      particles.push({
        x: 875 + Math.random() * 95,
        y: 430 + Math.random() * 28,
        vx: (Math.random() - .5) * 1.4,
        vy: -1.2 - Math.random() * 2.8,
        life: 0.65 + Math.random() * .8,
        size: .8 + Math.random() * 1.8
      });
    }
  }

  function drawSparks(delta) {
    particles = particles.filter((particle) => particle.life > 0);
    for (const particle of particles) {
      particle.life -= delta / 1000;
      particle.x += particle.vx * delta * .06;
      particle.y += particle.vy * delta * .06;
      particle.vy += .025 * delta * .06;
      context.globalAlpha = clamp(particle.life, 0, 1);
      context.fillStyle = "#ffc17a";
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function createEmbers() {
    embers = Array.from({ length: 72 }, () => ({
      x: Math.random() * WIDTH,
      y: Math.random() * HEIGHT,
      speed: .012 + Math.random() * .035,
      drift: 5 + Math.random() * 18,
      radius: .7 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function drawEmbers(delta, time) {
    context.save();
    for (const ember of embers) {
      ember.y -= ember.speed * delta;
      ember.x += Math.sin(time * .0007 + ember.phase) * ember.drift * delta / 1000;
      if (ember.y < -8) {
        ember.y = HEIGHT + Math.random() * 35;
        ember.x = Math.random() * WIDTH;
      }
      if (ember.x < -5) ember.x = WIDTH + 5;
      if (ember.x > WIDTH + 5) ember.x = -5;

      const shimmer = .28 + (Math.sin(time * .002 + ember.phase) + 1) * .24;
      context.globalAlpha = shimmer;
      context.fillStyle = "#ffae67";
      context.shadowColor = "#e96b38";
      context.shadowBlur = ember.radius * 5;
      context.beginPath();
      context.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function draw(time) {
    if (!context) return;
    const delta = lastTime ? Math.min(time - lastTime, 50) : 16;
    lastTime = time;
    context.clearRect(0, 0, WIDTH, HEIGHT);
    drawWall(time);
    drawFurnace(time);
    drawAmbient(time);
    drawBellows(time);
    drawAnvil();
    if (!gameScreen.hidden) drawPlayer(time, updatePlayer(delta));
    drawSparks(delta);
    drawEmbers(delta, time);
    bellowsPulse = Math.max(0, bellowsPulse - delta / 750);
    window.requestAnimationFrame(draw);
  }

  function selectLevel(levelId) {
    const level = levels[levelId];
    if (!level) return;
    selectedLevel = levelId;
    selectedLevelLabel.textContent = level.label;
    for (const levelButton of levelButtons) {
      const isSelected = levelButton.dataset.level === levelId;
      levelButton.classList.toggle("is-selected", isSelected);
      levelButton.setAttribute("aria-pressed", String(isSelected));
    }
  }

  function startGame() {
    const level = levels[selectedLevel];
    heldKeys.clear();
    player.x = 700;
    player.facing = 1;
    player.walkPhase = 0;
    player.isMoving = false;
    levelTitle.textContent = level.title;
    levelDescription.textContent = level.description;
    levelDepth.textContent = level.depth;
    menuScreen.hidden = true;
    gameScreen.hidden = false;
    button.focus();
  }

  function returnToMenu() {
    heldKeys.clear();
    player.isMoving = false;
    gameScreen.hidden = true;
    menuScreen.hidden = false;
    playButton.focus();
  }

  function openControls() {
    controlsDialog.hidden = false;
    closeControlsButton.focus();
  }

  function closeControls() {
    controlsDialog.hidden = true;
    controlsButton.focus();
  }

  function stoke() {
    heat = Math.min(100, heat + 4);
    bellowsPulse = 1;
    addSparks();
    heatValue.textContent = String(heat);
    heatFill.style.width = `${heat}%`;
    heatTrack.setAttribute("aria-valuenow", String(heat));
    heatCaption.textContent = heat >= 92 ? "WHITE-HOT" : heat >= 78 ? "DRAWING HOT" : "BANKED COALS";
    button.classList.add("is-active");
    window.setTimeout(() => button.classList.remove("is-active"), 140);
  }

  for (const levelButton of levelButtons) {
    levelButton.addEventListener("click", () => selectLevel(levelButton.dataset.level));
  }
  playButton.addEventListener("click", startGame);
  controlsButton.addEventListener("click", openControls);
  closeControlsButton.addEventListener("click", closeControls);
  doneControlsButton.addEventListener("click", closeControls);
  backButton.addEventListener("click", returnToMenu);
  controlsDialog.addEventListener("click", (event) => {
    if (event.target === controlsDialog) closeControls();
  });
  button.addEventListener("click", stoke);
  window.addEventListener("keydown", (event) => {
    if (event.code === "Escape" && !controlsDialog.hidden) {
      closeControls();
      return;
    }
    if (MOVEMENT_KEYS.has(event.code) && !gameScreen.hidden && controlsDialog.hidden) {
      event.preventDefault();
      heldKeys.add(event.code);
      return;
    }
    if (event.code === "Space" && !gameScreen.hidden && controlsDialog.hidden &&
        !(event.target instanceof HTMLButtonElement) && !event.repeat) {
      event.preventDefault();
      stoke();
    }
  });
  window.addEventListener("keyup", (event) => heldKeys.delete(event.code));
  window.addEventListener("blur", () => heldKeys.clear());
  window.addEventListener("resize", resizeCanvas);
  createEmbers();
  resizeCanvas();
})();
