const test = require("node:test");
const assert = require("node:assert/strict");
const { ozonePlatform } = require("../app/session");

const linux = "linux";

test("Hyprland always starts on XWayland", () => {
  assert.equal(
    ozonePlatform(
      { HYPRLAND_INSTANCE_SIGNATURE: "abc", WAYLAND_DISPLAY: "wayland-1" },
      linux,
    ),
    "x11",
  );
  assert.equal(
    ozonePlatform({ HYPRLAND_INSTANCE_SIGNATURE: "abc" }, linux),
    "x11",
  );
});

test("GNOME Wayland keeps its existing XWayland launch", () => {
  assert.equal(
    ozonePlatform(
      {
        WAYLAND_DISPLAY: "wayland-0",
        XDG_CURRENT_DESKTOP: "GNOME",
      },
      linux,
    ),
    "x11",
  );
});

test("other Wayland desktops are left to Electron", () => {
  assert.equal(
    ozonePlatform(
      {
        WAYLAND_DISPLAY: "wayland-1",
        OZONE_PLATFORM: "wayland",
        ELECTRON_OZONE_PLATFORM_HINT: "wayland",
      },
      linux,
    ),
    null,
  );
});

test("a Wayland hint without a Wayland display falls back to X11", () => {
  assert.equal(
    ozonePlatform(
      {
        DISPLAY: ":0",
        ELECTRON_OZONE_PLATFORM_HINT: "wayland",
        OZONE_PLATFORM: "wayland",
      },
      linux,
    ),
    "x11",
  );
});

test("contradictory hints prefer the usable display", () => {
  assert.equal(
    ozonePlatform(
      {
        DISPLAY: ":0",
        OZONE_PLATFORM: "x11",
        ELECTRON_OZONE_PLATFORM_HINT: "wayland",
      },
      linux,
    ),
    "x11",
  );
});

test("plain X11 does not add a flag", () => {
  assert.equal(ozonePlatform({ DISPLAY: ":0" }, linux), null);
});

test("non-Linux platforms are untouched", () => {
  assert.equal(
    ozonePlatform({ HYPRLAND_INSTANCE_SIGNATURE: "abc" }, "darwin"),
    null,
  );
  assert.equal(
    ozonePlatform(
      { WAYLAND_DISPLAY: "wayland-0", XDG_CURRENT_DESKTOP: "GNOME" },
      "win32",
    ),
    null,
  );
});
