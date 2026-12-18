// Läuft im Build nach "cap add android": feste Signatur (damit Updates über die alte Version installiert werden können), Versionsnummer, App-Symbol.
import fs from "fs";
const run = process.env.GITHUB_RUN_NUMBER || "1", f = "android/app/build.gradle";
let g = fs.readFileSync(f, "utf8");
if (!g.includes("signing/debug.keystore")) g = g.replace(/android\s*\{/, m => m + `\n    signingConfigs {\n        debug {\n            storeFile file('../../signing/debug.keystore')\n            storePassword 'android'\n            keyAlias 'androiddebugkey'\n            keyPassword 'android'\n        }\n    }`);
g = g.replace(/versionCode\s+\d+/, "versionCode " + run).replace(/versionName\s+"[^"]*"/, 'versionName "0.' + run + '"');
fs.writeFileSync(f, g);
// Vollbild: Status- und Navigationsleiste ausblenden (kommen per Wisch vom Rand kurz zurück).
try {
  const find = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? find(d + "/" + x.name) : x.name === "MainActivity.java" ? [d + "/" + x.name] : []);
  const [act] = find("android/app/src/main/java"), pkg = /package\s+([\w.]+);/.exec(fs.readFileSync(act, "utf8"))[1];
  fs.writeFileSync(act, `package ${pkg};

import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        hideBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
}
`);
  console.log("fullscreen activity written for", pkg);
} catch (e) { console.log("fullscreen step skipped:", e.message); }
try {
  const sharp = (await import("sharp")).default, svg = fs.readFileSync("scripts/icon.svg"), res = "android/app/src/main/res";
  for (const [d, s] of [["mdpi", 48], ["hdpi", 72], ["xhdpi", 96], ["xxhdpi", 144], ["xxxhdpi", 192]]) {
    const dir = `${res}/mipmap-${d}`; if (!fs.existsSync(dir)) continue;
    const sq = await sharp(svg, { density: 300 }).resize(Math.round(s * 1.5), Math.round(s * 1.5)).extract({ left: Math.round(s * .25), top: Math.round(s * .25), width: s, height: s }).png().toBuffer();
    fs.writeFileSync(`${dir}/ic_launcher.png`, sq); fs.writeFileSync(`${dir}/ic_launcher_round.png`, sq);
    fs.writeFileSync(`${dir}/ic_launcher_foreground.png`, await sharp(svg, { density: 300 }).resize(Math.round(s * 2.25), Math.round(s * 2.25)).png().toBuffer());
  }
  const bg = `${res}/values/ic_launcher_background.xml`; if (fs.existsSync(bg)) fs.writeFileSync(bg, fs.readFileSync(bg, "utf8").replace(/#[0-9A-Fa-f]{6,8}/, "#04070D"));
  console.log("icons written");
} catch (e) { console.log("icon step skipped:", e.message); }
