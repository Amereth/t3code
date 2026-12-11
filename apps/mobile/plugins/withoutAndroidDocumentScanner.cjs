const { withGradleProperties } = require("expo/config-plugins");

// expo-camera links Google's ML Kit document scanner by default; the app never opens it.
const KEY = "expo.camera.document-scanner-enabled";

module.exports = function withoutAndroidDocumentScanner(config) {
  return withGradleProperties(config, (nextConfig) => {
    nextConfig.modResults = nextConfig.modResults.filter(
      (item) => !(item.type === "property" && item.key === KEY),
    );
    nextConfig.modResults.push({ type: "property", key: KEY, value: "false" });
    return nextConfig;
  });
};
