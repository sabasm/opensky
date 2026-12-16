// Choose Electron's ozone platform before Electron starts. Hyprland and GNOME
// keep the bar and overlay on XWayland, and a Wayland browser process can take
// the GPU process down with it on some NVIDIA setups.
const { isGnomeWayland } = require("./gnome");

function ozonePlatform(env = process.env, platform = process.platform) {
  if (platform !== "linux") return null;
  if (env.HYPRLAND_INSTANCE_SIGNATURE) return "x11";
  if (isGnomeWayland(env)) return "x11";
  const hints = [env.OZONE_PLATFORM, env.ELECTRON_OZONE_PLATFORM_HINT]
    .filter(Boolean)
    .map((value) => String(value).toLowerCase());
  // A Wayland hint is unusable without a Wayland display. Keep X11 if we have it.
  if (
    hints.some((hint) => hint.includes("wayland")) &&
    !env.WAYLAND_DISPLAY &&
    env.DISPLAY
  )
    return "x11";
  return null;
}

module.exports = { ozonePlatform };
