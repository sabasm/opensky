# Configuration

Opensky keeps settings in `preferences.json` inside Electron’s user data
directory and reads a small set of environment variables. Both are validated
before use: invalid values are ignored and the app starts with defaults.

## Where settings live

| Platform | Directory                                                |
| -------- | -------------------------------------------------------- |
| Linux    | `$XDG_CONFIG_HOME/Opensky` (default `~/.config/Opensky`) |
| macOS    | `~/Library/Application Support/Opensky`                  |
| Windows  | `%APPDATA%\Opensky`                                      |

`preferences.json` is written with mode `0600` and replaced atomically. Saved
API keys are encrypted with the operating system’s storage (Secret Service,
KWallet, Keychain or DPAPI) and never stored in plaintext.

To run several isolated copies (for example a stable and a development build),
point `XDG_CONFIG_HOME`, `XDG_CACHE_HOME`, `XDG_STATE_HOME` and `XDG_DATA_HOME`
at separate directories. Each profile gets its own `preferences.json` and its
own single-instance lock. This is profile isolation, not a security sandbox.

## Environment variables

| Variable                  | Used for                                      |
| ------------------------- | --------------------------------------------- |
| `OPENAI_API_KEY`          | OpenAI connection                             |
| `GEMINI_API_KEY`          | Gemini connection                             |
| `OPENROUTER_API_KEY`      | OpenRouter and Gemini Live through OpenRouter |
| `AI_GATEWAY_API_KEY`      | Vercel AI Gateway                             |
| `OPENSKY_CUSTOM_API_KEY`  | OpenAI-compatible gateway                     |
| `OPENSKY_CUSTOM_BASE_URL` | Base URL of that gateway                      |
| `OPENSKY_MODEL`           | Model ID for the OpenAI connection            |

Environment values take precedence over saved keys for the same provider.
Opensky removes provider keys from the environment it passes to helpers,
browsers and other programs it starts. `OPENSKY_CUSTOM_API_KEY` only applies
when `OPENSKY_CUSTOM_BASE_URL` matches the configured gateway root.

## Launching on Omarchy

On Hyprland and GNOME Wayland, the bar and overlay run as XWayland surfaces.
`npm start` adds `--ozone-platform=x11` for you. If you start Electron
directly, pass it yourself; on some NVIDIA systems a Wayland browser process
makes the GPU process abort.

## Validation rules

- `provider` must be a known connection.
- `models.<provider>` must pass the same model check as the settings window.
- Base URLs must be `http(s)`, without credentials, query or fragment; plain
  HTTP is only accepted for `localhost`.
- Booleans, the speed choice, pointer tolerance and saved credentials are
  type-checked. Unknown keys are dropped.
- A file written by a newer Opensky is backed up as `preferences.json.newer.bak`
  and the app starts with defaults.
