# GitHub Pages PWA Setup & PWABuilder Fix Guide

## ၁။ PWABuilder တွင် ပြခဲ့သော Error နှင့် Warning များ ပြင်ဆင်ပြီးပုံ
- **Icon Links, Types & Sizes Errors (Red 3 + Yellow 3):** `icons/` ဖိုလ်ဒါထဲရှိ `icon-192.png` (192x192 PNG), `icon-512.png` (512x512 PNG), `icon-maskable-512.png` (512x512 PNG), `apple-touch-icon.png` (180x180 PNG) တို့ကို `manifest.webmanifest` နှင့် `shortcuts` ထဲတွင် အရွယ်အစား/ဖိုင်အမျိုးအစား အတိအကျ ချိတ်ဆက်ထားပါသည်။
- **Screenshots Warning (Yellow 1):** Desktop (`screenshots/screenshot-wide.png` - 1280x720) နှင့် Mobile (`screenshots/screenshot-mobile.png` - 540x960) နှစ်မျိုးလုံး ထည့်သွင်းထားပါသည်။
- **Blue-Ticked App Capabilities အားလုံး ထည့်သွင်းပြီး:**
  1. `shortcuts` (Shortcuts)
  2. `file_handlers` (File Handlers)
  3. `launch_handler` (Launch Handler)
  4. `protocol_handlers` (Protocol Handlers)
  5. `share_target` (Share Target)
  6. `widgets` (Widgets + `./widgets/*.json`)
  7. `edge_side_panel` (Edge Side Panel)
  8. `display_override` (`window-controls-overlay` + `tabbed`) & `tab_strip` (Tabbed Display)
  9. `note_taking` (Note Taking)

## ၂။ GitHub Repository ထဲသို့ ဖိုလ်ဒါများ မပျောက်အောင် Upload တင်နည်း (အရေးကြီးပါသည်)
GitHub Web မှ **Upload files** နှိပ်ရာတွင် ဖိုင်တစ်ခုချင်းစီ ရွေးပါက `icons/` ဖိုလ်ဒါ မပါဘဲ Root ထဲသို့ ရောက်သွားတတ်ပါသည်။ ထိုသို့ဖြစ်ပါက Icon Link Error ပြန်တက်ပါမည်။
- **နည်းလမ်း (က) — Drag & Drop ဖြင့် တင်ခြင်း (အလွယ်ဆုံး):**
  ZIP ဖိုင်ကို ဖြည်ပြီး ရလာသော ဖိုင်နှင့် ဖိုလ်ဒါအားလုံး (`icons`, `screenshots`, `widgets`, `.well-known`, `manifest.webmanifest`, `manifest.json`, `sw.js`, `pwa-register.js`, `offline.html`, `.nojekyll`) ကို **Select All (Ctrl+A)** လုပ်ပြီး GitHub Upload စာမျက်နှာပေါ်သို့ **ဆွဲထည့် (Drag & Drop)** လိုက်ပါ။ GitHub က `icons/icon-192.png` စသဖြင့် ဖိုလ်ဒါလမ်းကြောင်းအတိုင်း အလိုအလျောက် တင်ပေးပါမည်။
- **နည်းလမ်း (ခ) — Browser တွင် စစ်ဆေးခြင်း:**
  GitHub Pages Deploy ပြီးပါက `https://<username>.github.io/<repo>/icons/icon-192.png` ကို Browser တွင် ဖွင့်ကြည့်ပါ။ ပုံပေါ်လာပါက PWABuilder တွင် Error လုံးဝမရှိဘဲ Green Check ဖြစ်သွားပါမည်။
