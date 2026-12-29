const canvas = document.querySelector("#traffic-chart");
const fpsOutput = document.querySelector("#fps-debug");
const speedOutput = document.querySelector("#speed-debug");
const collisionOutput = document.querySelector("#collision-debug");
const timerOutput = document.querySelector("#timer-debug");
const roadWarningOutput = document.querySelector("#road-warning");
const obstacleWarningOutput = document.querySelector("#obstacle-warning");
const scoreOutput = document.querySelector("#score-debug");
const distanceOutput = document.querySelector("#distance-debug");
const distanceProgress = document.querySelector("#distance-progress");
const mainMenu = document.querySelector("#main-menu");
const levelCards = Array.from(document.querySelectorAll(".level-card"));
const resetProgressButton = document.querySelector("#reset-progress");
const pauseMenu = document.querySelector("#pause-menu");
const pauseButtons = Array.from(
  document.querySelectorAll("[data-pause-action]"),
);
const screenTransition = document.querySelector("#screen-transition");

if (
  canvas instanceof HTMLCanvasElement &&
  fpsOutput instanceof HTMLOutputElement &&
  speedOutput instanceof HTMLOutputElement &&
  collisionOutput instanceof HTMLOutputElement &&
  timerOutput instanceof HTMLOutputElement &&
  roadWarningOutput instanceof HTMLOutputElement &&
  obstacleWarningOutput instanceof HTMLOutputElement &&
  scoreOutput instanceof HTMLOutputElement &&
  distanceOutput instanceof HTMLOutputElement &&
  distanceProgress instanceof HTMLProgressElement &&
  mainMenu instanceof HTMLElement &&
  levelCards.length === 4 &&
  resetProgressButton instanceof HTMLButtonElement &&
  pauseMenu instanceof HTMLElement &&
  pauseButtons.length === 3 &&
  screenTransition instanceof HTMLElement
) {
  const context = canvas.getContext("2d");

  if (context) {
    let cssWidth = 0;
    let cssHeight = 0;
    let previousTime = performance.now();
    let elapsedTime = 0;
    let fpsFrames = 0;
    let fpsElapsed = 0;
    let carCenterX = 0;
    let steeringVelocity = 0;
    let speed = 48;
    let roadTravelPosition = 0;
    let hasInitializedTravel = false;
    let lanePointer = 0;
    let debugMode = false;
    let invulnerability = 0;
    let hasUsedInvulnerability = false;
    let distanceMeters = 0;
    let lastMeterFloor = 0;
    let score = 0;
    let totalScore = 0;
    let levelScores = [0, 0, 0, 0];
    let gameState = "MENU";
    let levelTimeRemaining = 45;
    let levelPattern = "clusters";
    let level3Ramp = 0;
    let breathingUntil = 0;
    let pauseState = "RUNNING";
    let selectedPauseAction = 0;
    let shake = 0;
    let collisionCooldown = 0;
    const particles = [];
    const popups = [];
    let currentLevel = 1;
    let selectedLevel = 1;
    let unlockedLevel = 1;
    let bestScores = [0, 0, 0, 0];
    try {
      const storedUnlockedLevel = Number(
        window.localStorage.getItem("trafficDashUnlockedLevel"),
      );
      if (
        Number.isInteger(storedUnlockedLevel) &&
        storedUnlockedLevel >= 1 &&
        storedUnlockedLevel <= 4
      ) {
        unlockedLevel = storedUnlockedLevel;
      }
      const storedBestScores = JSON.parse(
        window.localStorage.getItem("trafficDashBestScores") || "[0,0,0,0]",
      );
      if (
        Array.isArray(storedBestScores) &&
        storedBestScores.length === 4 &&
        storedBestScores.every(
          (value) => Number.isFinite(value) && value >= 0,
        )
      ) {
        bestScores = storedBestScores.map((value) => Math.floor(value));
      }
    } catch (error) {
      console.warn("Unable to read saved level unlocks.", error);
    }
    const pressedKeys = new Set();
    const controlKeys = new Set([
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "KeyA",
      "KeyD",
      "KeyW",
      "KeyS",
      "KeyH",
      "KeyR",
      "KeyM",
      "Enter",
      "Escape",
    ]);

    const carSprite = document.createElement("canvas");
    carSprite.width = 64;
    carSprite.height = 112;
    const carContext = carSprite.getContext("2d");

    if (carContext) {
      carContext.fillStyle = "rgba(0, 0, 0, 0.28)";
      carContext.beginPath();
      carContext.ellipse(32, 58, 25, 49, 0, 0, Math.PI * 2);
      carContext.fill();

      carContext.fillStyle = "#111827";
      carContext.fillRect(8, 22, 8, 20);
      carContext.fillRect(48, 22, 8, 20);
      carContext.fillRect(8, 70, 8, 20);
      carContext.fillRect(48, 70, 8, 20);

      carContext.fillStyle = "#d62020";
      carContext.beginPath();
      carContext.moveTo(18, 8);
      carContext.quadraticCurveTo(32, 2, 46, 8);
      carContext.lineTo(52, 24);
      carContext.lineTo(54, 88);
      carContext.quadraticCurveTo(52, 104, 42, 108);
      carContext.lineTo(22, 108);
      carContext.quadraticCurveTo(12, 104, 10, 88);
      carContext.lineTo(12, 24);
      carContext.closePath();
      carContext.fill();

      carContext.fillStyle = "#ef4444";
      carContext.beginPath();
      carContext.moveTo(19, 10);
      carContext.quadraticCurveTo(32, 5, 45, 10);
      carContext.lineTo(49, 25);
      carContext.lineTo(15, 25);
      carContext.closePath();
      carContext.fill();

      carContext.fillStyle = "#1f2937";
      carContext.beginPath();
      carContext.moveTo(20, 31);
      carContext.lineTo(44, 31);
      carContext.lineTo(48, 50);
      carContext.lineTo(16, 50);
      carContext.closePath();
      carContext.fill();

      carContext.fillStyle = "#93c5fd";
      carContext.beginPath();
      carContext.moveTo(22, 34);
      carContext.lineTo(42, 34);
      carContext.lineTo(45, 47);
      carContext.lineTo(19, 47);
      carContext.closePath();
      carContext.fill();

      carContext.fillStyle = "#1f2937";
      carContext.beginPath();
      carContext.moveTo(17, 67);
      carContext.lineTo(47, 67);
      carContext.lineTo(44, 85);
      carContext.lineTo(20, 85);
      carContext.closePath();
      carContext.fill();

      carContext.fillStyle = "#93c5fd";
      carContext.beginPath();
      carContext.moveTo(20, 70);
      carContext.lineTo(44, 70);
      carContext.lineTo(42, 82);
      carContext.lineTo(22, 82);
      carContext.closePath();
      carContext.fill();

      carContext.fillStyle = "#991b1b";
      carContext.fillRect(17, 88, 30, 3);
      carContext.fillRect(18, 96, 28, 2);

      carContext.fillStyle = "#fef3c7";
      carContext.fillRect(15, 100, 10, 5);
      carContext.fillRect(39, 100, 10, 5);
      carContext.fillStyle = "#ffffff";
      carContext.fillRect(17, 101, 6, 2);
      carContext.fillRect(41, 101, 6, 2);

      carContext.fillStyle = "#7f1d1d";
      carContext.fillRect(15, 10, 9, 5);
      carContext.fillRect(40, 10, 9, 5);
      carContext.fillStyle = "#fecaca";
      carContext.fillRect(17, 11, 5, 2);
      carContext.fillRect(42, 11, 5, 2);

      carContext.fillStyle = "#111827";
      carContext.fillRect(6, 40, 7, 10);
      carContext.fillRect(51, 40, 7, 10);
      carContext.fillStyle = "#374151";
      carContext.fillRect(7, 42, 5, 6);
      carContext.fillRect(52, 42, 5, 6);

      carContext.strokeStyle = "rgba(255, 255, 255, 0.45)";
      carContext.lineWidth = 1;
      carContext.beginPath();
      carContext.moveTo(22, 12);
      carContext.lineTo(18, 23);
      carContext.moveTo(42, 12);
      carContext.lineTo(46, 23);
      carContext.stroke();
    }

    const createVehicleSprite = (type) => {
      const sprite = document.createElement("canvas");
      sprite.width = 64;
      sprite.height = 112;
      const vehicleContext = sprite.getContext("2d");
      if (!vehicleContext) {
        return sprite;
      }

      const styles = {
        taxi: { body: "#facc15", shade: "#eab308", stripe: "#111827", window: "#93c5fd" },
        van: { body: "#16a34a", shade: "#22c55e", stripe: "#f97316", window: "#bae6fd" },
        truck: { body: "#ea580c", shade: "#f97316", stripe: "#111827", window: "#7dd3fc" },
      };
      const style = styles[type];
      const isTruck = type === "truck";
      const isVan = type === "van";
      const left = isTruck ? 9 : isVan ? 10 : 12;
      const right = isTruck ? 55 : isVan ? 54 : 52;
      const top = isTruck ? 2 : isVan ? 6 : 8;

      vehicleContext.fillStyle = "rgba(0, 0, 0, 0.28)";
      vehicleContext.beginPath();
      vehicleContext.ellipse(32, 58, 25, 49, 0, 0, Math.PI * 2);
      vehicleContext.fill();

      vehicleContext.fillStyle = "#111827";
      vehicleContext.fillRect(8, 22, 8, 20);
      vehicleContext.fillRect(48, 22, 8, 20);
      vehicleContext.fillRect(8, 70, 8, 20);
      vehicleContext.fillRect(48, 70, 8, 20);

      vehicleContext.fillStyle = style.body;
      vehicleContext.beginPath();
      vehicleContext.moveTo(left + 6, top);
      vehicleContext.quadraticCurveTo(32, top - 5, right - 6, top);
      vehicleContext.lineTo(right, isTruck ? 24 : 25);
      vehicleContext.lineTo(right + 2, 87);
      vehicleContext.quadraticCurveTo(right, 104, right - 10, 108);
      vehicleContext.lineTo(left + 10, 108);
      vehicleContext.quadraticCurveTo(left, 104, left - 2, 87);
      vehicleContext.lineTo(left, isTruck ? 24 : 25);
      vehicleContext.closePath();
      vehicleContext.fill();

      vehicleContext.fillStyle = style.shade;
      vehicleContext.beginPath();
      vehicleContext.moveTo(left + 7, top + 2);
      vehicleContext.quadraticCurveTo(32, top - 3, right - 7, top + 2);
      vehicleContext.lineTo(right - 3, 25);
      vehicleContext.lineTo(left + 3, 25);
      vehicleContext.closePath();
      vehicleContext.fill();

      vehicleContext.fillStyle = "#1f2937";
      vehicleContext.fillRect(20, isTruck ? 29 : 31, 24, 19);
      vehicleContext.fillStyle = style.window;
      vehicleContext.fillRect(22, isTruck ? 32 : 34, 20, 13);
      vehicleContext.fillStyle = "#1f2937";
      vehicleContext.fillRect(17, 67, 30, 18);
      vehicleContext.fillStyle = style.window;
      vehicleContext.fillRect(20, 70, 24, 12);

      vehicleContext.fillStyle = style.stripe;
      if (type === "taxi") {
        for (let y = 55; y <= 71; y += 8) {
          vehicleContext.fillRect(13, y, 38, 4);
        }
      } else if (type === "van") {
        vehicleContext.fillRect(12, 56, 40, 5);
        vehicleContext.fillRect(12, 65, 40, 2);
        vehicleContext.fillRect(12, 74, 40, 2);
      } else {
        vehicleContext.fillRect(11, 52, 42, 7);
        vehicleContext.fillRect(11, 63, 42, 3);
        vehicleContext.fillRect(11, 70, 42, 3);
      }

      vehicleContext.fillStyle = "#fef3c7";
      vehicleContext.fillRect(15, 100, 10, 5);
      vehicleContext.fillRect(39, 100, 10, 5);
      vehicleContext.fillStyle = "#7f1d1d";
      vehicleContext.fillRect(15, 10, 9, 5);
      vehicleContext.fillRect(40, 10, 9, 5);
      vehicleContext.fillStyle = "#fecaca";
      vehicleContext.fillRect(17, 11, 5, 2);
      vehicleContext.fillRect(42, 11, 5, 2);

      vehicleContext.fillStyle = "#111827";
      vehicleContext.fillRect(6, 40, 7, 10);
      vehicleContext.fillRect(51, 40, 7, 10);

      if (type === "taxi") {
        vehicleContext.fillStyle = "#111827";
        vehicleContext.fillRect(27, 5, 10, 5);
        vehicleContext.fillStyle = "#ffffff";
        vehicleContext.font = "bold 5px sans-serif";
        vehicleContext.fillText("TAXI", 28, 9);
      }
      if (type === "truck") {
        vehicleContext.fillStyle = "#fef3c7";
        vehicleContext.fillRect(16, 91, 32, 2);
        vehicleContext.fillRect(16, 96, 32, 2);
      }
      return sprite;
    };

    const carSprites = {
      taxi: createVehicleSprite("taxi"),
      sedan: carSprite,
      van: createVehicleSprite("van"),
      truck: createVehicleSprite("truck"),
    };
    const createObstacleSprite = (type) => {
      const sprite = document.createElement("canvas");
      sprite.width = 96;
      sprite.height = type === "barrier" ? 40 : 70;
      const obstacleContext = sprite.getContext("2d");
      if (!obstacleContext) {
        return sprite;
      }

      obstacleContext.fillStyle = "rgba(0, 0, 0, 0.28)";
      obstacleContext.beginPath();
      obstacleContext.ellipse(48, sprite.height / 2, 45, sprite.height / 2 - 2, 0, 0, Math.PI * 2);
      obstacleContext.fill();

      if (type === "barrier") {
        obstacleContext.fillStyle = "#f97316";
        obstacleContext.fillRect(2, 8, 92, 24);
        obstacleContext.fillStyle = "#ffffff";
        for (let x = 4; x < 90; x += 18) {
          obstacleContext.save();
          obstacleContext.translate(x, 8);
          obstacleContext.rotate(-0.55);
          obstacleContext.fillRect(0, 0, 8, 28);
          obstacleContext.restore();
        }
        obstacleContext.fillStyle = "#111827";
        obstacleContext.fillRect(0, 6, 96, 4);
        obstacleContext.fillRect(0, 30, 96, 4);
      } else if (type === "rolling") {
        obstacleContext.fillStyle = "#facc15";
        obstacleContext.beginPath();
        obstacleContext.arc(48, 42, 15, 0, Math.PI * 2);
        obstacleContext.fill();
        obstacleContext.fillStyle = "#111827";
        obstacleContext.beginPath();
        obstacleContext.arc(48, 42, 7, 0, Math.PI * 2);
        obstacleContext.fill();
        obstacleContext.fillStyle = "#ffffff";
        obstacleContext.fillRect(47, 28, 2, 28);
        obstacleContext.fillRect(34, 41, 28, 2);
      } else {
        const coneColor = type === "drifting" ? "#38bdf8" : "#f97316";
        for (let cone = 0; cone < 3; cone += 1) {
          const x = 20 + cone * 28;
          obstacleContext.fillStyle = "#ffffff";
          obstacleContext.fillRect(x - 8, 58, 16, 5);
          obstacleContext.fillStyle = coneColor;
          obstacleContext.beginPath();
          obstacleContext.moveTo(x, 15);
          obstacleContext.lineTo(x - 9, 58);
          obstacleContext.lineTo(x + 9, 58);
          obstacleContext.closePath();
          obstacleContext.fill();
          obstacleContext.fillStyle = "#ffffff";
          obstacleContext.fillRect(x - 5, 38, 10, 5);
        }
        if (type === "drifting") {
          obstacleContext.fillStyle = "#facc15";
          obstacleContext.fillRect(10, 5, 76, 4);
          obstacleContext.fillRect(10, 5, 4, 12);
          obstacleContext.fillRect(82, 5, 4, 12);
        }
      }
      return sprite;
    };

    const obstacleSprites = {
      barrier: createObstacleSprite("barrier"),
      cone: createObstacleSprite("cone"),
      drifting: createObstacleSprite("drifting"),
      rolling: createObstacleSprite("rolling"),
    };
    const getAlphaMask = (sprite) => {
      const spriteContext = sprite.getContext("2d");
      if (!spriteContext) {
        return null;
      }
      return spriteContext.getImageData(0, 0, sprite.width, sprite.height).data;
    };
    const alphaMasks = {
      taxi: getAlphaMask(carSprites.taxi),
      sedan: getAlphaMask(carSprites.sedan),
      van: getAlphaMask(carSprites.van),
      truck: getAlphaMask(carSprites.truck),
    };
    const obstacleMasks = {
      barrier: getAlphaMask(obstacleSprites.barrier),
      cone: getAlphaMask(obstacleSprites.cone),
      drifting: getAlphaMask(obstacleSprites.drifting),
      rolling: getAlphaMask(obstacleSprites.rolling),
    };
    const laneConfigs = [
      { lane: 0, interval: 3.8, type: "taxi", speed: 52, nextSpawnAt: 3.8 },
      { lane: 1, interval: 4.4, type: "van", speed: 46, nextSpawnAt: 4.4 },
      { lane: 2, interval: 5.0, type: "sedan", speed: 58, nextSpawnAt: 5.0 },
      { lane: 3, interval: 5.6, type: "truck", speed: 42, nextSpawnAt: 5.6 },
    ];
    const levelTimes = [45, 42, 39, 60];
    const levelConfigs = [
      { intervalScale: 0.78, speedScale: 1.08, finishDistance: 1000 },
      { intervalScale: 0.68, speedScale: 1.18, finishDistance: 1200 },
      { intervalScale: 0.58, speedScale: 1.32, finishDistance: 1400 },
      { intervalScale: 0.46, speedScale: 1.62, finishDistance: 2200 },
    ];
    const baseIntervals = [3.8, 4.4, 5.0, 5.6];
    const baseSpeeds = [52, 46, 58, 42];
    const traffic = [];
    const obstacles = [];
    let obstaclePointer = 0;
    let obstacleNextAt = 9;
    const spawnY = -80;
    const minimumSpacing = 150;

    const chooseWeightedPattern = () => {
      const random = Math.random();
      if (random < 0.45) {
        return "clusters";
      }
      if (random < 0.8) {
        return "staggered";
      }
      return "zigzag";
    };

    const canSpawnInLane = (lane, spawnPosition = spawnY) => {
      const trafficBlocked = traffic.some(
        (vehicle) =>
          vehicle.lane === lane &&
          Math.abs(vehicle.y - spawnPosition) < minimumSpacing,
      );
      const obstacleBlocked = obstacles.some(
        (obstacle) =>
          obstacle.lane === lane &&
          Math.abs(obstacle.y - spawnPosition) < minimumSpacing,
      );
      return !trafficBlocked && !obstacleBlocked;
    };

    const canLaneChange = (vehicle, targetLane) =>
      targetLane >= 0 &&
      targetLane < 4 &&
      !traffic.some(
        (other) =>
          other !== vehicle &&
          Math.abs(other.lane - targetLane) < 0.45 &&
          Math.abs(other.y - vehicle.y) < 180,
      );

    const updateObstacles = (deltaTime) => {
      for (let index = obstacles.length - 1; index >= 0; index -= 1) {
        const obstacle = obstacles[index];
        obstacle.y += obstacle.speed * deltaTime;
        if (obstacle.y > cssHeight + 120) {
          obstacles.splice(index, 1);
        }
      }
      if (elapsedTime < obstacleNextAt) {
        return;
      }
      const obstacleTypes = ["barrier", "cone", "drifting", "rolling"];
      const type =
        currentLevel === 4
          ? "barrier"
          : obstacleTypes[obstaclePointer % obstacleTypes.length];
      const lane = obstaclePointer % 4;
      obstaclePointer += 1;
      obstacles.push({
        type,
        sprite: obstacleSprites[type],
        lane,
        y: spawnY,
        speed: type === "barrier" ? 46 : type === "rolling" ? 58 : 42,
        driftStart: elapsedTime,
      });
      obstacleNextAt =
        elapsedTime +
        (currentLevel === 4 ? 5.5 : currentLevel === 3 ? 7 : 8.5);
    };
    let finishLineDistance = 1000;

    const updateLevelCards = () => {
      levelCards.forEach((card, index) => {
        const level = index + 1;
        const unlocked = level <= unlockedLevel;
        card.classList.toggle("locked", !unlocked);
        card.classList.toggle("selected", level === selectedLevel);
        card.setAttribute("aria-disabled", unlocked ? "false" : "true");
        card.setAttribute(
          "aria-label",
          `Level ${level}, ${unlocked ? "unlocked" : "locked"}`,
        );
        const status = card.querySelector(".level-status");
        if (status) {
          status.textContent = unlocked ? "Unlocked" : "Locked";
        }
        const best = card.querySelector(".level-best");
        if (best) {
          best.textContent = `Best: ${bestScores[index]}`;
        }
      });
    };
    updateLevelCards();

    const saveUnlockedLevel = () => {
      try {
        window.localStorage.setItem(
          "trafficDashUnlockedLevel",
          String(unlockedLevel),
        );
      } catch (error) {
        console.warn("Unable to save level unlocks.", error);
      }
    };

    const saveBestScore = () => {
      if (score <= bestScores[currentLevel - 1]) {
        return;
      }
      bestScores[currentLevel - 1] = score;
      try {
        window.localStorage.setItem(
          "trafficDashBestScores",
          JSON.stringify(bestScores),
        );
      } catch (error) {
        console.warn("Unable to save best scores.", error);
      }
      updateLevelCards();
    };

    const resetSavedProgress = () => {
      try {
        window.localStorage.removeItem("trafficDashUnlockedLevel");
        window.localStorage.removeItem("trafficDashBestScores");
      } catch (error) {
        console.warn("Unable to reset saved progress.", error);
      }
      unlockedLevel = 1;
      bestScores = [0, 0, 0, 0];
      selectedLevel = 1;
      updateLevelCards();
      levelCards[0].focus();
    };

    const showMenu = () => {
      gameState = "MENU";
      pauseState = "RUNNING";
      pauseMenu.classList.add("hidden");
      mainMenu.classList.remove("hidden");
      mainMenu.setAttribute("aria-hidden", "false");
      selectedLevel = Math.min(currentLevel, unlockedLevel);
      updateLevelCards();
      levelCards[selectedLevel - 1].focus();
      triggerScreenTransition();
    };

    const triggerScreenTransition = () => {
      screenTransition.classList.remove("active");
      void screenTransition.offsetWidth;
      screenTransition.classList.add("active");
      window.setTimeout(
        () => screenTransition.classList.remove("active"),
        380,
      );
    };

    const showPauseMenu = () => {
      if (gameState !== "PLAYING") {
        return;
      }
      pauseState = "PAUSED";
      selectedPauseAction = 0;
      pauseMenu.classList.remove("hidden");
      pauseMenu.setAttribute("aria-hidden", "false");
      pauseButtons[0].focus();
    };

    const hidePauseMenu = () => {
      pauseState = "RUNNING";
      pauseMenu.classList.add("hidden");
      pauseMenu.setAttribute("aria-hidden", "true");
      canvas.focus();
    };

    const applyLevelConfig = () => {
      const config = levelConfigs[currentLevel - 1];
      finishLineDistance = config.finishDistance;
      laneConfigs.forEach((laneConfig, index) => {
        laneConfig.interval = baseIntervals[index] * config.intervalScale;
        laneConfig.speed = baseSpeeds[index] * config.speedScale;
      });
    };

    const resetLevel = () => {
      elapsedTime = 0;
      previousTime = performance.now();
      carCenterX = 0;
      steeringVelocity = 0;
      speed = 48;
      roadTravelPosition = 0;
      hasInitializedTravel = false;
      lanePointer = 0;
      invulnerability = 0;
      hasUsedInvulnerability = false;
      distanceMeters = 0;
      lastMeterFloor = 0;
      score = 0;
      gameState = "PLAYING";
      pauseState = "RUNNING";
      traffic.length = 0;
      obstacles.length = 0;
      obstaclePointer = 0;
      obstacleNextAt = 9;
      pressedKeys.clear();
      laneConfigs.forEach((config) => {
        config.nextSpawnAt = config.interval;
      });
      distanceProgress.value = 0;
      particles.length = 0;
      popups.length = 0;
      shake = 0;
      collisionCooldown = 0;
    };

    const startLevel = (level) => {
      if (level > unlockedLevel) {
        return;
      }
      currentLevel = level;
      levelPattern = chooseWeightedPattern();
      levelTimeRemaining = levelTimes[level - 1];
      applyLevelConfig();
      resetLevel();
      levelTimeRemaining = levelTimes[currentLevel - 1];
      level3Ramp = 0;
      breathingUntil = 0;
      gameState = "PLAYING";
      mainMenu.classList.add("hidden");
      mainMenu.setAttribute("aria-hidden", "true");
      canvas.focus();
      triggerScreenTransition();
    };

    const updateTraffic = (
      deltaTime,
      carY,
      currentLane,
      carCenterX,
    ) => {
      for (let index = traffic.length - 1; index >= 0; index -= 1) {
        const vehicle = traffic[index];
        const previousY = vehicle.y;
        vehicle.y += vehicle.speed * deltaTime;
        if (vehicle.laneChange && vehicle.targetLane !== null) {
          if (vehicle.signalTimer < 0.8) {
            vehicle.signalTimer += deltaTime;
          } else if (canLaneChange(vehicle, vehicle.targetLane)) {
            const laneDelta =
              (vehicle.targetLane - vehicle.lane) *
              Math.min(1, deltaTime * 2.4);
            vehicle.lane += laneDelta;
            if (Math.abs(vehicle.targetLane - vehicle.lane) < 0.04) {
              vehicle.lane = vehicle.targetLane;
              vehicle.laneChange = false;
              vehicle.targetLane = null;
            }
          }
        }
        if (
          !vehicle.passed &&
          vehicle.lane === currentLane &&
          (
            (!vehicle.fastCar &&
              previousY <= carY + 56 &&
              vehicle.y > carY + 56) ||
            (vehicle.fastCar &&
              previousY >= carY - 56 &&
              vehicle.y < carY - 56)
          )
        ) {
          vehicle.passed = true;
          score += 50;
          popups.push({
            x: carCenterX,
            y: carY - 70,
            text: "+50 PASSED",
            life: 1,
          });
        }
        const verticalOverlap = Math.abs(vehicle.y - carY) < 70;
        const trafficDistance =
          distanceMeters + (carY - vehicle.y) * 0.35;
        const trafficGeometry = roadGeometryAt(trafficDistance);
        const trafficX =
          trafficGeometry.left +
          trafficGeometry.width * (vehicle.lane + 0.5) / 4;
        const horizontalGap = Math.abs(carCenterX - trafficX);
        if (
          verticalOverlap &&
          horizontalGap > 38 &&
          horizontalGap < 95 &&
          !vehicle.nearMiss
        ) {
          vehicle.nearMiss = true;
          score += 50;
          popups.push({
            x: carCenterX,
            y: carY - 90,
            text: "+50 NEAR MISS",
            life: 1,
          });
        }
        if (traffic[index].y > cssHeight + 150 || traffic[index].y < -150) {
          traffic.splice(index, 1);
        }
      }

      let dueConfig = null;
      for (let offset = 0; offset < laneConfigs.length; offset += 1) {
        const index = (lanePointer + offset) % laneConfigs.length;
        const config = laneConfigs[index];
        if (elapsedTime >= config.nextSpawnAt) {
          dueConfig = config;
          lanePointer = (index + 1) % laneConfigs.length;
          break;
        }
      }

      if (!dueConfig) {
        return;
      }

      const mixedSpeed =
        dueConfig.speed * (0.78 + Math.random() * 0.55);
      const isFastCar = mixedSpeed > dueConfig.speed * 1.18;
      const fastCarSpawnPosition = cssHeight + 90;
      const primarySpawnPosition = isFastCar
        ? fastCarSpawnPosition
        : spawnY;
      if (!canSpawnInLane(dueConfig.lane, primarySpawnPosition)) {
        dueConfig.nextSpawnAt = elapsedTime + 0.25;
        return;
      }

      const laneChange = Math.random() < 0.22;
      const laneDirection = Math.random() < 0.5 ? -1 : 1;
      let targetLane = dueConfig.lane + laneDirection;
      if (targetLane < 0 || targetLane > 3) {
        targetLane = dueConfig.lane - laneDirection;
      }
      const laneChangePossible =
        laneChange &&
        targetLane >= 0 &&
        targetLane < 4 &&
        canSpawnInLane(targetLane, primarySpawnPosition);

      traffic.push({
        sprite: carSprites[dueConfig.type],
        type: dueConfig.type,
        lane: dueConfig.lane,
        y: isFastCar ? fastCarSpawnPosition : spawnY,
        speed: isFastCar ? -mixedSpeed * 1.35 : mixedSpeed,
        passed: false,
        laneChange: laneChangePossible,
        targetLane: laneChangePossible ? targetLane : null,
        signalTimer: 0,
        fastCar: isFastCar,
        rearWarning: isFastCar,
        nearMiss: false,
      });
      levelPattern = chooseWeightedPattern();
      if (levelPattern === "clusters") {
        const clusterOffset = traffic.length % 2 === 0 ? 120 : 190;
        traffic.push({
          sprite: carSprites[dueConfig.type],
          type: dueConfig.type,
          lane: dueConfig.lane,
          y: spawnY - clusterOffset,
          speed: mixedSpeed * 0.96,
          passed: false,
          nearMiss: false,
        });
      } else if (levelPattern === "staggered") {
        const staggeredLane = (dueConfig.lane + 1) % 4;
        traffic.push({
          sprite: carSprites[dueConfig.type],
          type: dueConfig.type,
          lane: staggeredLane,
          y: spawnY - 95,
          speed: mixedSpeed * 0.92,
          passed: false,
          nearMiss: false,
        });
      } else if (levelPattern === "zigzag") {
        const zigzagLane = (dueConfig.lane + 1) % 4;
        traffic.push({
          sprite: carSprites[dueConfig.type],
          type: dueConfig.type,
          lane: zigzagLane,
          y: spawnY - 145,
          speed: mixedSpeed * 1.08,
          passed: false,
          nearMiss: false,
        });
      }
      dueConfig.nextSpawnAt = elapsedTime + dueConfig.interval;
    };

    const spawnCrashParticles = (x, y) => {
      for (let index = 0; index < 26; index += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speedValue = 45 + Math.random() * 95;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speedValue,
          vy: Math.sin(angle) * speedValue,
          life: 0.45 + Math.random() * 0.35,
          size: 2 + Math.random() * 4,
          color: Math.random() < 0.5 ? "#facc15" : "#ef4444",
        });
      }
    };

    const updateEffects = (deltaTime) => {
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.x += particle.vx * deltaTime;
        particle.y += particle.vy * deltaTime;
        particle.vy += 90 * deltaTime;
        particle.life -= deltaTime;
        if (particle.life <= 0) {
          particles.splice(index, 1);
        }
      }
      for (let index = popups.length - 1; index >= 0; index -= 1) {
        const popup = popups[index];
        popup.y -= 38 * deltaTime;
        popup.life -= deltaTime;
        if (popup.life <= 0) {
          popups.splice(index, 1);
        }
      }
    };

    const drawEffects = () => {
      particles.forEach((particle) => {
        context.globalAlpha = Math.min(1, particle.life * 2);
        context.fillStyle = particle.color;
        context.fillRect(
          particle.x,
          particle.y,
          particle.size,
          particle.size,
        );
      });
      context.globalAlpha = 1;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = "800 14px sans-serif";
      popups.forEach((popup) => {
        context.globalAlpha = Math.min(1, popup.life * 2);
        context.fillStyle = "#facc15";
        context.fillText(popup.text, popup.x, popup.y);
      });
      context.globalAlpha = 1;
    };

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      cssWidth = Math.max(1, bounds.width);
      cssHeight = Math.max(1, bounds.height);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const roadCenterAt = (distance) => {
      const width = roadWidthAt(distance);
      const minCenter = width / 2 + 20;
      const maxCenter = cssWidth - width / 2 - 20;
      const shiftScale =
        currentLevel === 4 ? 0.24 : currentLevel === 3 ? 0.18 : 0.12;
      const secondShiftScale =
        currentLevel === 4 ? 0.09 : currentLevel === 3 ? 0.07 : 0.04;
      const shiftFrequency =
        currentLevel === 4 ? 0.0032 : currentLevel === 3 ? 0.0027 : 0.0021;
      const target =
        cssWidth / 2 +
        Math.sin(distance * shiftFrequency) * cssWidth * shiftScale +
        Math.sin(distance * shiftFrequency * 0.34 + 1.2) *
          cssWidth *
          secondShiftScale;
      return Math.max(minCenter, Math.min(maxCenter, target));
    };

    const roadWidthAt = (distance) => {
      if (currentLevel === 4) {
        const target =
          292.5 + Math.sin(distance * 0.0026 + 0.8) * 22.5;
        const availableWidth = Math.max(180, cssWidth - 40);
        const minimumWidth = Math.min(270, availableWidth);
        const maximumWidth = Math.min(315, availableWidth);
        return Math.max(minimumWidth, Math.min(maximumWidth, target));
      }
      const target = 315 + Math.sin(distance * 0.0013 + 0.8) * 45;
      const availableWidth = Math.max(180, cssWidth - 40);
      const minimumWidth = Math.min(270, availableWidth);
      const maximumWidth = Math.min(360, availableWidth);
      return Math.max(minimumWidth, Math.min(maximumWidth, target));
    };

    const roadGeometryAt = (distance) => {
      const center = roadCenterAt(distance);
      const width = roadWidthAt(distance);
      return {
        center,
        width,
        left: center - width / 2,
        right: center + width / 2,
      };
    };

    const updateControls = (deltaTime) => {
      const steerInput =
        (pressedKeys.has("ArrowRight") || pressedKeys.has("KeyD") ? 1 : 0) -
        (pressedKeys.has("ArrowLeft") || pressedKeys.has("KeyA") ? 1 : 0);
      const accelerate =
        pressedKeys.has("ArrowUp") || pressedKeys.has("KeyW");
      const brake =
        pressedKeys.has("ArrowDown") || pressedKeys.has("KeyS");

      steeringVelocity += steerInput * 360 * deltaTime;
      if (steerInput === 0) {
        steeringVelocity *= Math.exp(-5 * deltaTime);
      }
      steeringVelocity = Math.max(-180, Math.min(180, steeringVelocity));

      if (accelerate) {
        speed += 55 * deltaTime;
      } else if (brake) {
        speed -= 80 * deltaTime;
      } else {
        speed += (48 - speed) * Math.min(1, 18 * deltaTime);
      }
      speed = Math.max(0, Math.min(120, speed));
    };

    const getRotatedBounds = (centerX, centerY, tilt) => {
      const cos = Math.cos(tilt);
      const sin = Math.sin(tilt);
      const corners = [
        [-32, -56],
        [32, -56],
        [32, 56],
        [-32, 56],
      ];
      const points = corners.map(([x, y]) => ({
        x: centerX + x * cos - y * sin,
        y: centerY + x * sin + y * cos,
      }));
      return {
        left: Math.min(...points.map((point) => point.x)),
        right: Math.max(...points.map((point) => point.x)),
        top: Math.min(...points.map((point) => point.y)),
        bottom: Math.max(...points.map((point) => point.y)),
      };
    };

    const boxesOverlap = (a, b) =>
      a.left < b.right &&
      a.right > b.left &&
      a.top < b.bottom &&
      a.bottom > b.top;

    const alphaAt = (mask, x, y, width, height) => {
      if (!mask || x < 0 || y < 0 || x >= width || y >= height) {
        return 0;
      }
      return mask[(y * width + x) * 4 + 3];
    };

    const pixelMaskOverlap = (
      carBox,
      trafficBox,
      carCenterX,
      carY,
      tilt,
      trafficX,
      trafficY,
      trafficMask,
      trafficWidth,
      trafficHeight,
      collectPoints,
    ) => {
      const overlapPoints = [];
      const left = Math.max(carBox.left, trafficBox.left);
      const right = Math.min(carBox.right, trafficBox.right);
      const top = Math.max(carBox.top, trafficBox.top);
      const bottom = Math.min(carBox.bottom, trafficBox.bottom);
      const cos = Math.cos(-tilt);
      const sin = Math.sin(-tilt);

      for (let y = Math.floor(top); y < bottom; y += 2) {
        for (let x = Math.floor(left); x < right; x += 2) {
          const dx = x - carCenterX;
          const dy = y - carY;
          const carLocalX = Math.floor(dx * cos - dy * sin + 32);
          const carLocalY = Math.floor(dx * sin + dy * cos + 56);
          const trafficLocalX = Math.floor(x - trafficX + trafficWidth / 2);
          const trafficLocalY = Math.floor(y - trafficY + trafficHeight / 2);

          if (
            alphaAt(alphaMasks.sedan, carLocalX, carLocalY, 64, 112) >= 80 &&
            alphaAt(
              trafficMask,
              trafficLocalX,
              trafficLocalY,
              trafficWidth,
              trafficHeight,
            ) >= 80
          ) {
            if (collectPoints) {
              overlapPoints.push({ x, y });
            }
            return collectPoints ? overlapPoints : true;
          }
        }
      }
      return collectPoints ? overlapPoints : false;
    };

    const checkCollisions = (carY, tilt) => {
      const carBox = getRotatedBounds(carCenterX, carY, tilt);
      const collisions = [];
      const overlapPoints = [];

      const addCollision = (target, targetMask, targetWidth, targetHeight) => {
        const targetBox = {
          left: target.x - targetWidth / 2,
          right: target.x + targetWidth / 2,
          top: target.y - targetHeight / 2,
          bottom: target.y + targetHeight / 2,
        };
        if (!boxesOverlap(carBox, targetBox)) {
          return;
        }
        const points = pixelMaskOverlap(
          carBox,
          targetBox,
          carCenterX,
          carY,
          tilt,
          target.x,
          target.y,
          targetMask,
          targetWidth,
          targetHeight,
          debugMode,
        );
        if (debugMode && points.length > 0) {
          overlapPoints.push(...points);
        }
        if (debugMode ? points.length > 0 : points === true) {
          collisions.push(target);
        }
      };

      traffic.forEach((vehicle) => {
        const trafficDistance =
          distanceMeters + (cssHeight * 0.68 - vehicle.y) * 0.35;
        const trafficGeometry = roadGeometryAt(trafficDistance);
        const trafficX =
          trafficGeometry.left +
          trafficGeometry.width * (vehicle.lane + 0.5) / 4;
        const trafficBox = {
          left: trafficX - 32,
          right: trafficX + 32,
          top: vehicle.y - 56,
          bottom: vehicle.y + 56,
        };
        if (!boxesOverlap(carBox, trafficBox)) {
          return;
        }
        const points = pixelMaskOverlap(
          carBox,
          trafficBox,
          carCenterX,
          carY,
          tilt,
          trafficX,
          vehicle.y,
          alphaMasks[vehicle.type],
          64,
          112,
          debugMode,
        );
        if (debugMode && points.length > 0) {
          overlapPoints.push(...points);
        }
        if (debugMode ? points.length > 0 : points === true) {
          collisions.push(vehicle);
        }
      });
      obstacles.forEach((obstacle) => {
        const obstacleDistance =
          distanceMeters + (cssHeight * 0.68 - obstacle.y) * 0.35;
        const obstacleGeometry = roadGeometryAt(obstacleDistance);
        const laneCenter =
          obstacleGeometry.left +
          obstacleGeometry.width * (obstacle.lane + 0.5) / 4;
        const drift =
          obstacle.type === "drifting"
            ? Math.sin((elapsedTime - obstacle.driftStart) * 1.5) *
              obstacleGeometry.width *
              0.16
            : 0;
        const obstacleWidth = 96;
        const obstacleHeight = obstacle.type === "barrier" ? 40 : 70;
        addCollision(
          {
            x: laneCenter + drift,
            y: obstacle.y,
            obstacle,
          },
          obstacleMasks[obstacle.type],
          obstacleWidth,
          obstacleHeight,
        );
      });
      return { carBox, collisions, overlapPoints };
    };

    const drawRoad = () => {
      context.clearRect(0, 0, cssWidth, cssHeight);
      context.save();
      context.translate(
        (Math.random() - 0.5) * shake,
        (Math.random() - 0.5) * shake,
      );

      context.fillStyle = "#4c9a50";
      context.fillRect(0, 0, cssWidth, cssHeight);

      context.fillStyle = "rgba(255, 255, 255, 0.035)";
      const grassStripeWidth = 28;
      for (let x = -grassStripeWidth; x < cssWidth; x += grassStripeWidth * 2) {
        context.fillRect(x, 0, grassStripeWidth, cssHeight);
      }

      if (speed > 75) {
        context.strokeStyle = "rgba(255, 255, 255, 0.32)";
        context.lineWidth = 2;
        for (let line = 0; line < 14; line += 1) {
          const y =
            (line * 79 + elapsedTime * speed * 2.2) % (cssHeight + 80) - 40;
          const edge = line % 2 === 0 ? 0 : cssWidth;
          context.beginPath();
          context.moveTo(edge, y);
          context.lineTo(edge + (edge === 0 ? 1 : -1) * 70, y - 40);
          context.stroke();
        }
      }

      for (let y = 20; y < cssHeight; y += 92) {
        const sceneryDistance = distanceMeters + (cssHeight * 0.68 - y) * 0.35;
        const sceneryGeometry = roadGeometryAt(sceneryDistance);
        const side = Math.floor(y / 92) % 2 === 0 ? -1 : 1;
        const x =
          side < 0
            ? sceneryGeometry.left - 42
            : sceneryGeometry.right + 42;
        context.fillStyle = "#78350f";
        context.fillRect(x - 2, y - 8, 4, 17);
        context.fillStyle = "#166534";
        context.beginPath();
        context.arc(x, y - 14, 12, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#facc15";
        context.fillRect(x - 2, y - 28, 4, 10);
      }

      const carY = cssHeight * 0.68;
      const currentGeometry = roadGeometryAt(distanceMeters);
      const roadLeft = currentGeometry.left;
      const roadRight = currentGeometry.right;
      const roadWidth = currentGeometry.width;
      const shoulderWidth = Math.max(8, Math.min(14, roadWidth * 0.025));

      const roadPoints = [];
      const shoulderPoints = [];
      for (let y = 0; y <= cssHeight; y += 12) {
        const distance = distanceMeters + (carY - y) * 0.35;
        const geometry = roadGeometryAt(distance);
        roadPoints.push({
          y,
          left: geometry.left,
          right: geometry.right,
        });
        shoulderPoints.push({
          y,
          left: geometry.left - shoulderWidth,
          right: geometry.right + shoulderWidth,
        });
      }

      const fillRoadPolygon = (points, color) => {
        context.fillStyle = color;
        context.beginPath();
        context.moveTo(points[0].left, points[0].y);
        points.forEach((point) => context.lineTo(point.left, point.y));
        for (let index = points.length - 1; index >= 0; index -= 1) {
          context.lineTo(points[index].right, points[index].y);
        }
        context.closePath();
        context.fill();
      };
      fillRoadPolygon(shoulderPoints, "#bfc1bd");
      fillRoadPolygon(roadPoints, "#45494d");

      context.fillStyle = "rgba(255, 255, 255, 0.025)";
      for (let y = 0; y < cssHeight; y += 36) {
        context.fillRect(roadLeft, y, roadWidth, 1);
      }

      context.strokeStyle = "#f8f4d7";
      context.lineWidth = 4;
      [-1, 1].forEach((side) => {
        context.beginPath();
        roadPoints.forEach((point, index) => {
          const distance = distanceMeters + (carY - point.y) * 0.35;
          const geometry = roadGeometryAt(distance);
          const x =
            side < 0
              ? geometry.left + shoulderWidth
              : geometry.right - shoulderWidth;
          if (index === 0) {
            context.moveTo(x, point.y);
          } else {
            context.lineTo(x, point.y);
          }
        });
        context.stroke();
      });

      const laneCount = 4;
      context.strokeStyle = "#f3f0dc";
      context.lineWidth = 3;
      context.setLineDash([26, 22]);
      context.lineDashOffset = roadTravelPosition * 1.9;

      for (let lane = 1; lane < laneCount; lane += 1) {
        context.beginPath();
        roadPoints.forEach((point, index) => {
          const distance =
            distanceMeters + (carY - point.y) * 0.35;
          const geometry = roadGeometryAt(distance);
          const x =
            geometry.left + geometry.width * lane / laneCount;
          if (index === 0) {
            context.moveTo(x, point.y);
          } else {
            context.lineTo(x, point.y);
          }
        });
        context.stroke();
      }

      context.setLineDash([]);
      context.lineDashOffset = 0;

      const carLaneCenter =
        currentGeometry.left + currentGeometry.width * 2.5 / laneCount;
      if (carCenterX === 0) {
        carCenterX = carLaneCenter;
      }

      const minCarX = roadLeft + shoulderWidth + 32;
      const maxCarX = roadRight - shoulderWidth - 32;
      carCenterX = Math.max(minCarX, Math.min(maxCarX, carCenterX));

      if (carCenterX <= minCarX && steeringVelocity < 0) {
        steeringVelocity = 0;
      }
      if (carCenterX >= maxCarX && steeringVelocity > 0) {
        steeringVelocity = 0;
      }

      if (!hasInitializedTravel) {
        roadTravelPosition = cssHeight * 0.55;
        hasInitializedTravel = true;
      }
      const tilt = (steeringVelocity / 180) * 0.12;
      const collisionResult = checkCollisions(carY, tilt);
      if (
        collisionResult.collisions.length > 0 &&
        collisionCooldown <= 0 &&
        gameState === "PLAYING"
      ) {
        spawnCrashParticles(carCenterX, carY);
        popups.push({
          x: carCenterX,
          y: carY - 100,
          text: "CRASH",
          life: 1,
        });
        shake = 10;
        collisionCooldown = 0.25;
      }

      context.save();
      context.translate(carCenterX, carY);
      context.rotate(tilt);
      context.globalAlpha =
        invulnerability > 0 && Math.floor(invulnerability * 8) % 2 === 0
          ? 0.25
          : 1;
      context.drawImage(carSprites.sedan, -32, -56, 64, 112);
      context.globalAlpha = 1;
      context.restore();

      traffic.forEach((vehicle) => {
        const trafficDistance =
          distanceMeters + (carY - vehicle.y) * 0.35;
        const trafficGeometry = roadGeometryAt(trafficDistance);
        const trafficX =
          trafficGeometry.left +
          trafficGeometry.width * (vehicle.lane + 0.5) / laneCount;
        context.drawImage(
          vehicle.sprite,
          trafficX - 32,
          vehicle.y - 56,
          64,
          112,
        );
        if (
          vehicle.fastCar &&
          vehicle.rearWarning &&
          Math.floor(elapsedTime * 8) % 2 === 0
        ) {
          context.fillStyle = "#facc15";
          context.beginPath();
          context.moveTo(trafficX, vehicle.y + 44);
          context.lineTo(trafficX - 7, vehicle.y + 52);
          context.lineTo(trafficX - 3, vehicle.y + 52);
          context.lineTo(trafficX - 3, vehicle.y + 60);
          context.lineTo(trafficX + 3, vehicle.y + 60);
          context.lineTo(trafficX + 3, vehicle.y + 52);
          context.lineTo(trafficX + 7, vehicle.y + 52);
          context.closePath();
          context.fill();
        }
        if (
          vehicle.laneChange &&
          vehicle.targetLane !== null &&
          vehicle.signalTimer < 0.8 &&
          Math.floor(elapsedTime * 8) % 2 === 0
        ) {
          context.fillStyle = "#facc15";
          const signalDirection =
            vehicle.targetLane > vehicle.lane ? 1 : -1;
          context.fillRect(
            trafficX + signalDirection * 25 - 3,
            vehicle.y - 38,
            6,
            12,
          );
          context.fillRect(
            trafficX + signalDirection * 25 - 3,
            vehicle.y + 26,
            6,
            12,
          );
        }
      });
      obstacles.forEach((obstacle) => {
        const obstacleDistance =
          distanceMeters + (carY - obstacle.y) * 0.35;
        const obstacleGeometry = roadGeometryAt(obstacleDistance);
        const laneCenter =
          obstacleGeometry.left +
          obstacleGeometry.width * (obstacle.lane + 0.5) / 4;
        const drift =
          obstacle.type === "drifting"
            ? Math.sin((elapsedTime - obstacle.driftStart) * 1.5) *
              obstacleGeometry.width *
              0.16
            : 0;
        const obstacleWidth = 96;
        const obstacleHeight = obstacle.type === "barrier" ? 40 : 70;
        if (obstacle.type === "rolling") {
          context.save();
          context.translate(
            laneCenter + drift,
            obstacle.y,
          );
          context.rotate(elapsedTime * 4);
          context.drawImage(
            obstacle.sprite,
            -obstacleWidth / 2,
            -obstacleHeight / 2,
            obstacleWidth,
            obstacleHeight,
          );
          context.restore();
        } else {
          context.drawImage(
            obstacle.sprite,
            laneCenter + drift - obstacleWidth / 2,
            obstacle.y - obstacleHeight / 2,
            obstacleWidth,
            obstacleHeight,
          );
        }
      });

      const upcomingObstacle = obstacles.find(
        (obstacle) => obstacle.y > -40 && obstacle.y < 220,
      );
      if (upcomingObstacle && Math.floor(elapsedTime * 6) % 2 === 0) {
        context.fillStyle = "#f59e0b";
        context.fillRect(0, 0, 18, cssHeight);
        context.fillRect(cssWidth - 18, 0, 18, cssHeight);
        obstacleWarningOutput.value = `WARNING: ${upcomingObstacle.type.toUpperCase()}`;
        obstacleWarningOutput.textContent =
          `WARNING: ${upcomingObstacle.type.toUpperCase()}`;
        obstacleWarningOutput.classList.add("warning");
      } else {
        obstacleWarningOutput.value = "OBSTACLE CLEAR";
        obstacleWarningOutput.textContent = "OBSTACLE CLEAR";
        obstacleWarningOutput.classList.remove("warning");
      }

      if (debugMode) {
        context.strokeStyle = "#facc15";
        context.lineWidth = 2;
        context.strokeRect(
          collisionResult.carBox.left,
          collisionResult.carBox.top,
          collisionResult.carBox.right - collisionResult.carBox.left,
          collisionResult.carBox.bottom - collisionResult.carBox.top,
        );
        traffic.forEach((vehicle) => {
          const trafficDistance =
            distanceMeters + (carY - vehicle.y) * 0.35;
          const trafficGeometry = roadGeometryAt(trafficDistance);
          const trafficX =
            trafficGeometry.left +
            trafficGeometry.width * (vehicle.lane + 0.5) / laneCount;
          context.strokeStyle = "#ff3b30";
          context.strokeRect(trafficX - 32, vehicle.y - 56, 64, 112);
        });
        obstacles.forEach((obstacle) => {
          const obstacleDistance =
            distanceMeters + (carY - obstacle.y) * 0.35;
          const obstacleGeometry = roadGeometryAt(obstacleDistance);
          const laneCenter =
            obstacleGeometry.left +
            obstacleGeometry.width * (obstacle.lane + 0.5) / 4;
          const drift =
            obstacle.type === "drifting"
              ? Math.sin((elapsedTime - obstacle.driftStart) * 1.5) *
                obstacleGeometry.width *
                0.16
              : 0;
          const obstacleWidth = 96;
          const obstacleHeight = obstacle.type === "barrier" ? 40 : 70;
          context.strokeStyle = "#f97316";
          context.strokeRect(
            laneCenter + drift - obstacleWidth / 2,
            obstacle.y - obstacleHeight / 2,
            obstacleWidth,
            obstacleHeight,
          );
        });
        context.fillStyle = "#22d3ee";
        collisionResult.overlapPoints.forEach((point) => {
          context.fillRect(point.x, point.y, 2, 2);
        });
      }
      const collisionText = `HITBOX: ${debugMode ? "ON" : "OFF"} PIXEL: ON COLLISION: ${
        collisionResult.collisions.length > 0 ? "YES" : "NO"
      } INVULN: ${invulnerability > 0 ? "ON" : "OFF"}`;
      collisionOutput.value = collisionText;
      collisionOutput.textContent = collisionText;
      if (
        collisionResult.collisions.length > 0 &&
        invulnerability <= 0 &&
        gameState === "PLAYING" &&
        pauseState === "RUNNING"
      ) {
        if (!hasUsedInvulnerability) {
          hasUsedInvulnerability = true;
          invulnerability = 1.5;
        } else {
          gameState = "GAME_OVER";
        }
      }

      const finishProgress = Math.min(1, distanceMeters / finishLineDistance);
      const finishLineY =
        cssHeight + 100 - finishProgress * (cssHeight + 100 - carY);
      const finishGeometry = roadGeometryAt(finishLineDistance);
      context.fillStyle = "#ffffff";
      context.fillRect(
        finishGeometry.left,
        finishLineY - 5,
        finishGeometry.width,
        10,
      );
      const checkerSize = 14;
      for (
        let x = finishGeometry.left;
        x < finishGeometry.right;
        x += checkerSize
      ) {
        for (let row = 0; row < 2; row += 1) {
          const checkerIndex = Math.floor(
            (x - finishGeometry.left) / checkerSize,
          );
          context.fillStyle =
            (checkerIndex + row) % 2 === 0 ? "#111827" : "#ffffff";
          context.fillRect(
            x,
            finishLineY - 5 + row * checkerSize / 2,
            checkerSize,
            checkerSize / 2,
          );
        }
      }

      if (gameState !== "PLAYING") {
        context.fillStyle = "rgba(17, 24, 39, 0.88)";
        context.fillRect(0, 0, cssWidth, cssHeight);
        context.fillStyle = "#ffffff";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.font = "700 32px sans-serif";
        context.fillText(
          gameState === "GAME_OVER"
            ? "GAME OVER"
            : gameState === "FINAL_VICTORY"
              ? "FINAL VICTORY"
              : "LEVEL COMPLETE",
          cssWidth / 2,
          cssHeight / 2 - 30,
        );
        context.font = "600 15px sans-serif";
        context.fillText(
          gameState === "GAME_OVER"
            ? "Enter/R reset · M/Esc menu"
            : gameState === "FINAL_VICTORY"
              ? `Total score: ${totalScore} · R replay · M/Esc menu`
              : `Score: ${score} · Enter next · R replay · M/Esc menu`,
          cssWidth / 2,
          cssHeight / 2 + 15,
        );
      }
      drawEffects();
      context.restore();
    };

    const loop = (currentTime) => {
      const deltaTime = Math.min((currentTime - previousTime) / 1000, 0.1);
      previousTime = currentTime;
      collisionCooldown = Math.max(0, collisionCooldown - deltaTime);
      shake = Math.max(0, shake - deltaTime * 28);
      updateEffects(deltaTime);
      if (gameState === "PLAYING" && pauseState === "RUNNING") {
        elapsedTime += deltaTime;
        invulnerability = Math.max(0, invulnerability - deltaTime);
        if (currentLevel === 3 && level3Ramp === 0 && elapsedTime >= 12) {
          level3Ramp = 1;
          breathingUntil = elapsedTime + 5;
          laneConfigs.forEach((config) => {
            config.interval *= 0.85;
            config.speed *= 1.12;
          });
        } else if (
          currentLevel === 3 &&
          level3Ramp === 1 &&
          elapsedTime >= 27
        ) {
          level3Ramp = 2;
          breathingUntil = elapsedTime + 5;
          laneConfigs.forEach((config) => {
            config.interval *= 0.72;
            config.speed *= 1.25;
          });
        }
        levelTimeRemaining = Math.max(0, levelTimeRemaining - deltaTime);
        updateControls(deltaTime);
        carCenterX += steeringVelocity * deltaTime;
        roadTravelPosition += speed * deltaTime;
      }
      const currentGeometry = roadGeometryAt(distanceMeters);
      const roadWidth = currentGeometry.width;
      const roadLeft = currentGeometry.left;
      const laneWidth = roadWidth / 4;
      if (carCenterX === 0) {
        carCenterX =
          currentGeometry.left + currentGeometry.width * 2.5 / 4;
      }
      const currentLane = Math.max(
        0,
        Math.min(
          3,
          Math.floor((carCenterX - roadLeft) / laneWidth),
        ),
      );
      const shoulderWidth = Math.max(
        8,
        Math.min(14, currentGeometry.width * 0.025),
      );
      const minCarX = currentGeometry.left + shoulderWidth + 32;
      const maxCarX = currentGeometry.right - shoulderWidth - 32;
      if (
        carCenterX <= minCarX + 1 ||
        carCenterX >= maxCarX - 1
      ) {
        speed = Math.max(0, speed - 45 * deltaTime);
      }
      const carY = cssHeight * 0.68;
      if (gameState === "PLAYING" && pauseState === "RUNNING") {
        if (elapsedTime >= breathingUntil) {
          updateTraffic(deltaTime, carY, currentLane, carCenterX);
          updateObstacles(deltaTime);
        }
        distanceMeters = Math.min(
          finishLineDistance,
          distanceMeters + speed * deltaTime * 0.1,
        );
      }
      const wholeMeters = Math.floor(distanceMeters);
      if (wholeMeters > lastMeterFloor) {
        score += wholeMeters - lastMeterFloor;
        lastMeterFloor = wholeMeters;
      }
      fpsElapsed += deltaTime;
      fpsFrames += 1;

      if (fpsElapsed >= 0.5) {
        const fps = Math.round(fpsFrames / fpsElapsed);
        fpsOutput.value = `FPS: ${fps}`;
        fpsOutput.textContent = `FPS: ${fps}`;
        fpsFrames = 0;
        fpsElapsed = 0;
      }

      const speedText = `SPEED: ${Math.round(speed)}`;
      speedOutput.value = speedText;
      speedOutput.textContent = speedText;
      const scoreText = `SCORE: ${score}`;
      scoreOutput.value = scoreText;
      scoreOutput.textContent = scoreText;
      const distanceText = `DISTANCE: ${Math.floor(distanceMeters)}m`;
      distanceOutput.value = distanceText;
      distanceOutput.textContent = distanceText;
      distanceProgress.value = Math.min(finishLineDistance, distanceMeters);
      const timerText = `TIME: ${Math.ceil(levelTimeRemaining)}`;
      timerOutput.value = timerText;
      timerOutput.textContent = timerText;
      timerOutput.classList.toggle("low-time", levelTimeRemaining <= 10);
      const currentRoadWidth = roadWidthAt(distanceMeters);
      let roadWarningText = "ROAD WIDTH OK";
      if (currentRoadWidth <= 285) {
        roadWarningText = "WARNING: NARROW ROAD";
      } else if (currentRoadWidth >= 345) {
        roadWarningText = "WARNING: WIDE ROAD";
      }
      roadWarningOutput.value = roadWarningText;
      roadWarningOutput.textContent = roadWarningText;
      roadWarningOutput.classList.toggle(
        "warning",
        roadWarningText !== "ROAD WIDTH OK",
      );
      if (levelTimeRemaining <= 0 && gameState === "PLAYING") {
        gameState = "GAME_OVER";
      }
      if (
        distanceMeters >= finishLineDistance &&
        gameState === "PLAYING" &&
        pauseState === "RUNNING"
      ) {
        levelScores[currentLevel - 1] = score;
        totalScore = levelScores.reduce((sum, value) => sum + value, 0);
        gameState =
          currentLevel === 4 ? "FINAL_VICTORY" : "LEVEL_COMPLETE";
        unlockedLevel = Math.max(unlockedLevel, Math.min(4, currentLevel + 1));
        saveUnlockedLevel();
        saveBestScore();
        updateLevelCards();
      }
      drawRoad();
      requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(resizeCanvas);
    window.addEventListener("keydown", (event) => {
      if (pauseState === "PAUSED") {
        if (event.code === "ArrowDown" || event.code === "ArrowRight") {
          event.preventDefault();
          selectedPauseAction =
            (selectedPauseAction + 1) % pauseButtons.length;
          pauseButtons[selectedPauseAction].focus();
          return;
        }
        if (event.code === "ArrowUp" || event.code === "ArrowLeft") {
          event.preventDefault();
          selectedPauseAction =
            (selectedPauseAction - 1 + pauseButtons.length) %
            pauseButtons.length;
          pauseButtons[selectedPauseAction].focus();
          return;
        }
        if (event.code === "Enter" && !event.repeat) {
          event.preventDefault();
          pauseButtons[selectedPauseAction].click();
          return;
        }
        if (event.code === "Escape" && !event.repeat) {
          event.preventDefault();
          hidePauseMenu();
          return;
        }
      }

      if (gameState === "MENU") {
        if (event.code === "ArrowRight" || event.code === "ArrowDown") {
          event.preventDefault();
          selectedLevel = Math.min(4, selectedLevel + 1);
          updateLevelCards();
          levelCards[selectedLevel - 1].focus();
          return;
        }
        if (event.code === "ArrowLeft" || event.code === "ArrowUp") {
          event.preventDefault();
          selectedLevel = Math.max(1, selectedLevel - 1);
          updateLevelCards();
          levelCards[selectedLevel - 1].focus();
          return;
        }
        if (event.code === "Enter" && !event.repeat) {
          event.preventDefault();
          startLevel(selectedLevel);
          return;
        }
      }

      if (controlKeys.has(event.code)) {
        event.preventDefault();
        pressedKeys.add(event.code);
      }
      if (
        (event.code === "Escape" || event.code === "KeyM") &&
        gameState !== "MENU"
      ) {
        event.preventDefault();
        if (event.code === "Escape" && gameState === "PLAYING") {
          showPauseMenu();
        } else {
          showMenu();
        }
        return;
      }
      if (event.code === "KeyH" && !event.repeat) {
        event.preventDefault();
        debugMode = !debugMode;
      }
      if (event.code === "KeyR" && gameState !== "PLAYING" && !event.repeat) {
        event.preventDefault();
        resetLevel();
      }
      if (event.code === "Enter" && gameState !== "PLAYING" && !event.repeat) {
        event.preventDefault();
        if (gameState === "FINAL_VICTORY") {
          showMenu();
        } else if (gameState === "LEVEL_COMPLETE" && currentLevel < 4) {
          startLevel(currentLevel + 1);
        } else {
          resetLevel();
        }
      }
    });
    window.addEventListener("keyup", (event) => {
      if (controlKeys.has(event.code)) {
        event.preventDefault();
        pressedKeys.delete(event.code);
      }
    });
    window.addEventListener("blur", () => {
      pressedKeys.clear();
      if (gameState === "PLAYING" && pauseState === "RUNNING") {
        showPauseMenu();
      }
    });
    pauseButtons.forEach((button, index) => {
      button.addEventListener("focus", () => {
        selectedPauseAction = index;
      });
      resetProgressButton.addEventListener("click", resetSavedProgress);
      button.addEventListener("click", () => {
        const action = button.dataset.pauseAction;
        if (action === "resume") {
          hidePauseMenu();
        } else if (action === "restart") {
          resetLevel();
          hidePauseMenu();
        } else if (action === "quit") {
          showMenu();
        }
      });
    });
    levelCards.forEach((card, index) => {
      card.addEventListener("mouseenter", () => {
        selectedLevel = index + 1;
        updateLevelCards();
      });
      card.addEventListener("click", () => {
        selectedLevel = index + 1;
        updateLevelCards();
        if (selectedLevel <= unlockedLevel) {
          startLevel(selectedLevel);
        }
      });
      card.addEventListener("focus", () => {
        selectedLevel = index + 1;
        updateLevelCards();
      });
    });
    canvas.addEventListener("click", () => {
      if (gameState !== "PLAYING") {
        resetLevel();
      }
    });
    resizeObserver.observe(canvas);
    resizeCanvas();
    requestAnimationFrame(loop);
  }
}
