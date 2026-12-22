// Builds the game and prepares www/ for the Capacitor Android wrapper.
// Adds only Android-wrapper bits on top of the unchanged v1.0.0 game build:
//  - safe-area padding (notches / cutouts / gesture bars)
//  - a cream background matching the game, no scroll bounce
//  - window.__sunnisBack(): Android back button -> game's own "Go back home" button; returns "exit" on the home screen
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

execSync("npm run build", { stdio: "inherit" });
rmSync("www", { recursive: true, force: true });
mkdirSync("www", { recursive: true });
cpSync("dist/app.js", "www/app.js");

let html = readFileSync("dist/index.html", "utf8");
const extraStyle = [
  "      html, body { background: #FFF3E6; height: 100%; overflow: hidden; }",
  "      body {",
  "        box-sizing: border-box;",
  "        padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);",
  "        display: flex; align-items: center; justify-content: center;",
  "      }",
  "      #root { min-height: 0; width: 100%; }",
  "      #root { height: 100%; display: flex; align-items: center; justify-content: center; }",
  "      #root > div { padding: 0 !important; width: 100%; height: 100%; align-items: center; }",
  "      /* Fit the game to the screen height too, so landscape on short phone screens is not clipped. */",
  "      #root svg[role=application] { max-height: 100%; width: auto !important; height: 100%; max-width: 100%; }",
  "",
].join("\n");
html = html.replace("    </style>", extraStyle + "    </style>");
const bridge = [
  "    <script>",
  "      // Called by MainActivity when the Android back button is pressed.",
  "      window.__sunnisBack = function () {",
  "        var home = document.querySelector('[data-go=\"home\"]');",
  "        if (!home) return \"exit\";",
  "        home.dispatchEvent(new PointerEvent(\"pointerdown\", { bubbles: true, cancelable: true, pointerType: \"touch\", isPrimary: true }));",
  "        return \"home\";",
  "      };",
  "    </script>",
  "",
].join("\n");
html = html.replace("  </body>", bridge + "  </body>");
writeFileSync("www/index.html", html);
console.log("Prepared www/ for Android.");
