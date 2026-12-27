const markerImage = new URL("./assets/barn-marker.jpg", import.meta.url);
const mindTarget = new URL("./assets/barn-marker.mind", import.meta.url);

let targetPromise;

function getTarget(Compiler) {
  targetPromise ??= (async () => {
    const response = await fetch(mindTarget);
    if (response.ok && !response.headers.get("content-type")?.includes("text/html")) {
      return response.arrayBuffer();
    }
    const image = new Image();
    image.src = markerImage;
    await image.decode();
    const compiler = new Compiler();
    await compiler.compileImageTargets([image], () => {});
    return compiler.exportData();
  })().catch((error) => {
    targetPromise = undefined;
    throw error;
  });
  return targetPromise;
}

export async function startImageTracking(video, markerFound) {
  const { Controller, Compiler } = await import("https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image.prod.js");
  const target = await getTarget(Compiler);
  // Bound inference size independently of the camera's native resolution.
  const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
  const frame = document.createElement("canvas");
  frame.width = Math.round(video.videoWidth * scale);
  frame.height = Math.round(video.videoHeight * scale);
  if (!frame.width || !frame.height) throw new Error("相機畫面沒有尺寸");
  const context = frame.getContext("2d");
  context.drawImage(video, 0, 0, frame.width, frame.height);
  let animation;
  let stopped = false;
  let found = false;
  const controller = new Controller({
    inputWidth: frame.width,
    inputHeight: frame.height,
    maxTrack: 1,
    onUpdate: ({ type, targetIndex, worldMatrix }) => {
      if (!found && type === "updateMatrix" && targetIndex === 0 && worldMatrix) {
        found = true;
        markerFound();
      }
    },
  });
  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(animation);
    controller.stopProcessVideo();
    controller.dispose();
  }
  function drawFrame() {
    if (stopped) return;
    if (video.readyState >= 2) context.drawImage(video, 0, 0, frame.width, frame.height);
    animation = requestAnimationFrame(drawFrame);
  }
  try {
    await controller.addImageTargetsFromBuffer(target);
    controller.dummyRun(frame);
    animation = requestAnimationFrame(drawFrame);
    controller.processVideo(frame);
    return stop;
  } catch (error) {
    stop();
    throw error;
  }
}

export async function startSnapLens(canvas, stream, { apiToken, lensId, lensGroupId }) {
  const { bootstrapCameraKit, createMediaStreamSource } = await import("https://esm.sh/@snap/camera-kit@1.24.1?bundle");
  const cameraKit = await bootstrapCameraKit({ apiToken });
  const session = await cameraKit.createSession({ liveRenderTarget: canvas });
  const stop = () => { void session.destroy().catch(console.error); };
  try {
    await session.setSource(createMediaStreamSource(stream, { cameraType: "back" }));
    const lens = await cameraKit.lensRepository.loadLens(lensId, lensGroupId);
    if (!(await session.applyLens(lens))) throw new Error("Lens 無法套用");
    await session.play();
    return stop;
  } catch (error) {
    stop();
    throw error;
  }
}
