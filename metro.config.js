// The onboarding video (video/) is its own project with its own packages, and
// archive/experiments is old drafts the app never uses: keep Metro from crawling either.
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const under = (dir) => new RegExp(`^${path.resolve(__dirname, dir).replace(/[/\\\\]/g, "[/\\\\]")}[/\\\\].*`);
const block = config.resolver.blockList;
config.resolver.blockList = [...(Array.isArray(block) ? block : block ? [block] : []), under("video"), under("archive/experiments")];

if (process.env.EXPO_PUBLIC_YMOVE_PREVIEW === "1") {
  const enhance = config.server.enhanceMiddleware;
  config.server.enhanceMiddleware = (middleware, server) =>
    require("./scripts/ymove-preview.cjs")(enhance(middleware, server));
}

module.exports = config;
