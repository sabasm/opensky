const { spawn } = require("node:child_process");
const { ozonePlatform } = require("../app/session");
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const ozone = ozonePlatform(env);
const child = spawn(
  require("electron"),
  [
    // Pass this here so the app doesn't have to relaunch and leave the terminal.
    ...(ozone ? [`--ozone-platform=${ozone}`] : []),
    process.argv[2] || ".",
    ...process.argv.slice(3),
  ],
  {
    env,
    stdio: "inherit",
  },
);
child.on("exit", (code) => (process.exitCode = code ?? 1));
