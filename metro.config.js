const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Use NativeWind's supported Metro integration without forcing an additional
// filesystem CSS output path. Expo's static web export generates its own assets.
module.exports = withNativeWind(config, {
  input: "./global.css",
});
