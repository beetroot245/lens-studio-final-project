export async function startSnapLens(canvas, stream, config, onDetected, onError) {
  const { bootstrapCameraKit, createMediaStreamSource, Injectable } =
    await import("https://esm.sh/@snap/camera-kit@1.24.1?bundle");

  const service = {
    apiSpecId: config.apiSpecId,
    getRequestHandler(request, lens) {
      if (request.endpointId !== "marker_found" || lens.id !== config.lensId) return undefined;
      const id = request.parameters.building_id;
      return (reply) => {
        const recognized = id === "A" || id === "B";
        reply({ status: recognized ? "success" : "badRequest", metadata: {}, body: new ArrayBuffer(0) });
        if (recognized) queueMicrotask(() => onDetected(id));
      };
    },
  };

  const cameraKit = await bootstrapCameraKit(
    { apiToken: config.apiToken },
    (container) => container.provides(Injectable("remoteApiServices", () => [service])),
  );

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    void cameraKit.destroy().catch(console.warn);
  }
  try {
    const session = await cameraKit.createSession({ liveRenderTarget: canvas });
    session.events.addEventListener("error", ({ detail }) => {
      if (!disposed) onError(detail.error);
    });
    const source = createMediaStreamSource(stream, { cameraType: "back" });
    await session.setSource(source);
    const lens = await cameraKit.lensRepository.loadLens(config.lensId, config.lensGroupId);
    if (!(await session.applyLens(lens))) throw new Error("Lens 無法套用");
    await session.play();
    return dispose;
  } catch (error) {
    dispose();
    throw error;
  }
}
