const canvas = document.querySelector("#traffic-chart");
const fpsOutput = document.querySelector("#fps-debug");

if (canvas instanceof HTMLCanvasElement && fpsOutput instanceof HTMLOutputElement) {
  const context = canvas.getContext("2d");

  if (context) {
    let cssWidth = 0;
    let cssHeight = 0;
    let previousTime = performance.now();
    let elapsedTime = 0;
    let fpsFrames = 0;
    let fpsElapsed = 0;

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

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      cssWidth = Math.max(1, bounds.width);
      cssHeight = Math.max(1, bounds.height);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawRoad = () => {
      context.clearRect(0, 0, cssWidth, cssHeight);

      context.fillStyle = "#4c9a50";
      context.fillRect(0, 0, cssWidth, cssHeight);

      context.fillStyle = "rgba(255, 255, 255, 0.035)";
      const grassStripeWidth = 28;
      for (let x = -grassStripeWidth; x < cssWidth; x += grassStripeWidth * 2) {
        context.fillRect(x, 0, grassStripeWidth, cssHeight);
      }

      const roadWidth = Math.min(cssWidth * 0.62, 520);
      const roadLeft = (cssWidth - roadWidth) / 2;
      const roadRight = roadLeft + roadWidth;
      const shoulderWidth = Math.max(8, Math.min(14, roadWidth * 0.025));

      context.fillStyle = "#bfc1bd";
      context.fillRect(
        roadLeft - shoulderWidth,
        0,
        roadWidth + shoulderWidth * 2,
        cssHeight,
      );

      context.fillStyle = "#45494d";
      context.fillRect(roadLeft, 0, roadWidth, cssHeight);

      context.fillStyle = "rgba(255, 255, 255, 0.025)";
      for (let y = 0; y < cssHeight; y += 36) {
        context.fillRect(roadLeft, y, roadWidth, 1);
      }

      context.strokeStyle = "#f8f4d7";
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(roadLeft + shoulderWidth, 0);
      context.lineTo(roadLeft + shoulderWidth, cssHeight);
      context.moveTo(roadRight - shoulderWidth, 0);
      context.lineTo(roadRight - shoulderWidth, cssHeight);
      context.stroke();

      const laneCount = 4;
      const laneWidth = roadWidth / laneCount;
      context.strokeStyle = "#f3f0dc";
      context.lineWidth = 3;
      context.setLineDash([26, 22]);
      context.lineDashOffset = elapsedTime * 90;

      for (let lane = 1; lane < laneCount; lane += 1) {
        const x = roadLeft + laneWidth * lane;
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, cssHeight);
        context.stroke();
      }

      context.setLineDash([]);
      context.lineDashOffset = 0;

      const carLaneCenter = roadLeft + laneWidth * 2.5;
      const carTravelDistance = cssHeight + 160;
      const carY =
        ((elapsedTime * 48 + cssHeight * 0.55) % carTravelDistance) - 80;

      context.drawImage(
        carSprite,
        carLaneCenter - 32,
        carY - 56,
        64,
        112,
      );
    };

    const loop = (currentTime) => {
      const deltaTime = Math.min((currentTime - previousTime) / 1000, 0.1);
      previousTime = currentTime;
      elapsedTime += deltaTime;
      fpsElapsed += deltaTime;
      fpsFrames += 1;

      if (fpsElapsed >= 0.5) {
        const fps = Math.round(fpsFrames / fpsElapsed);
        fpsOutput.value = `FPS: ${fps}`;
        fpsOutput.textContent = `FPS: ${fps}`;
        fpsFrames = 0;
        fpsElapsed = 0;
      }

      drawRoad();
      requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);
    resizeCanvas();
    requestAnimationFrame(loop);
  }
}
