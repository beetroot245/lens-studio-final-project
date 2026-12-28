export const cameraKitConfig = {
  apiToken: "",
  lensId: "2ab10efe-d3da-4e4b-bd39-d8295fd7ac2c",
  lensGroupId: "9db9aeb0-cbb9-4563-8a69-870224d1dd1d",
  apiSpecId: "2e296ec3-9a1a-4196-ab04-a645bb10b89e",
};

if (["localhost", "127.0.0.1", "[::1]"].includes(globalThis.location?.hostname)) {
  try {
    const { default: stagingToken } = await import("./camera-token.local.js");
    if (typeof stagingToken === "string" && stagingToken.trim()) {
      cameraKitConfig.apiToken = stagingToken.trim();
    }
  } catch {
    // This optional module stays on the developer's computer.
  }
}
