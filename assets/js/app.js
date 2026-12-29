const canvas = document.querySelector("#traffic-chart");
const fpsOutput = document.querySelector("#fps-debug");

if (canvas instanceof HTMLCanvasElement && fpsOutput instanceof HTMLOutputElement) {
  const context = canvas.getContext("2d");

  if (context) {
    const values = [24, 31, 27, 38, 34, 46, 43, 56, 51, 62, 58, 71];
    let cssWidth = 0;
    let cssHeight = 0;
    let previousTime = performance.now();
    let elapsedTime = 0;
    let fpsFrames = 0;
    let fpsElapsed = 0;

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      cssWidth = Math.max(1, bounds.width);
      cssHeight = Math.max(1, bounds.height);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawChart = () => {
      context.clearRect(0, 0, cssWidth, cssHeight);

      const padding = 24;
      const chartWidth = cssWidth - padding * 2;
      const chartHeight = cssHeight - padding * 2;
      const maxValue = Math.max(...values);
      const pointGap = chartWidth / (values.length - 1);
      const phase = elapsedTime * 0.8;

      context.strokeStyle = "#d8d9f9";
      context.lineWidth = 1;
      context.beginPath();
      for (let row = 1; row < 5; row += 1) {
        const y = padding + (chartHeight / 5) * row;
        context.moveTo(padding, y);
        context.lineTo(cssWidth - padding, y);
      }
      context.stroke();

      context.strokeStyle = "#5b5bd6";
      context.lineWidth = 3;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.beginPath();

      values.forEach((value, index) => {
        const pulse = Math.sin(phase + index * 0.65) * 1.4;
        const x = padding + pointGap * index;
        const y = padding + chartHeight - ((value + pulse) / maxValue) * chartHeight;

        if (index === 0) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      });
      context.stroke();

      const highlightIndex = Math.floor((elapsedTime * 0.45) % values.length);
      const highlightValue = values[highlightIndex];
      const highlightX = padding + pointGap * highlightIndex;
      const highlightY =
        padding + chartHeight - (highlightValue / maxValue) * chartHeight;

      context.fillStyle = "#ffffff";
      context.strokeStyle = "#5b5bd6";
      context.lineWidth = 3;
      context.beginPath();
      context.arc(highlightX, highlightY, 5, 0, Math.PI * 2);
      context.fill();
      context.stroke();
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

      drawChart();
      requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);
    resizeCanvas();
    requestAnimationFrame(loop);
  }
}
