# GitHub Pages တွင် တင်ပြီး PWA / Android App (App Capabilities 9/9) ထုတ်ယူနည်း လမ်းညွှန်

ဤ ZIP ဖိုင်ထဲတွင် **PWABuilder App Capabilities (9) ခု အပြည့်အစုံ** ပါဝင်ပြီး သင်၏ HTML ဖိုင်များ (`index.html`, `01_Main.html`, `02_Admin.html`, `03_Operations.html`, `04_Finance.html`) နှင့် တိုက်ရိုက် ချိတ်ဆက်နိုင်ရန် အဆင်သင့် ပြင်ဆင်ပေးထားပါသည်။

---

## ၁။ ပါဝင်သော App Capabilities (9) ခု
1. **App Shortcuts (`shortcuts`)** — App Icon ကို ဖိနှိပ်ရုံဖြင့် ပင်မ၊ စီမံ၊ လုပ်ငန်း၊ ငွေစာရင်း စာမျက်နှာများသို့ တိုက်ရိုက်ဝင်ရောက်နိုင်ခြင်း
2. **Share Target (`share_target`)** — အခြား App များမှ စာသား/လင့်ခ်များကို ဤ App ထဲသို့ တိုက်ရိုက် Share ပို့နိုင်ခြင်း
3. **Protocol Handlers (`protocol_handlers`)** — `web+popapark://` Custom Link များဖြင့် App ကို တိုက်ရိုက်ဖွင့်နိုင်ခြင်း
4. **File Handlers (`file_handlers`)** — `.json`, `.csv`, `.xlsx` ဒေတာဘေ့စ်ဖိုင်များကို ဤ App ဖြင့် တိုက်ရိုက်ဖွင့်နိုင်ခြင်း
5. **Launch Handler (`launch_handler`)** — App ကို ထပ်ခါတလဲလဲ Window အသစ်မပွင့်စေဘဲ ရှိပြီးသား Window တွင် စနစ်တကျ ဖွင့်ပေးခြင်း (`focus-existing`)
6. **Edge Side Panel (`edge_side_panel`)** — Desktop Browser ဘေးဘက် Panel တွင် တွဲဖက်အသုံးပြုနိုင်ခြင်း
7. **Note Taking (`note_taking`)** — Quick Note အသစ်ဖန်တီးမှု စနစ် ချိတ်ဆက်ထားခြင်း
8. **Widgets (`widgets`)** — OS / Desktop Widget အတွက် Adaptive Card Template နှင့် Data ပါဝင်ခြင်း
9. **Link Handling & Window Controls Overlay (`handle_links`, `display_override`, `tab_strip`)** — Link များကို App အတွင်း၌သာ ဖွင့်ပေးခြင်းနှင့် Standalone App Bar စနစ်

---

## ၂။ GitHub Repository ထဲသို့ Upload တင်နည်း (HTML ဖိုင်များ ပြန်ပြင်ရန် မလိုပါ)
သင်၏ HTML ဖိုင် ၅ ခု (`index.html`, `01_Main.html`, `02_Admin.html`, `03_Operations.html`, `04_Finance.html`) ထဲတွင် `<link rel="manifest" href="./manifest.webmanifest" />` နှင့် `./sw.js` ကုဒ်များ ထည့်သွင်းပြီးသား ဖြစ်ပါသည်။

ထို့ကြောင့် ဤ ZIP ဖိုင်ကို ဖြည် (Extract) ပြီး ရရှိလာသော အောက်ပါ ဖိုင်နှင့် ဖိုလ်ဒါ အားလုံးကို GitHub Repository ၏ **ပင်မနေရာ (Root)** ထဲသို့ Upload တင်၍ အစားထိုးလိုက်ရုံသာ ဖြစ်ပါသည်—
- `.nojekyll`
- `manifest.webmanifest` (နှင့် `manifest.json`)
- `sw.js`
- `pwa-register.js`
- `offline.html`
- `icons/` ဖိုလ်ဒါ (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `icon.svg`, `apple-touch-icon.png`)
- `screenshots/` ဖိုလ်ဒါ (`screenshot-wide.png`, `screenshot-mobile.png`)
- `widgets/` ဖိုလ်ဒါ (`popa-status-widget.json`, `popa-status-data.json`)
- `.well-known/` ဖိုလ်ဒါ (`assetlinks.json`)

---

## ၃။ PWABuilder တွင် ပြန်လည်စစ်ဆေးခြင်း
1. GitHub Pages တွင် Update ဖြစ်သွားပြီး ၁ မိနစ်ခန့်အကြာတွင် [https://www.pwabuilder.com](https://www.pwabuilder.com) သို့ သွားပါ။
2. သင်၏ GitHub Pages URL ကို ထည့်ပြီး **Start** နှိပ်ပါက **App Capabilities (9/9)** အပြည့်အစုံ ပါဝင်ကြောင်း စစ်ဆေးတွေ့ရှိရပါမည်။
