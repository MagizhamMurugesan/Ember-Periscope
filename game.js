(() => {
  "use strict";

  const WIDTH = 1200;
  const HEIGHT = 675;
  const PLAYER_MIN_X = 58;
  const PLAYER_MAX_X = 1142;
  const PLAYER_GROUND_Y = 548;
  const PLAYER_MIN_Y = 390;
  const PLAYER_MAX_Y = 610;
  const PLAYER_SPEED = 245;
  const PLAYER_ACCELERATION = 1900;
  const PLAYER_DECELERATION = 2400;
  const PLAYER_RADIUS = 13;
  const PLAYER_ARRIVAL_DISTANCE = 3;
  const SENTRY_COLLISION_RADIUS = 30;
  const ACTIONS_PER_GRAVITY_SHIFT = 5;
  const GRAVITY_DRIFT_SPEED = 32;
  const GRAVITY_SHIFT_DURATION = 320;
  const MOVABLE_OBJECT_GRAVITY = 700;
  const MOVABLE_OBJECT_DRAG = 2.4;
  const MOVABLE_OBJECT_MAX_SPEED = 210;
  const DRAFT_TIMINGS = {
    anvil: { warning: 3600, active: 2400, dormant: 6000, ignitionGrace: 750 },
    cinder: { warning: 3000, active: 2600, dormant: 4400, ignitionGrace: 750 }
  };
  const LEVEL_PROGRESS_KEYS = {
    anvil: "ember-periscope-level-2-unlocked",
    cinder: "ember-periscope-level-3-unlocked"
  };
  const NEXT_LEVELS = { bellows: "anvil", anvil: "cinder" };
  const MUSIC_CHORD_ROOTS = [110, 82.41, 98, 73.42];
  const MUSIC_MELODY = [440, 0, 523.25, 659.25, 0, 587.33, 523.25, 0, 392, 0, 440, 587.33, 0, 523.25, 440, 0];
  const GRAVITY_DIRECTIONS = [
    { label: "DOWN", arrow: "↓", x: 0, y: 1 },
    { label: "LEFT", arrow: "←", x: -1, y: 0 },
    { label: "UP", arrow: "↑", x: 0, y: -1 },
    { label: "RIGHT", arrow: "→", x: 1, y: 0 }
  ];
  const MOVEMENT_KEYS = new Set(["ArrowLeft", "KeyA", "ArrowRight", "KeyD", "ArrowUp", "KeyW", "ArrowDown", "KeyS"]);
  const SENTRY_EYE_OFFSET = 52;
  const SENTRY_HALF_ANGLE = 27 * Math.PI / 180;
  const ENVIRONMENT_OBSTACLES = [
    { left: 211, top: 365, right: 451, bottom: 534 },
    { left: 464, top: 436, right: 738, bottom: 532 },
    { left: 759, top: 190, right: 1092, bottom: 493 }
  ];
  const LEVEL_TWO_OBSTACLES = [
    { left: 625, top: 394, right: 675, bottom: 423 },
    { left: 790, top: 535, right: 830, bottom: 584 },
    { left: 842, top: 548, right: 875, bottom: 590 }
  ];
  const LEVEL_TWO_ENVIRONMENT_OBSTACLES = ENVIRONMENT_OBSTACLES.concat(LEVEL_TWO_OBSTACLES);
  const MOVABLE_OBJECTS = [
    { x: 520, y: 570, halfSize: 13, velocityX: 0, velocityY: 0, rotation: -.08, tint: "#9b7856" },
    { x: 900, y: 570, halfSize: 13, velocityX: 0, velocityY: 0, rotation: .12, tint: "#b08a5f" }
  ];
  const MOVABLE_OBJECT_STARTS = MOVABLE_OBJECTS.map(({ x, y, rotation }) => ({ x, y, rotation }));
  const MOVABLE_OBJECT_BOUNDS = { left: 24, right: WIDTH - 24, top: 96, bottom: HEIGHT - 18 };
  const SENTRIES = [
    { x: 350, minX: 160, maxX: 390, speed: 54, direction: 1, y: PLAYER_GROUND_Y, range: 135, detecting: false, phase: 0 },
    { x: 760, minX: 680, maxX: 900, speed: 58, direction: 1, y: PLAYER_GROUND_Y, range: 125, detecting: false, phase: 2 }
  ];
  const LEVEL_TWO_SENTRIES = [
    { x: 350, minX: 160, maxX: 390, speed: 54, direction: 1, y: PLAYER_GROUND_Y, range: 135, detecting: false, phase: 0 },
    { x: 745, minX: 660, maxX: 765, speed: 58, direction: -1, y: PLAYER_GROUND_Y, range: 145, detecting: false, phase: 2 },
    { x: 110, minX: 85, maxX: 135, speed: 51, direction: 1, y: PLAYER_GROUND_Y, range: 150, detecting: false, phase: 1.4 }
  ];
  const LEVEL_THREE_SENTRIES = [
    { x: 350, minX: 150, maxX: 420, speed: 64, direction: 1, y: PLAYER_GROUND_Y, range: 150, detecting: false, phase: 0 },
    { x: 745, minX: 650, maxX: 880, speed: 68, direction: -1, y: PLAYER_GROUND_Y, range: 160, detecting: false, phase: 2 },
    { x: 110, minX: 78, maxX: 175, speed: 59, direction: 1, y: PLAYER_GROUND_Y, range: 160, detecting: false, phase: 1.4 }
  ];
  const HEARTH_SOURCE = { x: 930, y: 340 };
  const CINDER_RECEIVER = { x: 305, y: 250 };
  const PRISMS = [
    { name: "UPPER STALK", x: 760, y: 340, baseY: 512, angle: 70 * Math.PI / 180 },
    { name: "LOWER STALK", x: 570, y: 460, baseY: 512, angle: 108 * Math.PI / 180 },
    { name: "CINDER LINK", x: 475, y: 380, baseY: 428, angle: 55 * Math.PI / 180 },
    { name: "ASH LENS", x: 390, y: 300, baseY: 350, angle: 60 * Math.PI / 180 }
  ];
  const CORRIDOR_ROUTES = [
    {
      safe: true,
      label: "SAFE PASSAGE",
      labelX: 184,
      labelY: 583,
      points: [{ x: 165, y: 530 }, { x: 165, y: 600 }]
    },
    {
      safe: false,
      label: "ASHFALL",
      labelX: 64,
      labelY: 550,
      points: [{ x: 165, y: 435 }, { x: 105, y: 486 }, { x: 71, y: 612 }]
    },
    {
      safe: false,
      label: "UNSTABLE",
      labelX: 408,
      labelY: 585,
      points: [{ x: 165, y: 435 }, { x: 252, y: 486 }, { x: 363, y: 542 }, { x: 525, y: 613 }]
    },
    {
      safe: false,
      label: "FURNACE VENT",
      labelX: 864,
      labelY: 580,
      points: [{ x: 735, y: 505 }, { x: 853, y: 548 }, { x: 1080, y: 612 }]
    }
  ];
  const LEVEL_ONE_SENTRIES = SENTRIES.slice(0, 1);
  const LEVEL_ONE_ROUTES = CORRIDOR_ROUTES.filter((route) => route.safe);
  const LEVEL_TWO_ROUTES = [
    LEVEL_ONE_ROUTES[0],
    {
      safe: true,
      label: "SLAG WALK",
      labelX: 906,
      labelY: 592,
      points: [
        { x: 165, y: 605 },
        { x: 340, y: 605 },
        { x: 500, y: 605 },
        { x: 640, y: 605 },
        { x: 760, y: 605 },
        { x: 880, y: 605 },
        { x: 1095, y: 605 }
      ]
    },
    ...CORRIDOR_ROUTES.slice(1),
    {
      safe: false,
      label: "ANVIL DROP",
      labelX: 615,
      labelY: 503,
      points: [{ x: 570, y: 450 }, { x: 612, y: 495 }, { x: 655, y: 548 }, { x: 718, y: 610 }]
    }
  ];
  const LEVEL_THREE_ROUTES = [
    LEVEL_ONE_ROUTES[0],
    {
      ...LEVEL_TWO_ROUTES[1],
      label: "CINDER CAUSEWAY",
      labelX: 890
    },
    ...CORRIDOR_ROUTES.slice(1)
  ];
  const SENTRY_STARTS = [...SENTRIES, ...LEVEL_TWO_SENTRIES, ...LEVEL_THREE_SENTRIES].map((sentry) => ({
    sentry,
    x: sentry.x,
    direction: sentry.direction,
    phase: sentry.phase
  }));
  const DRAFT_CONFIGS = {
    anvil: [
      { name: "LOWER IRON RUN", x: 330, y: 575, radiusX: 112, radiusY: 25, angle: -.04, direction: 1, phaseOffset: 0 },
      { name: "FURNACE RETURN", x: 985, y: 575, radiusX: 118, radiusY: 27, angle: .06, direction: -1, phaseOffset: 6000 }
    ],
    cinder: [
      { name: "CINDER CROSSWIND", x: 500, y: 575, radiusX: 126, radiusY: 27, angle: -.08, direction: -1, phaseOffset: 0 },
      { name: "EASTERN UPDRAFT", x: 900, y: 570, radiusX: 138, radiusY: 34, angle: .1, direction: 1, phaseOffset: 5600 }
    ]
  };
  const TUTORIAL_EXIT = { x: 165, y: 600, radius: 22 };
  const ADVANCED_EXIT = { x: 1095, y: 605, radius: 22 };
  const TUTORIAL_STEPS = [
    {
      title: "Rotate the prism stalks",
      instruction: "Select 1/2 and press Q/E, or drag a prism directly to turn it."
    },
    {
      title: "Redirect the hearth beam",
      instruction: "Aim both stalks so the light bounces between them and reaches the cinder lens."
    },
    {
      title: "Identify the safe passage",
      instruction: "The lens reveals the route. Gold is clear; red means a sentry is watching."
    },
    {
      title: "Avoid the patrolling sentry",
      instruction: "Move with WASD/arrows or click and steer. Stay outside the red cone."
    },
    {
      title: "Reach the exit safely",
      instruction: "Follow the verified gold passage to its glowing exit when the route is clear."
    }
  ];
  const canvas = document.getElementById("game-canvas");
  const context = canvas.getContext("2d");
  const menuScreen = document.getElementById("main-menu");
  const gameScreen = document.getElementById("game-screen");
  const playButton = document.getElementById("play-button");
  const musicToggle = document.getElementById("music-toggle");
  const controlsButton = document.getElementById("controls-button");
  const controlsDialog = document.getElementById("controls-dialog");
  const closeControlsButton = document.getElementById("close-controls");
  const doneControlsButton = document.getElementById("done-controls");
  const backButton = document.getElementById("back-button");
  const levelTitle = document.getElementById("level-title");
  const levelDescription = document.getElementById("level-description");
  const levelDepth = document.getElementById("level-depth");
  const playerStatus = document.getElementById("player-status");
  const soundToggle = document.getElementById("sound-toggle");
  const selectedLevelLabel = document.getElementById("selected-level-label");
  const levelButtons = [...document.querySelectorAll(".level-card")];
  const button = document.getElementById("bellows-button");
  const heatValue = document.getElementById("heat-value");
  const heatFill = document.getElementById("heat-fill");
  const heatTrack = document.querySelector(".heat-track");
  const heatCaption = document.getElementById("heat-caption");
  const prismButtons = [...document.querySelectorAll(".prism-select")];
  const prismAngleOutputs = PRISMS.map((_, index) => document.getElementById(`prism-angle-${index}`));
  const prismCountLabel = document.getElementById("prism-count");
  const prismHint = document.getElementById("prism-hint");
  const opticStatus = document.getElementById("optic-status");
  const prismPanel = document.querySelector(".prism-panel");
  const sentryStatus = document.getElementById("sentry-status");
  const draftStatus = document.getElementById("draft-status");
  const tutorialPanel = document.getElementById("tutorial-panel");
  const tutorialStepCount = document.getElementById("tutorial-step-count");
  const tutorialTitle = document.getElementById("tutorial-title");
  const tutorialInstruction = document.getElementById("tutorial-instruction");
  const tutorialProgress = tutorialPanel.querySelector(".tutorial-progress");
  const tutorialProgressFill = document.getElementById("tutorial-progress-fill");
  const tutorialNextButton = document.getElementById("tutorial-next");
  const gravityPanel = document.getElementById("gravity-panel");
  const gravityDirectionLabel = document.getElementById("gravity-direction");
  const gravityActionCountLabel = document.getElementById("gravity-action-count");
  const gravityProgress = document.getElementById("gravity-progress");
  const gravityProgressFill = document.getElementById("gravity-progress-fill");
  const failureOverlay = document.getElementById("failure-overlay");
  const failureKicker = document.getElementById("failure-kicker");
  const failureTitle = document.getElementById("failure-title");
  const failureCause = document.getElementById("failure-cause");
  const retryButton = document.getElementById("retry-button");
  const failureMenuButton = document.getElementById("failure-menu-button");
  const winOverlay = document.getElementById("win-overlay");
  const winTitle = document.getElementById("win-title");
  const winMessage = document.getElementById("win-message");
  const nextLevelButton = document.getElementById("next-level-button");
  const winMenuButton = document.getElementById("win-menu-button");
  const winKicker = document.querySelector(".win-kicker");
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;

  let pixelRatio = 1;
  let heat = 68;
  let bellowsPulse = 0;
  let lastTime = 0;
  let particles = [];
  let embers = [];
  let selectedLevel = "bellows";
  let levelTwoUnlocked = loadLevelProgress("anvil");
  let levelThreeUnlocked = loadLevelProgress("cinder");
  let heldKeys = new Set();
  let selectedPrism = 0;
  let activePrismDrag = null;
  let activeMovePointerId = null;
  let mouseTarget = null;
  let beamAligned = false;
  let corridorsRevealed = false;
  let safeRouteCompromised = false;
  let safeRouteKnown = false;
  let playerDetected = false;
  let sentryBlocked = false;
  let lastSentryStatus = "";
  let tutorialStep = 0;
  let tutorialCanAdvance = false;
  let tutorialRotatedPrism = false;
  let tutorialSafeMoveDistance = 0;
  let tutorialLastPlayerPosition = null;
  let safePassageEntered = false;
  let levelCompleted = false;
  let levelFailed = false;
  let draftHazards = [];
  let audioContext = null;
  let audioResumePending = false;
  let audioEnabled = typeof AudioContextConstructor === "function";
  let musicEnabled = typeof AudioContextConstructor === "function";
  let musicGain = null;
  let musicGainActive = false;
  let musicTimer = null;
  let nextMusicTime = 0;
  let musicStep = 0;
  let screenTransitionTimer = null;
  let previousCollisionType = null;
  let lastPlayerCollisionType = null;
  let collisionStatusUntil = 0;
  let prismFeedbackIndex = -1;
  let prismFeedbackUntil = 0;
  let gravityDirectionIndex = 0;
  let actionsSinceGravityShift = 0;
  let gravityAngle = Math.PI / 2;
  let gravityStartAngle = Math.PI / 2;
  let gravityTargetAngle = Math.PI / 2;
  let gravityTransitionElapsed = GRAVITY_SHIFT_DURATION;
  let gravityVectorX = 0;
  let gravityVectorY = 1;
  const player = {
    x: 700,
    y: PLAYER_GROUND_Y,
    velocityX: 0,
    velocityY: 0,
    facing: 1,
    walkPhase: 0,
    isMoving: false
  };

  const levels = {
    bellows: {
      label: "01 / THE BELLOWS ROOM",
      title: "The Bellows Room",
      depth: "LEVEL 01",
      description: "Turn both prisms to reveal the safe passage through the room."
    },
    anvil: {
      label: "02 / THE ANVIL CHAMBER",
      title: "The Anvil Chamber",
      depth: "DEPTH 05",
      description: "Align four nodes, read the branching routes, and time your way past three sentries and the charcoal drafts."
    },
    cinder: {
      label: "03 / THE CINDER VAULT",
      title: "The Cinder Vault",
      depth: "DEPTH 09",
      description: "Outrun faster patrols and time both passages between the charcoal currents."
    }
  };

  function loadLevelProgress(levelId) {
    try {
      return window.localStorage.getItem(LEVEL_PROGRESS_KEYS[levelId]) === "true";
    } catch (error) {
      console.warn("Saved level progress could not be read.", error);
      return false;
    }
  }

  function saveLevelProgress(levelId) {
    try {
      window.localStorage.setItem(LEVEL_PROGRESS_KEYS[levelId], "true");
    } catch (error) {
      console.error(`${levels[levelId].title} was unlocked for this session, but progress could not be saved.`, error);
    }
  }

  function updateLevelAvailability() {
    for (const levelButton of levelButtons) {
      const levelId = levelButton.dataset.level;
      const locked = levelId === "anvil" && !levelTwoUnlocked ||
        levelId === "cinder" && !levelThreeUnlocked;
      if (levelId === "bellows") continue;
      const label = levelButton.querySelector(".level-copy small");
      levelButton.disabled = locked;
      levelButton.setAttribute("aria-disabled", String(locked));
      label.textContent = locked ? label.dataset.lockedLabel : label.dataset.unlockedLabel;
    }
  }

  function updateSoundToggle() {
    const supported = typeof AudioContextConstructor === "function";
    soundToggle.disabled = !supported;
    soundToggle.textContent = supported ? audioEnabled ? "SOUND ON" : "SOUND OFF" : "AUDIO N/A";
    soundToggle.setAttribute("aria-pressed", String(audioEnabled));
    soundToggle.setAttribute("aria-label", !supported
      ? "Sound effects unavailable"
      : audioEnabled ? "Mute sound effects" : "Enable sound effects");
  }

  function updateMusicToggle() {
    const supported = typeof AudioContextConstructor === "function";
    musicToggle.disabled = !supported;
    musicToggle.textContent = supported ? musicEnabled ? "♫ MUSIC ON" : "♫ MUSIC OFF" : "MUSIC N/A";
    musicToggle.setAttribute("aria-pressed", String(musicEnabled));
    musicToggle.setAttribute("aria-label", !supported
      ? "Background music unavailable"
      : musicEnabled ? "Mute background music" : "Enable background music");
  }

  function activateAudio() {
    if ((!audioEnabled && !musicEnabled) || typeof AudioContextConstructor !== "function") return;
    if (!audioContext) audioContext = new AudioContextConstructor();
    if (audioContext.state === "suspended" && !audioResumePending) {
      audioResumePending = true;
      audioContext.resume().then(
        () => {
          audioResumePending = false;
          if (musicEnabled && musicTimer === null) startMusic();
        },
        (error) => {
          audioResumePending = false;
          audioEnabled = false;
          musicEnabled = false;
          console.error("Unable to resume Ember Periscope audio.", error);
          updateSoundToggle();
          updateMusicToggle();
        }
      );
    }
    if (musicEnabled) startMusic();
  }

  function scheduleMusicNote(frequency, start, duration, volume, waveform) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + .16);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(musicGain);
    oscillator.start(start);
    oscillator.stop(start + duration + .02);
  }

  function scheduleMusic() {
    musicTimer = null;
    if (!musicEnabled || !audioContext || audioContext.state !== "running") return;

    const now = audioContext.currentTime;
    if (nextMusicTime < now) nextMusicTime = now + .08;
    while (nextMusicTime < now + .9) {
      const step = musicStep % MUSIC_MELODY.length;
      const chord = MUSIC_CHORD_ROOTS[Math.floor(step / 4) % MUSIC_CHORD_ROOTS.length];
      if (step % 4 === 0) {
        scheduleMusicNote(chord, nextMusicTime, 2.15, .034, "sine");
        scheduleMusicNote(chord * 1.5, nextMusicTime, 2.05, .016, "sine");
        scheduleMusicNote(chord * 2, nextMusicTime, 1.9, .009, "triangle");
      }
      const melody = MUSIC_MELODY[step];
      if (melody) scheduleMusicNote(melody, nextMusicTime, .58, .008, "sine");
      musicStep++;
      nextMusicTime += .6;
    }
    musicTimer = window.setTimeout(scheduleMusic, 220);
  }

  function startMusic() {
    if (!musicEnabled || !audioContext || audioContext.state !== "running") return;
    if (!musicGain) {
      musicGain = audioContext.createGain();
      musicGain.connect(audioContext.destination);
    }
    if (!musicGainActive) {
      musicGain.gain.cancelScheduledValues(audioContext.currentTime);
      musicGain.gain.setTargetAtTime(.72, audioContext.currentTime, .45);
      musicGainActive = true;
    }
    if (musicTimer === null) {
      nextMusicTime = audioContext.currentTime + .08;
      musicTimer = window.setTimeout(scheduleMusic, 0);
    }
  }

  function stopMusic() {
    if (musicTimer !== null) {
      window.clearTimeout(musicTimer);
      musicTimer = null;
    }
    if (musicGain && audioContext && musicGainActive) {
      musicGain.gain.cancelScheduledValues(audioContext.currentTime);
      musicGain.gain.setTargetAtTime(.0001, audioContext.currentTime, .12);
      musicGainActive = false;
    }
  }

  function toggleMusic() {
    if (typeof AudioContextConstructor !== "function") return;
    musicEnabled = !musicEnabled;
    updateMusicToggle();
    if (musicEnabled) activateAudio();
    else stopMusic();
  }

  function playTone(startFrequency, endFrequency, duration, waveform, volume, delay = 0) {
    if (!audioEnabled) return;
    activateAudio();
    if (!audioContext) return;

    const start = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(startFrequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + .015);
  }

  function playFeedback(event) {
    if (!audioEnabled) return;
    if (event === "rotation") {
      playTone(680, 1040, .075, "triangle", .025);
    } else if (event === "gravity") {
      playTone(190, 72, .32, "sawtooth", .035);
      playTone(392, 587, .24, "sine", .025, .04);
    } else if (event === "discovery") {
      [523, 659, 784, 1047].forEach((frequency, index) => {
        playTone(frequency, frequency * 1.015, .16, "sine", .035, index * .085);
      });
    } else if (event === "collision") {
      playTone(138, 58, .13, "triangle", .045);
    } else if (event === "complete") {
      [523, 659, 784, 1047].forEach((frequency, index) => {
        playTone(frequency, frequency * 1.02, .22, "sine", .04, index * .12);
      });
    }
  }

  function toggleSound() {
    if (typeof AudioContextConstructor !== "function") return;
    audioEnabled = !audioEnabled;
    updateSoundToggle();
    if (audioEnabled) activateAudio();
  }

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const unitPhase = (value) => ((value % 1) + 1) % 1;
  const activeSentries = () => selectedLevel === "bellows"
    ? LEVEL_ONE_SENTRIES
    : selectedLevel === "anvil"
      ? LEVEL_TWO_SENTRIES
      : LEVEL_THREE_SENTRIES;
  const activeCorridorRoutes = () => selectedLevel === "bellows"
    ? LEVEL_ONE_ROUTES
    : selectedLevel === "anvil"
      ? LEVEL_TWO_ROUTES
      : LEVEL_THREE_ROUTES;
  const activePrisms = () => selectedLevel === "anvil" ? PRISMS : PRISMS.slice(0, 2);
  const activeEnvironmentObstacles = () => selectedLevel === "anvil"
    ? LEVEL_TWO_ENVIRONMENT_OBSTACLES
    : ENVIRONMENT_OBSTACLES;

  function resetSentries() {
    for (const start of SENTRY_STARTS) {
      start.sentry.x = start.x;
      start.sentry.direction = start.direction;
      start.sentry.phase = start.phase;
      start.sentry.detecting = false;
    }
  }

  function resetDraftHazards() {
    draftHazards = (DRAFT_CONFIGS[selectedLevel] || []).map((config) => ({
      ...config,
      elapsed: 0,
      phase: "warning",
      phaseElapsed: 0
    }));
    if (DRAFT_TIMINGS[selectedLevel]) updateDraftHazards(0);
    else updateDraftHud();
  }

  function updateDraftHazards(delta) {
    const timing = DRAFT_TIMINGS[selectedLevel];
    if (!timing) return;
    const cycleDuration = timing.warning + timing.active + timing.dormant;
    for (const hazard of draftHazards) {
      hazard.elapsed += delta;
      const cycleElapsed = (hazard.elapsed + hazard.phaseOffset) % cycleDuration;
      if (cycleElapsed < timing.warning) {
        hazard.phase = "warning";
        hazard.phaseElapsed = cycleElapsed;
      } else if (cycleElapsed < timing.warning + timing.active) {
        hazard.phase = "active";
        hazard.phaseElapsed = cycleElapsed - timing.warning;
      } else {
        hazard.phase = "dormant";
        hazard.phaseElapsed = cycleElapsed - timing.warning - timing.active;
      }
    }
    updateDraftHud();
  }

  function draftPhaseDuration(phase, timing = DRAFT_TIMINGS[selectedLevel]) {
    if (!timing) return 0;
    return timing[phase];
  }

  function updateDraftHud() {
    const hasDrafts = draftHazards.length > 0;
    draftStatus.hidden = !hasDrafts;
    if (!hasDrafts) return;

    const timing = DRAFT_TIMINGS[selectedLevel];
    const summaries = draftHazards.map((hazard) => {
      const igniting = hazard.phase === "active" && hazard.phaseElapsed < timing.ignitionGrace;
      const phase = igniting
        ? "IGNITING"
        : hazard.phase.toUpperCase();
      const remaining = Math.max(0, (igniting ? timing.ignitionGrace : draftPhaseDuration(hazard.phase, timing)) - hazard.phaseElapsed);
      const seconds = (Math.ceil(remaining / 100) / 10).toFixed(1);
      return `${hazard.name} ${phase} ${seconds}s`;
    });
    const message = summaries.join(" · ");
    if (draftStatus.textContent !== message) draftStatus.textContent = message;
    const hasActiveHazard = draftHazards.some((hazard) => hazard.phase === "active");
    const hasWarning = draftHazards.some((hazard) => hazard.phase === "warning");
    draftStatus.classList.toggle("is-active", hasActiveHazard);
    draftStatus.classList.toggle("is-warning", !hasActiveHazard && hasWarning);
    draftStatus.classList.toggle("is-clear", !hasActiveHazard && !hasWarning);
  }

  function pointInDraftZone(x, y, hazard, margin = 0) {
    const dx = x - hazard.x;
    const dy = y - hazard.y;
    const cosine = Math.cos(hazard.angle);
    const sine = Math.sin(hazard.angle);
    const localX = dx * cosine + dy * sine;
    const localY = -dx * sine + dy * cosine;
    const normalizedX = localX / (hazard.radiusX + margin);
    const normalizedY = localY / (hazard.radiusY + margin);
    return normalizedX * normalizedX + normalizedY * normalizedY <= 1;
  }

  function triggerDraftFailure(hazard) {
    if (levelFailed || levelCompleted) return;
    levelFailed = true;
    playFeedback("collision");
    failureKicker.textContent = `${levelDepth.textContent} · GAME OVER`;
    failureTitle.textContent = "The current caught you.";
    failureCause.textContent = `${hazard.name} caught you in the dying charcoal current.`;
    winOverlay.hidden = true;
    failureOverlay.hidden = false;
    clearPlayerInput();
    player.isMoving = false;
    canvas.style.cursor = "default";
    retryButton.focus();
  }

  function checkDraftContact() {
    const hazard = draftHazards.find((candidate) =>
      candidate.phase === "active" &&
      candidate.phaseElapsed >= DRAFT_TIMINGS[selectedLevel].ignitionGrace &&
      pointInDraftZone(player.x, player.y, candidate, PLAYER_RADIUS)
    );
    if (!hazard) return false;
    triggerDraftFailure(hazard);
    return true;
  }

  function updateGravityHud() {
    const gravity = GRAVITY_DIRECTIONS[gravityDirectionIndex];
    gravityDirectionLabel.textContent = `${gravity.label} ${gravity.arrow}`;
    gravityActionCountLabel.textContent = `${actionsSinceGravityShift} / ${ACTIONS_PER_GRAVITY_SHIFT} ACTIONS`;
    gravityProgress.setAttribute("aria-valuenow", String(actionsSinceGravityShift));
    gravityProgressFill.style.width = `${actionsSinceGravityShift / ACTIONS_PER_GRAVITY_SHIFT * 100}%`;
  }

  function updateGravity(delta) {
    if (gravityTransitionElapsed < GRAVITY_SHIFT_DURATION) {
      gravityTransitionElapsed = Math.min(gravityTransitionElapsed + delta, GRAVITY_SHIFT_DURATION);
      const progress = gravityTransitionElapsed / GRAVITY_SHIFT_DURATION;
      const easedProgress = progress * progress * (3 - 2 * progress);
      gravityAngle = gravityStartAngle + (gravityTargetAngle - gravityStartAngle) * easedProgress;
    } else {
      gravityAngle = gravityTargetAngle;
    }

    if (gravityTransitionElapsed >= GRAVITY_SHIFT_DURATION) {
      const direction = GRAVITY_DIRECTIONS[gravityDirectionIndex];
      gravityVectorX = direction.x;
      gravityVectorY = direction.y;
    } else {
      gravityVectorX = Math.cos(gravityAngle);
      gravityVectorY = Math.sin(gravityAngle);
    }
  }

  function registerPlayerAction() {
    if (gameScreen.hidden || levelCompleted || levelFailed) return;
    actionsSinceGravityShift++;
    if (actionsSinceGravityShift === ACTIONS_PER_GRAVITY_SHIFT) {
      actionsSinceGravityShift = 0;
      gravityDirectionIndex = (gravityDirectionIndex + 1) % GRAVITY_DIRECTIONS.length;
      gravityStartAngle = gravityAngle;
      gravityTargetAngle += Math.PI / 2;
      gravityTransitionElapsed = 0;
      gravityPanel.classList.add("is-shifting");
      playFeedback("gravity");
      window.setTimeout(() => gravityPanel.classList.remove("is-shifting"), 300);
    }
    updateGravityHud();
  }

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
    const glow = .84 + Math.sin(time * .003) * .08 + Math.sin(time * .017) * .018 + bellowsPulse * .22;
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

  function drawLevelTwoObstacles() {
    if (selectedLevel !== "anvil") return;
    for (let index = 0; index < LEVEL_TWO_OBSTACLES.length; index++) {
      const obstacle = LEVEL_TWO_OBSTACLES[index];
      const width = obstacle.right - obstacle.left;
      const height = obstacle.bottom - obstacle.top;
      const metal = context.createLinearGradient(0, obstacle.top, 0, obstacle.bottom);
      metal.addColorStop(0, "#65635d");
      metal.addColorStop(.14, "#393b38");
      metal.addColorStop(1, "#1c211f");

      context.fillStyle = "rgba(0, 0, 0, .38)";
      context.beginPath();
      context.ellipse(
        (obstacle.left + obstacle.right) / 2,
        obstacle.bottom + 5,
        width * .68,
        7,
        0,
        0,
        Math.PI * 2
      );
      context.fill();
      context.fillStyle = metal;
      context.fillRect(obstacle.left, obstacle.top, width, height);
      context.fillStyle = "rgba(196, 159, 107, .52)";
      context.fillRect(obstacle.left, obstacle.top, width, 3);
      context.strokeStyle = "rgba(13, 16, 15, .9)";
      context.lineWidth = 2;
      context.strokeRect(obstacle.left + 1, obstacle.top + 1, width - 2, height - 2);

      const bandY = obstacle.top + height * (index === 0 ? .62 : .46);
      context.fillStyle = "rgba(12, 15, 14, .58)";
      context.fillRect(obstacle.left + 4, bandY, width - 8, 4);
      context.fillStyle = "rgba(188, 126, 78, .44)";
      context.fillRect(obstacle.left + 5, bandY + 1, width - 10, 1);
      for (const boltX of [obstacle.left + 6, obstacle.right - 6]) {
        context.fillStyle = index === 1 ? "#d17a4c" : "#b79768";
        context.beginPath();
        context.arc(boltX, obstacle.top + 8, 1.8, 0, Math.PI * 2);
        context.fill();
      }
    }
  }

  function drawDraftHazards(time) {
    for (const hazard of draftHazards) {
      const active = hazard.phase === "active";
      const warning = hazard.phase === "warning";
      const pulse = .5 + Math.sin(time * .008 + hazard.phaseOffset * .001) * .5;
      context.save();
      context.translate(hazard.x, hazard.y);
      context.rotate(hazard.angle);

      context.beginPath();
      context.ellipse(0, 0, hazard.radiusX, hazard.radiusY, 0, 0, Math.PI * 2);
      context.fillStyle = active
        ? `rgba(132, 34, 24, ${.18 + pulse * .1})`
        : warning
          ? `rgba(193, 111, 54, ${.08 + pulse * .07})`
          : "rgba(36, 32, 27, .12)";
      context.fill();
      context.setLineDash(active ? [5, 4] : warning ? [7, 4] : [3, 7]);
      context.lineWidth = active ? 2 : 1.4;
      context.strokeStyle = active
        ? `rgba(255, 91, 62, ${.65 + pulse * .28})`
        : warning
          ? `rgba(241, 166, 83, ${.55 + pulse * .4})`
          : "rgba(184, 88, 59, .28)";
      context.stroke();
      context.setLineDash([]);

      if (active || warning) {
        context.lineCap = "round";
        for (let lane = -1; lane <= 1; lane++) {
          const drift = Math.sin(time * .0014 + lane * 2.1 + hazard.phaseOffset) * hazard.radiusY * .18;
          context.beginPath();
          context.moveTo(-hazard.radiusX * .82, lane * hazard.radiusY * .34 + drift);
          context.quadraticCurveTo(0, lane * hazard.radiusY * .2 - drift, hazard.radiusX * .82, lane * hazard.radiusY * .34 + drift);
          context.strokeStyle = active ? "rgba(63, 67, 63, .34)" : "rgba(141, 98, 65, .2)";
          context.lineWidth = hazard.radiusY * (active ? .55 : .4);
          context.stroke();
        }

        const wispCount = active ? 9 : 5;
        for (let index = 0; index < wispCount; index++) {
          const progress = unitPhase(time * .00007 * hazard.direction + index / wispCount + hazard.phaseOffset * .0001);
          const x = -hazard.radiusX + progress * hazard.radiusX * 2;
          const y = Math.sin(time * .0012 + index * 2.3) * hazard.radiusY * .3;
          const size = 8 + (Math.sin(time * .002 + index) + 1) * 5;
          context.beginPath();
          context.ellipse(x, y, size * 1.45, size, Math.sin(time * .0008 + index), 0, Math.PI * 2);
          context.fillStyle = active
            ? `rgba(${index % 2 ? "20, 23, 22" : "34, 36, 33"}, ${.27 + pulse * .13})`
            : "rgba(56, 49, 41, .18)";
          context.fill();
        }
      }

      if (active) {
        for (let index = 0; index < 11; index++) {
          const progress = unitPhase(time * .00017 * hazard.direction + index * .173 + hazard.phaseOffset * .0001);
          const x = -hazard.radiusX + progress * hazard.radiusX * 2;
          const y = Math.sin(time * .002 + index * 2.7) * hazard.radiusY * .52;
          const radius = 1.1 + (Math.sin(time * .004 + index) + 1) * .8;
          context.fillStyle = index % 3 === 0 ? "#ffd078" : "#f0783e";
          context.shadowColor = "#ff693c";
          context.shadowBlur = 7 + pulse * 5;
          context.beginPath();
          context.arc(x, y, radius, 0, Math.PI * 2);
          context.fill();
        }
        context.shadowBlur = 0;
      }

      context.restore();

      const timing = DRAFT_TIMINGS[selectedLevel];
      const igniting = active && hazard.phaseElapsed < timing.ignitionGrace;
      const remaining = Math.max(0, (igniting ? timing.ignitionGrace : draftPhaseDuration(hazard.phase, timing)) - hazard.phaseElapsed);
      const countdown = (Math.ceil(remaining / 100) / 10).toFixed(1);
      const phaseLabel = igniting ? "IGNITING" : hazard.phase.toUpperCase();
      const label = `${hazard.name} · ${phaseLabel} ${countdown}s`;
      context.save();
      context.textAlign = "center";
      context.font = 'bold 8px "DM Mono", monospace';
      context.fillStyle = active ? "#ff8a68" : warning ? "#efb26f" : "rgba(185, 143, 105, .58)";
      context.fillText(label, hazard.x, hazard.y - hazard.radiusY - 12);
      context.restore();
    }
  }

  function drawMovableObjects() {
    for (const object of MOVABLE_OBJECTS) {
      const size = object.halfSize;
      context.save();
      context.translate(object.x, object.y);
      context.rotate(object.rotation);
      context.shadowColor = "rgba(228, 119, 62, .28)";
      context.shadowBlur = 12;

      const metal = context.createLinearGradient(-size, -size, size, size);
      metal.addColorStop(0, "#77756e");
      metal.addColorStop(.42, object.tint);
      metal.addColorStop(1, "#292d2b");
      context.fillStyle = metal;
      context.beginPath();
      context.moveTo(-size + 4, -size);
      context.lineTo(size - 5, -size + 1);
      context.lineTo(size, -size + 5);
      context.lineTo(size - 1, size - 5);
      context.lineTo(size - 5, size);
      context.lineTo(-size + 5, size - 1);
      context.lineTo(-size, size - 5);
      context.closePath();
      context.fill();
      context.shadowBlur = 0;
      context.strokeStyle = "rgba(216, 187, 142, .62)";
      context.lineWidth = 1;
      context.stroke();

      context.beginPath();
      context.moveTo(-size * .55, -size * .18);
      context.lineTo(size * .36, -size * .18);
      context.strokeStyle = "rgba(246, 184, 112, .68)";
      context.lineWidth = 1.5;
      context.stroke();
      context.fillStyle = "#d5a36d";
      for (const boltX of [-size + 4, size - 4]) {
        context.beginPath();
        context.arc(boltX, size - 4, 1.5, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }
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
    const depthScale = .78 + ((player.y - PLAYER_MIN_Y) / (PLAYER_MAX_Y - PLAYER_MIN_Y)) * .22;
    context.translate(player.x, player.y - bob);
    context.scale(player.facing * depthScale, depthScale);

    const warmth = context.createRadialGradient(0, -57, 8, 0, -57, 67);
    warmth.addColorStop(0, playerDetected ? "rgba(239, 79, 57, .2)" : "rgba(236, 148, 72, .12)");
    warmth.addColorStop(1, "rgba(236, 148, 72, 0)");
    context.fillStyle = warmth;
    context.beginPath();
    context.ellipse(0, -57, 43, 62, 0, 0, Math.PI * 2);
    context.fill();

    if (playerDetected) {
      context.fillStyle = `rgba(218, 66, 54, ${.1 + (Math.sin(time * .012) + 1) * .035})`;
      context.beginPath();
      context.ellipse(0, -58, 34, 66, 0, 0, Math.PI * 2);
      context.fill();
    }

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

  function drawMoveTarget(time) {
    if (!mouseTarget) return;
    const pulse = 8 + Math.sin(time * .008) * 1.5;
    context.save();
    context.globalAlpha = .78;
    context.strokeStyle = "#f0bd76";
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(mouseTarget.x, mouseTarget.y, pulse, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(mouseTarget.x - 13, mouseTarget.y);
    context.lineTo(mouseTarget.x - 6, mouseTarget.y);
    context.moveTo(mouseTarget.x + 6, mouseTarget.y);
    context.lineTo(mouseTarget.x + 13, mouseTarget.y);
    context.moveTo(mouseTarget.x, mouseTarget.y - 13);
    context.lineTo(mouseTarget.x, mouseTarget.y - 6);
    context.moveTo(mouseTarget.x, mouseTarget.y + 6);
    context.lineTo(mouseTarget.x, mouseTarget.y + 13);
    context.stroke();
    context.restore();
  }

  function isInsideSentryCone(sentry, x, y) {
    const forwardDistance = (x - sentry.x) * sentry.direction;
    if (forwardDistance < 0 || forwardDistance > sentry.range) return false;
    const verticalDistance = y - (sentry.y - SENTRY_EYE_OFFSET);
    const coneHalfHeight = Math.tan(SENTRY_HALF_ANGLE) * forwardDistance + 18;
    return Math.abs(verticalDistance) <= coneHalfHeight;
  }

  function overlapsSentry(x, y) {
    return activeSentries().some((sentry) =>
      Math.hypot(x - sentry.x, y - sentry.y) < SENTRY_COLLISION_RADIUS
    );
  }

  function circleIntersectsRect(x, y, radius, rect) {
    const closestX = clamp(x, rect.left, rect.right);
    const closestY = clamp(y, rect.top, rect.bottom);
    return Math.hypot(x - closestX, y - closestY) < radius;
  }

  function movableObjectRect(object, x = object.x, y = object.y) {
    return {
      left: x - object.halfSize,
      top: y - object.halfSize,
      right: x + object.halfSize,
      bottom: y + object.halfSize
    };
  }

  function collisionAt(x, y) {
    if (x < PLAYER_MIN_X || x > PLAYER_MAX_X || y < PLAYER_MIN_Y || y > PLAYER_MAX_Y) return "wall";
    if (activeEnvironmentObstacles().some((rect) => circleIntersectsRect(x, y, PLAYER_RADIUS, rect))) return "environment";
    if (MOVABLE_OBJECTS.some((object) => circleIntersectsRect(x, y, PLAYER_RADIUS, movableObjectRect(object)))) return "object";
    if (overlapsSentry(x, y)) return "sentry";
    return null;
  }

  function canMoveObject(object, x, y) {
    const halfSize = object.halfSize;
    if (x - halfSize < MOVABLE_OBJECT_BOUNDS.left ||
        x + halfSize > MOVABLE_OBJECT_BOUNDS.right ||
        y - halfSize < MOVABLE_OBJECT_BOUNDS.top ||
        y + halfSize > MOVABLE_OBJECT_BOUNDS.bottom) return false;
    if (activeEnvironmentObstacles().some((rect) =>
      x + halfSize > rect.left && x - halfSize < rect.right &&
      y + halfSize > rect.top && y - halfSize < rect.bottom
    )) return false;
    if (circleIntersectsRect(player.x, player.y, PLAYER_RADIUS, movableObjectRect(object, x, y))) return false;
    if (activeSentries().some((sentry) =>
      Math.abs(x - sentry.x) < halfSize + 16 && Math.abs(y - sentry.y) < halfSize + 14
    )) return false;
    return !MOVABLE_OBJECTS.some((other) =>
      other !== object &&
      Math.abs(x - other.x) < halfSize + other.halfSize &&
      Math.abs(y - other.y) < halfSize + other.halfSize
    );
  }

  function updateMovableObjects(delta) {
    const deltaSeconds = delta / 1000;
    const damping = Math.exp(-MOVABLE_OBJECT_DRAG * deltaSeconds);
    for (const object of MOVABLE_OBJECTS) {
      object.velocityX = (object.velocityX + gravityVectorX * MOVABLE_OBJECT_GRAVITY * deltaSeconds) * damping;
      object.velocityY = (object.velocityY + gravityVectorY * MOVABLE_OBJECT_GRAVITY * deltaSeconds) * damping;
      const speed = Math.hypot(object.velocityX, object.velocityY);
      if (speed > MOVABLE_OBJECT_MAX_SPEED) {
        const ratio = MOVABLE_OBJECT_MAX_SPEED / speed;
        object.velocityX *= ratio;
        object.velocityY *= ratio;
      }

      const proposedX = object.x + object.velocityX * deltaSeconds;
      const nextX = clamp(
        proposedX,
        MOVABLE_OBJECT_BOUNDS.left + object.halfSize,
        MOVABLE_OBJECT_BOUNDS.right - object.halfSize
      );
      if (nextX !== object.x) {
        if (canMoveObject(object, nextX, object.y)) object.x = nextX;
        else object.velocityX = 0;
      }
      if (nextX !== proposedX) object.velocityX = 0;

      const proposedY = object.y + object.velocityY * deltaSeconds;
      const nextY = clamp(
        proposedY,
        MOVABLE_OBJECT_BOUNDS.top + object.halfSize,
        MOVABLE_OBJECT_BOUNDS.bottom - object.halfSize
      );
      if (nextY !== object.y) {
        if (canMoveObject(object, object.x, nextY)) object.y = nextY;
        else object.velocityY = 0;
      }
      if (nextY !== proposedY) object.velocityY = 0;

      object.rotation += (object.velocityX - object.velocityY) * deltaSeconds * .003;
    }
  }

  function updateSentries(delta) {
    for (const sentry of activeSentries()) {
      const nextX = clamp(
        sentry.x + sentry.speed * sentry.direction * delta / 1000,
        sentry.minX,
        sentry.maxX
      );
      if (Math.hypot(nextX - player.x, sentry.y - player.y) < SENTRY_COLLISION_RADIUS) {
        sentry.direction *= -1;
      } else {
        sentry.x = nextX;
        if (nextX >= sentry.maxX) sentry.direction = -1;
        else if (nextX <= sentry.minX) sentry.direction = 1;
      }
      sentry.phase += delta * .006;
    }
  }

  function isRouteWatched(route) {
    for (let segment = 1; segment < route.points.length; segment++) {
      const start = route.points[segment - 1];
      const end = route.points[segment];
      const steps = Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) / 28);
      for (let step = 0; step <= steps; step++) {
        const ratio = step / steps;
        const x = start.x + (end.x - start.x) * ratio;
        const y = start.y + (end.y - start.y) * ratio;
        if (activeSentries().some((sentry) => isInsideSentryCone(sentry, x, y))) return true;
      }
    }
    return false;
  }

  function getRouteDraftState(route) {
    let warningHazard = null;
    for (const hazard of draftHazards) {
      if (hazard.phase !== "active" && hazard.phase !== "warning") continue;
      let intersects = false;
      for (let segment = 1; segment < route.points.length && !intersects; segment++) {
        const start = route.points[segment - 1];
        const end = route.points[segment];
        const steps = Math.max(1, Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) / 18));
        for (let step = 0; step <= steps; step++) {
          const ratio = step / steps;
          const x = start.x + (end.x - start.x) * ratio;
          const y = start.y + (end.y - start.y) * ratio;
          if (pointInDraftZone(x, y, hazard, PLAYER_RADIUS)) {
            intersects = true;
            break;
          }
        }
      }
      if (!intersects) continue;
      if (hazard.phase === "active") return { phase: "active", hazard };
      if (!warningHazard ||
          hazard.phaseElapsed > warningHazard.phaseElapsed) {
        warningHazard = hazard;
      }
    }
    return warningHazard ? { phase: "warning", hazard: warningHazard } : { phase: "clear", hazard: null };
  }

  function isSafeRouteOpen(route) {
    return route.safe && !isRouteWatched(route) && getRouteDraftState(route).phase !== "active";
  }

  function noSafeRouteAvailable() {
    const safeRoutes = activeCorridorRoutes().filter((route) => route.safe);
    return safeRoutes.length > 0 && safeRoutes.every((route) => !isSafeRouteOpen(route));
  }

  function safeRouteBlockMessage() {
    const safeRoutes = activeCorridorRoutes().filter((route) => route.safe);
    if (safeRoutes.every((route) => getRouteDraftState(route).phase === "active")) {
      return "DRAFTS COVER SAFE PATHS · WAIT FOR A LULL";
    }
    if (safeRoutes.every(isRouteWatched)) return "SENTRIES COVER SAFE PATHS";
    return "NO CLEAR ROUTE · WAIT FOR THE PATROL OR DRAFT";
  }

  function updateGameHud() {
    const now = performance.now();
    const exitRoute = selectedLevel === "bellows" ? null : advancedExitRoute();
    const playerInIgnition = draftHazards.some((hazard) =>
      hazard.phase === "active" &&
      hazard.phaseElapsed < DRAFT_TIMINGS[selectedLevel].ignitionGrace &&
      pointInDraftZone(player.x, player.y, hazard, PLAYER_RADIUS)
    );
    const playerInWarning = draftHazards.some((hazard) =>
      hazard.phase === "warning" && pointInDraftZone(player.x, player.y, hazard, PLAYER_RADIUS)
    );
    let condition = "READY";
    let conditionClass = "is-clear";
    if (levelCompleted) {
      condition = "LEVEL COMPLETE";
      conditionClass = "is-complete";
    } else if (levelFailed) {
      condition = "HAZARD CONTACT";
      conditionClass = "is-alert";
    } else if (playerDetected) {
      condition = "DETECTED";
      conditionClass = "is-alert";
    } else if (now < collisionStatusUntil && lastPlayerCollisionType) {
      const collisionLabels = {
        wall: "WALL",
        environment: "OBSTACLE",
        object: "IRON",
        sentry: "SENTRY"
      };
      condition = `BLOCKED · ${collisionLabels[lastPlayerCollisionType]}`;
      conditionClass = "is-alert";
    } else if (playerInIgnition) {
      condition = "DRAFT IGNITING";
      conditionClass = "is-alert";
    } else if (playerInWarning) {
      condition = "DRAFT WARNING";
      conditionClass = "is-alert";
    } else if (player.isMoving) {
      condition = "MOVING";
      conditionClass = "is-moving";
    }

    playerStatus.textContent = `PLAYER · ${condition}`;
    playerStatus.classList.toggle("is-clear", conditionClass === "is-clear");
    playerStatus.classList.toggle("is-moving", conditionClass === "is-moving");
    playerStatus.classList.toggle("is-alert", conditionClass === "is-alert");
    playerStatus.classList.toggle("is-complete", conditionClass === "is-complete");

    let objective;
    if (levelCompleted) {
      objective = "LEVEL COMPLETE · EXIT REACHED";
    } else if (levelFailed) {
      objective = "RUN ENDED · RETRY OR RETURN TO THE MENU";
    } else if (selectedLevel === "bellows") {
      const step = TUTORIAL_STEPS[tutorialStep];
      objective = step ? step.title.toUpperCase() : "REACH THE EXIT SAFELY";
    } else if (playerDetected) {
      objective = "BREAK SENTRY SIGHT, THEN FOLLOW THE GOLD ROUTE";
    } else if (!beamAligned) {
      objective = `ALIGN ALL ${activePrisms().length} PRISM NODES`;
    } else if (exitRoute && !isSafeRouteOpen(exitRoute)) {
      objective = "WAIT FOR THE EAST EXIT ROUTE TO CLEAR";
    } else if (safeRouteCompromised) {
      objective = "WAIT FOR A CLEAR PASSAGE";
    } else if (selectedLevel === "anvil") {
      objective = "FOLLOW THE GOLD SLAG WALK TO THE EAST EXIT";
    } else if (selectedLevel === "cinder") {
      objective = "FOLLOW THE GOLD CINDER CAUSEWAY TO THE EAST EXIT";
    } else {
      objective = "FOLLOW GOLD · AVOID SENTRY SIGHT AND ACTIVE DRAFTS";
    }
    const objectiveText = `OBJECTIVE · ${objective}`;
    if (levelDescription.textContent !== objectiveText) levelDescription.textContent = objectiveText;
  }

  function updateSentryState() {
    playerDetected = false;
    for (const sentry of activeSentries()) {
      sentry.detecting = isInsideSentryCone(sentry, player.x, player.y);
      playerDetected = playerDetected || sentry.detecting;
    }
    safeRouteCompromised = corridorsRevealed && noSafeRouteAvailable();

    const patrolMessage = activeSentries().length === 1
      ? "SENTRY ON PATROL · AVOID RED CONE"
      : "PATROLS ACTIVE · AVOID RED CONES";
    const message = playerDetected
      ? "DETECTED · LEAVE THE RED CONE"
      : sentryBlocked
        ? "SENTRY BLOCKING YOUR WAY"
        : safeRouteCompromised
          ? safeRouteBlockMessage()
          : patrolMessage;
    if (message !== lastSentryStatus) {
      lastSentryStatus = message;
      sentryStatus.textContent = message;
    }
    sentryStatus.classList.toggle("is-danger", playerDetected || sentryBlocked);
    sentryStatus.classList.toggle("is-watching", !playerDetected && !sentryBlocked && safeRouteCompromised);
    sentryStatus.classList.toggle("is-clear", !playerDetected && !sentryBlocked && !safeRouteCompromised);
  }

  function updateTutorialPanel() {
    tutorialPanel.classList.toggle("is-complete", levelCompleted);
    if (levelCompleted) {
      tutorialStepCount.textContent = "05 / 05";
      tutorialTitle.textContent = "Level 1 complete";
      tutorialInstruction.textContent = "You reached the exit through the verified safe passage.";
      tutorialProgressFill.style.width = "100%";
      tutorialProgress.setAttribute("aria-valuenow", "5");
      tutorialNextButton.hidden = true;
      return;
    }

    const step = TUTORIAL_STEPS[tutorialStep];
    if (!step) return;
    tutorialStepCount.textContent = `${String(tutorialStep + 1).padStart(2, "0")} / 05`;
    tutorialTitle.textContent = step.title;
    tutorialInstruction.textContent = step.instruction;
    const completedSteps = tutorialStep + Number(tutorialCanAdvance);
    tutorialProgressFill.style.width = `${completedSteps * 20}%`;
    tutorialProgress.setAttribute("aria-valuenow", String(completedSteps));
    tutorialNextButton.hidden = tutorialStep === TUTORIAL_STEPS.length - 1;
    tutorialNextButton.disabled = !tutorialCanAdvance;
  }

  function isPlayerNearSafePassage(route = activeCorridorRoutes().find((candidate) => candidate.safe)) {
    if (!route) return false;
    for (let index = 1; index < route.points.length; index++) {
      const start = route.points[index - 1];
      const end = route.points[index];
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const lengthSquared = dx * dx + dy * dy;
      const projection = lengthSquared === 0
        ? 0
        : clamp(((player.x - start.x) * dx + (player.y - start.y) * dy) / lengthSquared, 0, 1);
      const closestX = start.x + projection * dx;
      const closestY = start.y + projection * dy;
      if (Math.hypot(player.x - closestX, player.y - closestY) <= 25) return true;
    }
    return false;
  }

  function advancedExitRoute() {
    return activeCorridorRoutes().find((route) => {
      if (!route.safe) return false;
      const end = route.points[route.points.length - 1];
      return end.x === ADVANCED_EXIT.x && end.y === ADVANCED_EXIT.y;
    });
  }

  function updateTutorial() {
    if (levelCompleted || levelFailed) return;
    if (selectedLevel !== "bellows") {
      const route = advancedExitRoute();
      if (safeRouteKnown && route && !playerDetected && isSafeRouteOpen(route) &&
          isPlayerNearSafePassage(route) &&
          Math.hypot(player.x - ADVANCED_EXIT.x, player.y - ADVANCED_EXIT.y) <= ADVANCED_EXIT.radius) {
        completeLevel();
      }
      return;
    }
    if (tutorialPanel.hidden) return;

    const distanceMoved = tutorialLastPlayerPosition
      ? Math.hypot(player.x - tutorialLastPlayerPosition.x, player.y - tutorialLastPlayerPosition.y)
      : 0;
    if (tutorialStep === 3) {
      tutorialSafeMoveDistance = playerDetected ? 0 : tutorialSafeMoveDistance + distanceMoved;
    }
    tutorialLastPlayerPosition = { x: player.x, y: player.y };

    if (tutorialStep === 4 && safeRouteKnown && !safeRouteCompromised && !playerDetected &&
        isPlayerNearSafePassage()) {
      safePassageEntered = true;
    }
    if (tutorialStep === 4 && safePassageEntered && safeRouteKnown && !safeRouteCompromised &&
        !playerDetected && Math.hypot(player.x - TUTORIAL_EXIT.x, player.y - TUTORIAL_EXIT.y) <= TUTORIAL_EXIT.radius) {
      completeLevel();
      return;
    }

    const canAdvance = tutorialStep === 0
      ? tutorialRotatedPrism
      : tutorialStep === 1
        ? beamAligned
        : tutorialStep === 2
          ? safeRouteKnown && !safeRouteCompromised
          : tutorialStep === 3
            ? tutorialSafeMoveDistance >= 60 && !playerDetected
            : false;
    if (canAdvance !== tutorialCanAdvance) {
      tutorialCanAdvance = canAdvance;
      updateTutorialPanel();
    }
  }

  function advanceTutorial() {
    if (selectedLevel !== "bellows" || levelCompleted || !tutorialCanAdvance || tutorialStep >= 4) return;
    tutorialStep++;
    tutorialCanAdvance = false;
    tutorialSafeMoveDistance = 0;
    tutorialLastPlayerPosition = { x: player.x, y: player.y };
    updateTutorialPanel();
  }

  function completeLevel() {
    if (levelCompleted || levelFailed) return;
    levelCompleted = true;
    tutorialCanAdvance = false;
    tutorialStep = TUTORIAL_STEPS.length;
    clearPlayerInput();
    player.isMoving = false;
    canvas.style.cursor = "default";
    gameScreen.classList.add("is-level-complete");
    playFeedback("complete");
    updateTutorialPanel();

    const nextLevelId = NEXT_LEVELS[selectedLevel];
    if (selectedLevel === "bellows") {
      levelTwoUnlocked = true;
      saveLevelProgress("anvil");
      winTitle.textContent = "The passage is yours.";
      winMessage.textContent = "You reached the exit through the verified safe passage. The Anvil Chamber is now unlocked.";
    } else if (selectedLevel === "anvil") {
      levelThreeUnlocked = true;
      saveLevelProgress("cinder");
      winTitle.textContent = "The Anvil Chamber is clear.";
      winMessage.textContent = "You aligned the four-node array and crossed the Slag Walk. The Cinder Vault is now unlocked.";
    } else {
      winTitle.textContent = "The old fire answers.";
      winMessage.textContent = "You crossed the Cinder Causeway and completed the foundry run.";
    }
    updateLevelAvailability();
    winKicker.textContent = `${levelDepth.textContent} · COMPLETE`;
    nextLevelButton.hidden = !nextLevelId;
    failureOverlay.hidden = true;
    winOverlay.hidden = false;
    (nextLevelId ? nextLevelButton : winMenuButton).focus();
  }

  function approach(value, target, amount) {
    if (value < target) return Math.min(value + amount, target);
    return Math.max(value - amount, target);
  }

  function clearPlayerInput() {
    heldKeys.clear();
    mouseTarget = null;
    activePrismDrag = null;
    activeMovePointerId = null;
    player.velocityX = 0;
    player.velocityY = 0;
  }

  function updatePlayer(delta) {
    const previousX = player.x;
    const previousY = player.y;
    const left = heldKeys.has("ArrowLeft") || heldKeys.has("KeyA");
    const right = heldKeys.has("ArrowRight") || heldKeys.has("KeyD");
    const up = heldKeys.has("ArrowUp") || heldKeys.has("KeyW");
    const down = heldKeys.has("ArrowDown") || heldKeys.has("KeyS");
    const directionX = Number(right) - Number(left);
    const directionY = Number(down) - Number(up);
    const hasKeyboardInput = directionX !== 0 || directionY !== 0;
    const magnitude = Math.hypot(directionX, directionY) || 1;
    let targetVelocityX = directionX / magnitude * PLAYER_SPEED;
    let targetVelocityY = directionY / magnitude * PLAYER_SPEED;
    const deltaSeconds = delta / 1000;

    if (hasKeyboardInput) {
      targetVelocityX += gravityVectorX * GRAVITY_DRIFT_SPEED;
      targetVelocityY += gravityVectorY * GRAVITY_DRIFT_SPEED;
    } else if (mouseTarget) {
      const targetX = mouseTarget.x - player.x;
      const targetY = mouseTarget.y - player.y;
      const targetDistance = Math.hypot(targetX, targetY);
      if (targetDistance <= PLAYER_ARRIVAL_DISTANCE) {
        if (!collisionAt(mouseTarget.x, mouseTarget.y)) {
          player.x = mouseTarget.x;
          player.y = mouseTarget.y;
          player.velocityX = 0;
          player.velocityY = 0;
        }
        mouseTarget = null;
        targetVelocityX = 0;
        targetVelocityY = 0;
      } else {
        const targetSpeed = Math.min(PLAYER_SPEED, Math.sqrt(2 * PLAYER_DECELERATION * targetDistance));
        targetVelocityX = targetX / targetDistance * targetSpeed;
        targetVelocityY = targetY / targetDistance * targetSpeed;
      }
    } else {
      targetVelocityX = 0;
      targetVelocityY = 0;
    }

    const acceleration = hasKeyboardInput ? PLAYER_ACCELERATION : PLAYER_DECELERATION;
    player.velocityX = approach(player.velocityX, targetVelocityX, acceleration * deltaSeconds);
    player.velocityY = approach(player.velocityY, targetVelocityY, acceleration * deltaSeconds);
    sentryBlocked = false;
    let collisionType = null;

    const proposedX = player.x + player.velocityX * deltaSeconds;
    const nextX = clamp(proposedX, PLAYER_MIN_X, PLAYER_MAX_X);
    if (proposedX < PLAYER_MIN_X || proposedX > PLAYER_MAX_X) collisionType = "wall";
    if (nextX !== player.x) {
      const collision = collisionAt(nextX, player.y);
      if (collision) {
        collisionType = collisionType || collision;
        sentryBlocked = collision === "sentry";
      } else {
        player.x = nextX;
      }
    }

    const proposedY = player.y + player.velocityY * deltaSeconds;
    const nextY = clamp(proposedY, PLAYER_MIN_Y, PLAYER_MAX_Y);
    if (proposedY < PLAYER_MIN_Y || proposedY > PLAYER_MAX_Y) collisionType = collisionType || "wall";
    if (nextY !== player.y) {
      const collision = collisionAt(player.x, nextY);
      if (collision) {
        collisionType = collisionType || collision;
        sentryBlocked = sentryBlocked || collision === "sentry";
      } else {
        player.y = nextY;
      }
    }

    const moved = player.x !== previousX || player.y !== previousY;
    if (mouseTarget && !moved && sentryBlocked === false &&
        (nextX !== player.x || nextY !== player.y)) {
      mouseTarget = null;
      player.velocityX = 0;
      player.velocityY = 0;
    }
    if (mouseTarget && Math.hypot(mouseTarget.x - player.x, mouseTarget.y - player.y) <= PLAYER_ARRIVAL_DISTANCE) {
      if (!collisionAt(mouseTarget.x, mouseTarget.y)) {
        player.x = mouseTarget.x;
        player.y = mouseTarget.y;
        mouseTarget = null;
        player.velocityX = 0;
        player.velocityY = 0;
      }
    }

    if (collisionType) {
      lastPlayerCollisionType = collisionType;
      collisionStatusUntil = performance.now() + 420;
    }
    if (collisionType && collisionType !== previousCollisionType) playFeedback("collision");
    previousCollisionType = collisionType;

    if (directionX !== 0) player.facing = directionX;
    else if (Math.abs(player.velocityX) > 1) player.facing = Math.sign(player.velocityX);
    player.isMoving = player.x !== previousX || player.y !== previousY;
    if (player.isMoving) player.walkPhase += delta * .012;
    return player.isMoving;
  }

  function normalizePrismAngle(angle) {
    return ((angle % Math.PI) + Math.PI) % Math.PI;
  }

  function reflectRay(direction, normalAngle) {
    const normalX = Math.cos(normalAngle);
    const normalY = Math.sin(normalAngle);
    const projection = direction.x * normalX + direction.y * normalY;
    return {
      x: direction.x - 2 * projection * normalX,
      y: direction.y - 2 * projection * normalY
    };
  }

  function rayCircleIntersection(origin, direction, center, radius) {
    const toCenterX = center.x - origin.x;
    const toCenterY = center.y - origin.y;
    const projection = toCenterX * direction.x + toCenterY * direction.y;
    if (projection < 0) return null;
    const perpendicularSquared = toCenterX ** 2 + toCenterY ** 2 - projection ** 2;
    const radiusSquared = radius ** 2;
    if (perpendicularSquared > radiusSquared) return null;
    const offset = Math.sqrt(radiusSquared - perpendicularSquared);
    const distance = projection - offset >= 0 ? projection - offset : projection + offset;
    if (distance < 0) return null;
    return {
      x: origin.x + direction.x * distance,
      y: origin.y + direction.y * distance
    };
  }

  function rayEndpoint(origin, direction, distance) {
    return {
      x: origin.x + direction.x * distance,
      y: origin.y + direction.y * distance
    };
  }

  function drawBeam(start, end, time, isBlocked) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    if (length < 1) return;

    context.save();
    context.lineCap = "round";
    context.setLineDash(isBlocked ? [9, 7] : []);
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.strokeStyle = isBlocked ? "rgba(220, 82, 70, .29)" : "rgba(255, 117, 52, .48)";
    context.lineWidth = isBlocked ? 6 : 8;
    context.shadowColor = isBlocked ? "#d94e46" : "#ff783c";
    context.shadowBlur = isBlocked ? 7 : 16 + Math.sin(time * .006) * 3;
    context.stroke();
    context.shadowBlur = 4;
    context.strokeStyle = isBlocked ? "#e98570" : "#ffb667";
    context.lineWidth = isBlocked ? 1.5 : 3;
    context.stroke();
    context.shadowBlur = 0;
    context.strokeStyle = isBlocked ? "#f5b2a1" : "#fff0bf";
    context.lineWidth = isBlocked ? 1 : 1.2;
    context.stroke();
    context.setLineDash([]);

    const arrowDistance = length * .73;
    const arrowX = start.x + dx / length * arrowDistance;
    const arrowY = start.y + dy / length * arrowDistance;
    const angle = Math.atan2(dy, dx);
    context.fillStyle = isBlocked ? "#f5b2a1" : "#fff0bf";
    context.beginPath();
    context.moveTo(arrowX + Math.cos(angle) * 7, arrowY + Math.sin(angle) * 7);
    context.lineTo(arrowX + Math.cos(angle + 2.5) * 5, arrowY + Math.sin(angle + 2.5) * 5);
    context.lineTo(arrowX + Math.cos(angle - 2.5) * 5, arrowY + Math.sin(angle - 2.5) * 5);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawBlockedMarker(point, time) {
    const x = point.x + 30;
    const y = point.y - 27;
    const pulse = 1 + Math.sin(time * .006) * .12;
    context.save();
    context.translate(x, y);
    context.scale(pulse, pulse);
    context.strokeStyle = "rgba(238, 116, 95, .88)";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 0, 7, 0, Math.PI * 2);
    context.moveTo(-3, -3);
    context.lineTo(3, 3);
    context.moveTo(3, -3);
    context.lineTo(-3, 3);
    context.stroke();
    context.restore();
  }

  function drawGuidePath(start, end) {
    context.save();
    context.setLineDash([3, 8]);
    context.strokeStyle = "rgba(222, 188, 143, .25)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
    context.restore();
  }

  function drawPrismStand(prism, time) {
    context.save();
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(prism.x, prism.baseY - 5);
    context.lineTo(prism.x, prism.y + 10);
    context.strokeStyle = "#1c201f";
    context.lineWidth = 12;
    context.stroke();
    context.strokeStyle = "#705d42";
    context.lineWidth = 7;
    context.stroke();
    context.strokeStyle = "#b69666";
    context.lineWidth = 2;
    context.stroke();

    context.fillStyle = "#242725";
    roundedRect(prism.x - 25, prism.baseY - 5, 50, 12, 3);
    context.fill();
    context.fillStyle = "#907654";
    context.fillRect(prism.x - 20, prism.baseY - 5, 40, 2);
    for (const offset of [-16, 16]) {
      context.fillStyle = "#c2a073";
      context.beginPath();
      context.arc(prism.x + offset, prism.baseY + 1, 1.7, 0, Math.PI * 2);
      context.fill();
    }

    const prismIndex = PRISMS.indexOf(prism);
    const selected = prismIndex === selectedPrism;
    const glow = .18 + Math.sin(time * .004) * .06;
    const halo = context.createRadialGradient(prism.x, prism.y, 3, prism.x, prism.y, 48);
    halo.addColorStop(0, `rgba(255, 156, 77, ${selected ? .27 + glow : .13})`);
    halo.addColorStop(1, "rgba(255, 119, 49, 0)");
    context.fillStyle = halo;
    context.beginPath();
    context.arc(prism.x, prism.y, 48, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = selected ? `rgba(255, 194, 123, ${.55 + glow})` : "rgba(190, 163, 120, .44)";
    context.lineWidth = selected ? 2 : 1;
    context.beginPath();
    context.arc(prism.x, prism.y, selected ? 28 : 23, 0, Math.PI * 2);
    context.stroke();
    if (prismIndex === prismFeedbackIndex && time < prismFeedbackUntil) {
      const progress = 1 - (prismFeedbackUntil - time) / 360;
      context.strokeStyle = `rgba(255, 218, 153, ${1 - progress})`;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(prism.x, prism.y, 31 + progress * 18, 0, Math.PI * 2);
      context.stroke();
    }
    context.fillStyle = "#252927";
    context.beginPath();
    context.arc(prism.x, prism.y, 8, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.translate(prism.x, prism.y);
    context.rotate(prism.angle + Math.PI / 2);
    const crystal = context.createLinearGradient(-22, -9, 22, 9);
    crystal.addColorStop(0, "#71553c");
    crystal.addColorStop(.28, "#e5bd78");
    crystal.addColorStop(.52, "#fff0bd");
    crystal.addColorStop(.78, "#c98b55");
    crystal.addColorStop(1, "#594633");
    context.fillStyle = crystal;
    context.strokeStyle = "#292723";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(-23, 0);
    context.lineTo(-15, -8);
    context.lineTo(15, -8);
    context.lineTo(23, 0);
    context.lineTo(15, 8);
    context.lineTo(-15, 8);
    context.closePath();
    context.fill();
    context.stroke();
    context.strokeStyle = "rgba(255, 245, 207, .8)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-12, -3);
    context.lineTo(11, -3);
    context.stroke();
    context.restore();

    context.fillStyle = "#e7c68e";
    context.beginPath();
    context.arc(prism.x, prism.y, 2.2, 0, Math.PI * 2);
    context.fill();
    if (selectedLevel === "anvil") {
      context.font = "7px monospace";
      context.textAlign = "center";
      context.fillStyle = selected ? "#ffd28c" : "rgba(224, 196, 151, .74)";
      context.fillText(String(prismIndex + 1).padStart(2, "0"), prism.x, prism.y - 36);
    }
    context.restore();
  }

  function drawCinderReceiver(time, isLit) {
    const glow = isLit ? .24 + (Math.sin(time * .005) + 1) * .08 : .05;
    const light = context.createRadialGradient(CINDER_RECEIVER.x, CINDER_RECEIVER.y, 2, CINDER_RECEIVER.x, CINDER_RECEIVER.y, 66);
    light.addColorStop(0, `rgba(255, 174, 88, ${glow})`);
    light.addColorStop(1, "rgba(231, 103, 45, 0)");
    context.fillStyle = light;
    context.beginPath();
    context.arc(CINDER_RECEIVER.x, CINDER_RECEIVER.y, 66, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.translate(CINDER_RECEIVER.x, CINDER_RECEIVER.y);
    context.strokeStyle = isLit ? "#f0b970" : "#877454";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 0, 25, 0, Math.PI * 2);
    context.stroke();
    context.lineWidth = 1;
    context.beginPath();
    context.arc(0, 0, 18, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = "rgba(226, 190, 132, .58)";
    context.beginPath();
    context.moveTo(-34, 0);
    context.lineTo(-24, 0);
    context.moveTo(24, 0);
    context.lineTo(34, 0);
    context.moveTo(0, -34);
    context.lineTo(0, -24);
    context.moveTo(0, 24);
    context.lineTo(0, 34);
    context.stroke();
    context.fillStyle = isLit ? "#ffe0a2" : "#927450";
    context.beginPath();
    context.moveTo(0, -11);
    context.lineTo(8, 0);
    context.lineTo(0, 11);
    context.lineTo(-8, 0);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawHiddenCorridors(time) {
    const centerX = 165;
    const floorY = 540;
    const halfWidth = 68;
    const height = 190;
    const topY = floorY - height;

    function archPath(halfSpan, archHeight) {
      context.beginPath();
      context.moveTo(centerX - halfSpan, floorY);
      context.lineTo(centerX - halfSpan, floorY - archHeight * .56);
      context.quadraticCurveTo(centerX - halfSpan, floorY - archHeight, centerX, floorY - archHeight);
      context.quadraticCurveTo(centerX + halfSpan, floorY - archHeight, centerX + halfSpan, floorY - archHeight * .56);
      context.lineTo(centerX + halfSpan, floorY);
      context.closePath();
    }

    context.save();
    if (!corridorsRevealed) {
      archPath(halfWidth, height);
      context.strokeStyle = "rgba(190, 166, 132, .09)";
      context.lineWidth = 2;
      context.stroke();
      context.restore();
      return;
    }

    const glow = beamAligned ? .2 + (Math.sin(time * .004) + 1) * .06 : .045;
    const aura = context.createRadialGradient(centerX, 414, 10, centerX, 414, 230);
    aura.addColorStop(0, `rgba(235, 119, 53, ${glow})`);
    aura.addColorStop(1, "rgba(226, 95, 43, 0)");
    context.fillStyle = aura;
    context.fillRect(0, topY - 24, 390, HEIGHT - topY);

    const tunnel = context.createLinearGradient(centerX, topY, centerX, floorY);
    tunnel.addColorStop(0, beamAligned ? "#33261b" : "#1b1b18");
    tunnel.addColorStop(.42, "#121615");
    tunnel.addColorStop(1, "#090d0d");
    archPath(halfWidth, height);
    context.fillStyle = tunnel;
    context.fill();
    context.strokeStyle = beamAligned ? "rgba(255, 190, 111, .84)" : "rgba(177, 143, 98, .42)";
    context.lineWidth = beamAligned ? 3 : 1.5;
    context.stroke();

    for (let layer = 1; layer <= 4; layer++) {
      const span = halfWidth - layer * 12;
      const archHeight = height - layer * 31;
      archPath(span, archHeight);
      context.strokeStyle = beamAligned
        ? `rgba(231, 162, 92, ${.52 - layer * .08})`
        : `rgba(161, 133, 98, ${.25 - layer * .035})`;
      context.lineWidth = 1.5;
      context.stroke();
    }

    const vanishingY = floorY - height * .78;
    context.lineWidth = 2;
    context.strokeStyle = beamAligned ? "rgba(248, 172, 92, .63)" : "rgba(154, 127, 92, .28)";
    context.beginPath();
    context.moveTo(centerX - halfWidth + 7, floorY - 5);
    context.lineTo(centerX, vanishingY);
    context.lineTo(centerX + halfWidth - 7, floorY - 5);
    context.moveTo(centerX, vanishingY);
    context.lineTo(centerX - 37, floorY - 3);
    context.moveTo(centerX, vanishingY);
    context.lineTo(centerX + 37, floorY - 3);
    context.stroke();

    context.beginPath();
    context.moveTo(CINDER_RECEIVER.x, CINDER_RECEIVER.y);
    context.bezierCurveTo(275, 307, 208, 305, centerX, topY + 9);
    context.strokeStyle = beamAligned ? "rgba(255, 174, 85, .72)" : "rgba(203, 153, 100, .2)";
    context.lineWidth = beamAligned ? 3 : 1;
    context.setLineDash(beamAligned ? [] : [5, 8]);
    context.shadowColor = "#ff843f";
    context.shadowBlur = beamAligned ? 14 : 0;
    context.stroke();
    context.setLineDash([]);
    context.restore();
  }

  function drawCorridorRoutes(time) {
    if (!corridorsRevealed) return;

    for (const route of activeCorridorRoutes()) {
      const draftState = route.safe ? getRouteDraftState(route) : { phase: "clear", hazard: null };
      const watchedSafeRoute = route.safe && safeRouteKnown && isRouteWatched(route);
      const draftBlocked = route.safe && draftState.phase === "active";
      const draftWarning = route.safe && draftState.phase === "warning";
      const safeAndClear = route.safe && safeRouteKnown && !watchedSafeRoute &&
        !draftBlocked && !draftWarning;
      context.save();
      context.lineCap = "round";
      context.lineJoin = "round";
      context.beginPath();
      context.moveTo(route.points[0].x, route.points[0].y);
      for (let index = 1; index < route.points.length; index++) {
        context.lineTo(route.points[index].x, route.points[index].y);
      }

      context.strokeStyle = "rgba(9, 12, 12, .8)";
      context.lineWidth = 12;
      context.stroke();
      if (route.safe) {
        if (safeAndClear) {
          context.shadowColor = "#e9a94f";
          context.shadowBlur = 13 + Math.sin(time * .004) * 3;
          context.strokeStyle = "rgba(230, 166, 86, .38)";
          context.lineWidth = 8;
          context.stroke();
          context.shadowBlur = 3;
          context.strokeStyle = "#e7b66f";
          context.lineWidth = 3;
          context.stroke();
          context.shadowBlur = 0;
          context.strokeStyle = "rgba(255, 232, 179, .9)";
          context.lineWidth = 1;
        } else if (draftBlocked || watchedSafeRoute) {
          context.setLineDash([8, 7]);
          context.strokeStyle = "rgba(220, 73, 60, .88)";
          context.lineWidth = 4;
        } else if (draftWarning) {
          context.setLineDash([5, 6]);
          context.strokeStyle = "rgba(242, 174, 88, .92)";
          context.lineWidth = 3;
        } else {
          context.setLineDash([3, 9]);
          context.strokeStyle = "rgba(181, 139, 86, .28)";
          context.lineWidth = 2;
        }
        context.stroke();
        context.setLineDash([]);
      } else {
        context.setLineDash([9, 8]);
        context.strokeStyle = "rgba(171, 62, 54, .62)";
        context.lineWidth = 3;
        context.stroke();
        context.setLineDash([]);
      }

      context.shadowBlur = 0;
      context.font = '8px "DM Mono", monospace';
      context.fillStyle = safeAndClear ? "#edc17d"
        : draftBlocked || watchedSafeRoute ? "#e17b6b"
          : draftWarning ? "#f0bd76"
            : route.safe ? "#ad997f" : "#c47768";
      const draftSeconds = draftState.hazard
        ? (Math.ceil((draftPhaseDuration(draftState.phase) - draftState.hazard.phaseElapsed) / 100) / 10).toFixed(1)
        : "";
      const label = draftBlocked ? "DRAFT ACTIVE"
        : watchedSafeRoute ? "SENTRY WATCH"
          : draftWarning ? `DRAFT IN ${draftSeconds}s`
            : safeAndClear ? route.label
              : route.safe ? "UNVERIFIED" : route.label;
      context.fillText(label, route.labelX, route.labelY);
      context.restore();
    }

    for (const route of activeCorridorRoutes()) {
      const end = route.points[route.points.length - 1];
      const draftState = route.safe ? getRouteDraftState(route) : { phase: "clear", hazard: null };
      context.save();
      context.translate(end.x, end.y);
      const watchedSafeRoute = route.safe && safeRouteKnown && isRouteWatched(route);
      const draftBlocked = route.safe && draftState.phase === "active";
      const draftWarning = route.safe && draftState.phase === "warning";
      if (route.safe && safeRouteKnown && !watchedSafeRoute && !draftBlocked && !draftWarning) {
        context.strokeStyle = "#f4c578";
        context.lineWidth = 2;
        context.beginPath();
        context.arc(0, 0, 10, 0, Math.PI * 2);
        context.moveTo(-4, 0);
        context.lineTo(-1, 4);
        context.lineTo(5, -4);
        context.stroke();
      } else if (draftWarning) {
        context.strokeStyle = "#f0bd76";
        context.lineWidth = 2;
        context.setLineDash([3, 2]);
        context.beginPath();
        context.arc(0, 0, 8, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);
      } else {
        context.strokeStyle = route.safe && !watchedSafeRoute && !draftBlocked
          ? "rgba(181, 139, 86, .4)"
          : "rgba(218, 91, 77, .74)";
        context.lineWidth = 2;
        context.beginPath();
        if (route.safe && !watchedSafeRoute && !draftBlocked) {
          context.arc(0, 0, 7, 0, Math.PI * 2);
        } else {
          context.moveTo(-4, -4);
          context.lineTo(4, 4);
          context.moveTo(4, -4);
          context.lineTo(-4, 4);
        }
        context.stroke();
      }
      context.restore();
    }
  }

  function drawLevelExit(time) {
    if (selectedLevel === "bellows" && tutorialStep < 4) return;
    if (selectedLevel !== "bellows" && !safeRouteKnown) return;
    const exit = selectedLevel === "bellows" ? TUTORIAL_EXIT : ADVANCED_EXIT;
    const route = selectedLevel === "bellows" ? LEVEL_ONE_ROUTES[0] : advancedExitRoute();
    if (!route) return;
    const isClear = safeRouteKnown && isSafeRouteOpen(route) && !playerDetected;
    const color = isClear ? "#f0bf76" : "#d96f64";
    const pulse = 9 + Math.sin(time * .006) * 2;
    context.save();
    context.globalAlpha = .85;
    context.strokeStyle = color;
    context.fillStyle = "rgba(13, 16, 15, .88)";
    context.lineWidth = 2;
    context.shadowColor = color;
    context.shadowBlur = isClear ? 10 : 4;
    context.beginPath();
    context.arc(exit.x, exit.y, pulse, 0, Math.PI * 2);
    context.stroke();
    roundedRect(exit.x - 8, exit.y - 21, 16, 19, 3);
    context.fill();
    context.stroke();
    context.shadowBlur = 0;
    context.fillStyle = color;
    context.beginPath();
    context.arc(exit.x + 3, exit.y - 11, 1.2, 0, Math.PI * 2);
    context.fill();
    context.font = '7px "DM Mono", monospace';
    context.textAlign = "center";
    context.fillText("EXIT", exit.x, exit.y + 21);
    context.restore();
  }

  function drawSentries() {
    for (const sentry of activeSentries()) {
      const eyeX = sentry.x;
      const eyeY = sentry.y - SENTRY_EYE_OFFSET;
      const facingAngle = sentry.direction > 0 ? 0 : Math.PI;

      context.save();
      context.beginPath();
      context.moveTo(eyeX, eyeY);
      context.arc(eyeX, eyeY, sentry.range, facingAngle - SENTRY_HALF_ANGLE, facingAngle + SENTRY_HALF_ANGLE);
      context.closePath();
      context.fillStyle = sentry.detecting ? "rgba(224, 52, 43, .2)" : "rgba(180, 51, 45, .085)";
      context.fill();
      context.strokeStyle = sentry.detecting ? "rgba(255, 91, 73, .55)" : "rgba(196, 74, 62, .25)";
      context.lineWidth = 1.5;
      context.stroke();
      context.fillStyle = sentry.detecting ? "rgba(255, 76, 62, .25)" : "rgba(193, 72, 60, .12)";
      context.beginPath();
      context.arc(eyeX, eyeY, 18, 0, Math.PI * 2);
      context.fill();

      context.setLineDash([6, 8]);
      context.strokeStyle = "rgba(207, 87, 72, .46)";
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(sentry.minX, sentry.y + 3);
      context.lineTo(sentry.maxX, sentry.y + 3);
      context.stroke();
      context.setLineDash([]);
      for (const endpoint of [sentry.minX, sentry.maxX]) {
        context.strokeStyle = "rgba(214, 134, 93, .6)";
        context.beginPath();
        context.moveTo(endpoint, sentry.y - 5);
        context.lineTo(endpoint, sentry.y + 8);
        context.stroke();
      }

      const arrowX = sentry.x + sentry.direction * 39;
      const arrowY = sentry.y - 8;
      context.fillStyle = "#db8870";
      context.beginPath();
      context.moveTo(arrowX + sentry.direction * 6, arrowY);
      context.lineTo(arrowX - sentry.direction * 4, arrowY - 5);
      context.lineTo(arrowX - sentry.direction * 4, arrowY + 5);
      context.closePath();
      context.fill();
      context.restore();

      const bob = Math.sin(sentry.phase) * 1.4;
      context.save();
      context.translate(sentry.x, sentry.y - bob);
      context.fillStyle = "rgba(0, 0, 0, .45)";
      context.beginPath();
      context.ellipse(0, 2, 19, 5, 0, 0, Math.PI * 2);
      context.fill();

      drawLimb(-6, -17, -8, -3, "#514236", 8, 5);
      drawLimb(6, -17, 8, -3, "#514236", 8, 5);
      context.fillStyle = "#211f1d";
      roundedRect(-13, -5, 12, 6, 2);
      context.fill();
      roundedRect(2, -5, 12, 6, 2);
      context.fill();

      const armor = context.createLinearGradient(-12, -42, 12, -12);
      armor.addColorStop(0, "#62564a");
      armor.addColorStop(.55, "#393634");
      armor.addColorStop(1, "#242827");
      context.fillStyle = armor;
      roundedRect(-13, -41, 26, 29, 5);
      context.fill();
      context.strokeStyle = "rgba(203, 115, 77, .62)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(-8, -34);
      context.lineTo(8, -34);
      context.moveTo(0, -30);
      context.lineTo(0, -17);
      context.stroke();

      context.fillStyle = "#38332d";
      roundedRect(-15, -60, 30, 22, 5);
      context.fill();
      context.fillStyle = "#79705e";
      roundedRect(-17, -64, 34, 8, 4);
      context.fill();
      context.fillStyle = "#292723";
      roundedRect(-8, -55, 18, 9, 3);
      context.fill();
      context.fillStyle = sentry.detecting ? "#ff4439" : "#c94c3e";
      context.shadowColor = "#f1483a";
      context.shadowBlur = sentry.detecting ? 13 : 6;
      context.beginPath();
      context.arc(sentry.direction * 4, -51, 3.2, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#b1865e";
      context.fillRect(-3, -41, 6, 3);

      if (sentry.detecting) {
        context.fillStyle = "#ff8a70";
        context.font = 'bold 12px "DM Mono", monospace';
        context.textAlign = "center";
        context.fillText("!", 0, -70);
      }
      context.restore();
    }
  }

  function setOpticStatus(message, isAligned, isRouteSafe) {
    if (beamAligned === isAligned && opticStatus.textContent === message) return;
    const discovered = isAligned && !beamAligned;
    beamAligned = isAligned;
    opticStatus.textContent = message;
    opticStatus.classList.toggle("is-aligned", isRouteSafe);
    opticStatus.classList.toggle("is-blocked", !isAligned);
    opticStatus.classList.toggle("is-warning", isAligned && !isRouteSafe);
    if (discovered) {
      playFeedback("discovery");
      prismPanel.classList.add("is-discovered");
      window.setTimeout(() => prismPanel.classList.remove("is-discovered"), 950);
    }
  }

  function drawPeriscope(time) {
    const prisms = activePrisms();
    const segments = [{ start: HEARTH_SOURCE, end: prisms[0] }];
    const guidePaths = [];
    const blockedTargets = [];
    let isAligned = false;
    let isRouteSafe = false;
    let status = "PRISM NETWORK OUT OF LINE";
    let rayOrigin = prisms[0];
    let direction = { x: -1, y: 0 };

    for (let index = 0; index < prisms.length; index++) {
      const prism = prisms[index];
      direction = reflectRay(direction, prism.angle);
      if (index < prisms.length - 1) {
        const nextPrism = prisms[index + 1];
        const hit = rayCircleIntersection(rayOrigin, direction, nextPrism, 23);
        if (!hit) {
          segments.push({ start: rayOrigin, end: rayEndpoint(rayOrigin, direction, 440), blocked: true });
          guidePaths.push({ start: prism, end: nextPrism });
          blockedTargets.push(nextPrism);
          status = `${nextPrism.name} OUT OF LINE`;
          break;
        }
        segments.push({ start: rayOrigin, end: hit, blocked: false });
        rayOrigin = hit;
        continue;
      }

      const receiverHit = rayCircleIntersection(rayOrigin, direction, CINDER_RECEIVER, 23);
      segments.push({
        start: rayOrigin,
        end: receiverHit || rayEndpoint(rayOrigin, direction, 440),
        blocked: !receiverHit
      });
      isAligned = receiverHit !== null;
      if (isAligned) {
        corridorsRevealed = true;
        safeRouteCompromised = noSafeRouteAvailable();
        isRouteSafe = !safeRouteCompromised;
        status = isRouteSafe ? "SAFE ROUTE IDENTIFIED" : safeRouteBlockMessage();
        if (isRouteSafe) safeRouteKnown = true;
      } else {
        guidePaths.push({ start: prism, end: CINDER_RECEIVER });
        blockedTargets.push(CINDER_RECEIVER);
        status = `${prism.name} OUT OF LINE`;
      }
    }

    setOpticStatus(status, isAligned, isRouteSafe);

    context.save();
    context.lineCap = "round";
    for (let index = 1; index < prisms.length; index++) {
      const previous = prisms[index - 1];
      const current = prisms[index];
      context.beginPath();
      context.moveTo(previous.x, previous.baseY + 1);
      context.quadraticCurveTo(
        (previous.x + current.x) / 2,
        Math.max(previous.baseY, current.baseY) + 13,
        current.x,
        current.baseY + 1
      );
      context.strokeStyle = "#1c1e1c";
      context.lineWidth = 9;
      context.stroke();
      context.strokeStyle = "#806346";
      context.lineWidth = 3;
      context.stroke();
    }
    context.restore();

    drawCinderReceiver(time, isAligned);
    for (const guide of guidePaths) drawGuidePath(guide.start, guide.end);
    for (const segment of segments) drawBeam(segment.start, segment.end, time, segment.blocked);
    for (const prism of prisms) drawPrismStand(prism, time);
    for (const target of blockedTargets) drawBlockedMarker(target, time);
  }

  function updatePrismControls() {
    const prisms = activePrisms();
    for (let index = 0; index < prismButtons.length; index++) {
      const available = index < prisms.length;
      prismButtons[index].hidden = !available;
      if (!available) continue;
      const selected = index === selectedPrism;
      prismButtons[index].classList.toggle("is-selected", selected);
      prismButtons[index].setAttribute("aria-pressed", String(selected));
      const degrees = Math.round(prisms[index].angle * 180 / Math.PI) % 180;
      prismAngleOutputs[index].textContent = `${String(degrees).padStart(3, "0")}°`;
      prismButtons[index].querySelector(".prism-name").textContent = prisms[index].name;
    }
    prismCountLabel.textContent = `OPTICS / ${String(prisms.length).padStart(2, "0")}`;
    prismHint.textContent = `${prisms.length === 4 ? "1-4" : "1/2"} SELECT · Q / E TURN · DRAG`;
  }

  function selectPrism(index) {
    if (index < 0 || index >= activePrisms().length) return;
    selectedPrism = index;
    updatePrismControls();
  }

  function recordPrismRotation(index) {
    prismFeedbackIndex = index;
    prismFeedbackUntil = performance.now() + 360;
    playFeedback("rotation");
    prismButtons[index].classList.add("is-rotating");
    window.setTimeout(() => prismButtons[index].classList.remove("is-rotating"), 300);
  }

  function rotateSelectedPrism(direction) {
    const prism = activePrisms()[selectedPrism];
    if (!prism) return;
    prism.angle = normalizePrismAngle(prism.angle + direction * 3 * Math.PI / 180);
    if (selectedLevel === "bellows") tutorialRotatedPrism = true;
    registerPlayerAction();
    updatePrismControls();
    recordPrismRotation(selectedPrism);
  }

  function canvasPoint(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * WIDTH / bounds.width,
      y: (event.clientY - bounds.top) * HEIGHT / bounds.height
    };
  }

  function setMouseTarget(point) {
    mouseTarget = {
      x: clamp(point.x, PLAYER_MIN_X, PLAYER_MAX_X),
      y: clamp(point.y, PLAYER_MIN_Y, PLAYER_MAX_Y)
    };
  }

  function prismAtPoint(point) {
    const prisms = activePrisms();
    for (let index = prisms.length - 1; index >= 0; index--) {
      const prism = prisms[index];
      const distance = Math.hypot(point.x - prism.x, point.y - prism.y);
      const onStalk = Math.abs(point.x - prism.x) < 14 && point.y > prism.y && point.y < prism.baseY;
      if (distance < 34 || onStalk) return index;
    }
    return -1;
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
    if (!gameScreen.hidden) {
      if (!levelCompleted && !levelFailed && !gameScreen.classList.contains("is-transitioning-out")) {
        updateGravity(delta);
        updateSentries(delta);
        updatePlayer(delta);
        updateDraftHazards(delta);
        if (!checkDraftContact()) {
          updateMovableObjects(delta);
          updateSentryState();
        }
      }
      drawHiddenCorridors(time);
    }
    drawBellows(time);
    drawAnvil();
    if (!gameScreen.hidden) {
      drawLevelTwoObstacles();
      drawDraftHazards(time);
      drawCorridorRoutes(time);
      drawSentries();
      drawPeriscope(time);
      drawMovableObjects();
      updateTutorial();
      updateGameHud();
      drawLevelExit(time);
      drawMoveTarget(time);
      drawPlayer(time, player.isMoving);
    }
    drawSparks(delta);
    drawEmbers(delta, time);
    bellowsPulse = Math.max(0, bellowsPulse - delta / 750);
    window.requestAnimationFrame(draw);
  }

  function transitionScreens(outgoing, incoming) {
    if (screenTransitionTimer !== null) window.clearTimeout(screenTransitionTimer);
    incoming.hidden = false;
    incoming.classList.remove("is-transitioning-out");
    incoming.classList.add("is-transitioning-in");
    outgoing.classList.remove("is-transitioning-in");
    window.requestAnimationFrame(() => {
      incoming.classList.remove("is-transitioning-in");
      outgoing.classList.add("is-transitioning-out");
    });
    screenTransitionTimer = window.setTimeout(() => {
      outgoing.hidden = true;
      outgoing.classList.remove("is-transitioning-out");
      screenTransitionTimer = null;
    }, 300);
  }

  function selectLevel(levelId) {
    const level = levels[levelId];
    if (!level || (levelId === "anvil" && !levelTwoUnlocked) ||
        (levelId === "cinder" && !levelThreeUnlocked)) return;
    selectedLevel = levelId;
    selectedLevelLabel.textContent = level.label;
    for (const levelButton of levelButtons) {
      const isSelected = levelButton.dataset.level === levelId;
      levelButton.classList.toggle("is-selected", isSelected);
      levelButton.setAttribute("aria-pressed", String(isSelected));
    }
  }

  function startGame() {
    if ((selectedLevel === "anvil" && !levelTwoUnlocked) ||
        (selectedLevel === "cinder" && !levelThreeUnlocked)) return;
    activateAudio();
    const level = levels[selectedLevel];
    clearPlayerInput();
    resetSentries();
    heat = 68;
    heatValue.textContent = String(heat);
    heatFill.style.width = `${heat}%`;
    heatTrack.setAttribute("aria-valuenow", String(heat));
    heatCaption.textContent = "BANKED COALS";
    bellowsPulse = 0;
    levelFailed = false;
    lastPlayerCollisionType = null;
    previousCollisionType = null;
    collisionStatusUntil = 0;
    prismFeedbackIndex = -1;
    prismFeedbackUntil = 0;
    failureOverlay.hidden = true;
    winOverlay.hidden = true;
    gameScreen.classList.remove("is-level-complete");
    resetDraftHazards();
    gravityDirectionIndex = 0;
    actionsSinceGravityShift = 0;
    gravityAngle = Math.PI / 2;
    gravityStartAngle = Math.PI / 2;
    gravityTargetAngle = Math.PI / 2;
    gravityTransitionElapsed = GRAVITY_SHIFT_DURATION;
    gravityVectorX = 0;
    gravityVectorY = 1;
    MOVABLE_OBJECTS.forEach((object, index) => {
      const start = MOVABLE_OBJECT_STARTS[index];
      object.x = start.x;
      object.y = start.y;
      object.velocityX = 0;
      object.velocityY = 0;
      object.rotation = start.rotation;
    });
    gravityPanel.classList.remove("is-shifting");
    updateGravityHud();
    corridorsRevealed = false;
    safeRouteKnown = false;
    safeRouteCompromised = false;
    playerDetected = false;
    sentryBlocked = false;
    tutorialStep = 0;
    tutorialCanAdvance = false;
    tutorialRotatedPrism = false;
    tutorialSafeMoveDistance = 0;
    tutorialLastPlayerPosition = null;
    safePassageEntered = false;
    levelCompleted = false;
    tutorialPanel.hidden = selectedLevel !== "bellows";
    tutorialPanel.classList.remove("is-complete");
    const startAngles = selectedLevel === "anvil"
      ? [58, 75, 111, 111]
      : [70, 108, 55, 60];
    PRISMS.forEach((prism, index) => {
      prism.angle = startAngles[index] * Math.PI / 180;
    });
    selectPrism(0);
    setOpticStatus("AIM BOTH PRISMS", false);
    updatePrismControls();
    player.x = 700;
    player.y = PLAYER_GROUND_Y;
    player.velocityX = 0;
    player.velocityY = 0;
    player.facing = 1;
    player.walkPhase = 0;
    player.isMoving = false;
    lastSentryStatus = "";
    levelTitle.textContent = level.title;
    levelDescription.textContent = level.description;
    levelDepth.textContent = level.depth;
    transitionScreens(menuScreen, gameScreen);
    updateTutorialPanel();
    updateGameHud();
    button.focus();
  }

  function returnToMenu() {
    clearPlayerInput();
    levelFailed = false;
    failureOverlay.hidden = true;
    winOverlay.hidden = true;
    player.isMoving = false;
    levelCompleted = false;
    gameScreen.classList.remove("is-level-complete");
    transitionScreens(gameScreen, menuScreen);
    playButton.focus();
  }

  function startNextLevel() {
    const nextLevelId = NEXT_LEVELS[selectedLevel];
    if (!levelCompleted || !nextLevelId ||
        (nextLevelId === "anvil" && !levelTwoUnlocked) ||
        (nextLevelId === "cinder" && !levelThreeUnlocked)) return;
    selectLevel(nextLevelId);
    startGame();
  }

  function openControls() {
    clearPlayerInput();
    activateAudio();
    controlsDialog.hidden = false;
    closeControlsButton.focus();
  }

  function closeControls() {
    controlsDialog.hidden = true;
    controlsButton.focus();
  }

  function stoke() {
    if (levelCompleted || levelFailed) return;
    heat = Math.min(100, heat + 4);
    bellowsPulse = 1;
    addSparks();
    registerPlayerAction();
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
  updateLevelAvailability();
  musicToggle.addEventListener("click", toggleMusic);
  soundToggle.addEventListener("click", toggleSound);
  for (const prismButton of prismButtons) {
    prismButton.addEventListener("click", () => selectPrism(Number(prismButton.dataset.prism)));
  }
  playButton.addEventListener("click", startGame);
  retryButton.addEventListener("click", startGame);
  failureMenuButton.addEventListener("click", returnToMenu);
  nextLevelButton.addEventListener("click", startNextLevel);
  winMenuButton.addEventListener("click", returnToMenu);
  tutorialNextButton.addEventListener("click", advanceTutorial);
  controlsButton.addEventListener("click", openControls);
  closeControlsButton.addEventListener("click", closeControls);
  doneControlsButton.addEventListener("click", closeControls);
  backButton.addEventListener("click", returnToMenu);
  controlsDialog.addEventListener("click", (event) => {
    if (event.target === controlsDialog) closeControls();
  });
  canvas.addEventListener("pointerdown", (event) => {
    if (gameScreen.hidden || levelCompleted || levelFailed || event.button !== 0) return;
    const point = canvasPoint(event);
    const index = prismAtPoint(point);
    if (index < 0) {
      activeMovePointerId = event.pointerId;
      setMouseTarget(point);
      registerPlayerAction();
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "crosshair";
      event.preventDefault();
      return;
    }
    selectPrism(index);
    activePrismDrag = {
      pointerId: event.pointerId,
      index,
      initialAngle: PRISMS[index].angle,
      angleOffset: PRISMS[index].angle - Math.atan2(point.y - PRISMS[index].y, point.x - PRISMS[index].x)
    };
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
    event.preventDefault();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (levelCompleted || levelFailed) return;
    if (activeMovePointerId === event.pointerId) {
      setMouseTarget(canvasPoint(event));
      event.preventDefault();
      return;
    }
    if (!activePrismDrag) {
      if (!gameScreen.hidden) canvas.style.cursor = prismAtPoint(canvasPoint(event)) >= 0 ? "grab" : "default";
      return;
    }
    if (activePrismDrag.pointerId !== event.pointerId) return;
    const point = canvasPoint(event);
    const prism = PRISMS[activePrismDrag.index];
    const pointerAngle = Math.atan2(point.y - prism.y, point.x - prism.x);
    prism.angle = normalizePrismAngle(pointerAngle + activePrismDrag.angleOffset);
    if (selectedLevel === "bellows") tutorialRotatedPrism = true;
    updatePrismControls();
    event.preventDefault();
  });
  const stopPointerAction = (event) => {
    if (activePrismDrag && activePrismDrag.pointerId === event.pointerId) {
      if (event.type === "pointerup" &&
          Math.abs(PRISMS[activePrismDrag.index].angle - activePrismDrag.initialAngle) > .001) {
        registerPlayerAction();
        recordPrismRotation(activePrismDrag.index);
      }
      activePrismDrag = null;
      canvas.style.cursor = "default";
    }
    if (activeMovePointerId === event.pointerId) {
      activeMovePointerId = null;
      if (event.type === "pointercancel") mouseTarget = null;
      canvas.style.cursor = "default";
    }
  };
  canvas.addEventListener("pointerup", stopPointerAction);
  canvas.addEventListener("pointercancel", stopPointerAction);
  button.addEventListener("click", stoke);
  window.addEventListener("keydown", (event) => {
    if (event.code === "Escape" && !controlsDialog.hidden) {
      closeControls();
      return;
    }
    if (MOVEMENT_KEYS.has(event.code) && !gameScreen.hidden && controlsDialog.hidden && !levelCompleted && !levelFailed) {
      event.preventDefault();
      if (!heldKeys.has(event.code)) {
        mouseTarget = null;
        heldKeys.add(event.code);
        registerPlayerAction();
      }
      return;
    }
    if (!gameScreen.hidden && controlsDialog.hidden && !levelFailed &&
        (/^Numpad[1-4]$/.test(event.code) || /^Digit[1-4]$/.test(event.code))) {
      event.preventDefault();
      selectPrism(Number(event.code.slice(-1)) - 1);
      return;
    }
    if (!gameScreen.hidden && controlsDialog.hidden && !levelCompleted && !levelFailed &&
        (event.code === "KeyQ" || event.code === "KeyE")) {
      event.preventDefault();
      rotateSelectedPrism(event.code === "KeyQ" ? -1 : 1);
      return;
    }
    if (event.code === "Space" && !gameScreen.hidden && controlsDialog.hidden &&
        !(event.target instanceof HTMLButtonElement) && !event.repeat) {
      event.preventDefault();
      stoke();
    }
  });
  window.addEventListener("keyup", (event) => heldKeys.delete(event.code));
  window.addEventListener("blur", clearPlayerInput);
  window.addEventListener("resize", resizeCanvas);
  updateSoundToggle();
  updateMusicToggle();
  createEmbers();
  resizeCanvas();
})();
