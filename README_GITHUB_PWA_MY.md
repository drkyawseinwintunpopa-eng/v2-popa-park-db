# GitHub Pages တွင် တင်ပြီး PWA / Android App ထုတ်ယူနည်း လမ်းညွှန်

ဤ ZIP ဖိုင်ထဲတွင် သင်၏ HTML ဖိုင်များကို **GitHub Pages** ပေါ်သို့ တင်ပြီး **PWA (Progressive Web App)** နှင့် **Android APK / AAB** အဖြစ် တိုက်ရိုက်ထုတ်ယူနိုင်ရန် လိုအပ်သော ဖိုင်အားလုံးကို အဆင်သင့် ပြင်ဆင်ပေးထားပါသည်။

---

## အဆင့် (၁) — သင်၏ HTML ဖိုင်များတွင် PWA ကုဒ် (၂) ကြောင်း ထည့်သွင်းခြင်း

သင်၏ HTML ဖိုင်တိုင်း (`index.html`, `01_Main_2.html`, `02_Admin_2.html`, `03_Operations_2.html`, `04_Finance_2.html`) တွင် အောက်ပါ ၂ ချက်ကို ထည့်ပါ-

1. **`<head>` အပိုင်းထဲတွင် ထည့်ရန်-**
```html
<link rel="manifest" href="./manifest.webmanifest" />
<meta name="theme-color" content="#064e3b" />
<link rel="apple-touch-icon" href="./icons/icon-192.png" />
```

2. **`</body>` မတိုင်မီ အောက်ဆုံးတွင် ထည့်ရန်-**
```html
<script src="./pwa-register.js"></script>
```

---

## အဆင့် (၂) — GitHub Repository ထဲသို့ ဖိုင်များ တင်ခြင်း

1. [GitHub.com](https://github.com) တွင် Repository အသစ်တစ်ခု (ဥပမာ- `popa-park-db`) ဖန်တီးပါ (**Public** ရွေးပါ)။
2. အောက်ပါ ဖိုင်နှင့် ဖိုလ်ဒါ အားလုံးကို Repository ၏ ပင်မနေရာ (Root) ထဲသို့ Upload တင်ပါ-
   - သင်၏ HTML ဖိုင်များ (`index.html`, `01_Main_2.html`, `02_Admin_2.html`, `03_Operations_2.html`, `04_Finance_2.html`)
   - `.nojekyll`
   - `manifest.webmanifest`
   - `sw.js`
   - `pwa-register.js`
   - `offline.html`
   - `icons/` ဖိုလ်ဒါ (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `icon.svg`)
   - `.well-known/` ဖိုလ်ဒါ (`assetlinks.json`)

---

## အဆင့် (၃) — GitHub Pages Link ရယူခြင်း

1. GitHub Repository ၏ **Settings → Pages** သို့ သွားပါ။
2. **Build and deployment → Source** တွင် **Deploy from a branch** ကို ရွေးပါ။
3. **Branch** တွင် `main` (သို့မဟုတ် `master`) နှင့် `/ (root)` ကို ရွေးပြီး **Save** နှိပ်ပါ။
4. ၁ မိနစ်ခန့် စောင့်ပြီး Refresh လုပ်လိုက်ပါက သင်၏ GitHub Pages Link (ဥပမာ- `https://username.github.io/popa-park-db/`) ပေါ်လာပါမည်။

---

## အဆင့် (၄) — GitHub Pages Link မှ PWA နှင့် Android APK ထုတ်ယူခြင်း

### နည်းလမ်း (က) — ဖုန်း / ကွန်ပျူတာ Browser မှ တိုက်ရိုက် Install လုပ်ခြင်း
- ရရှိလာသော GitHub Pages Link ကို Android Chrome သို့မဟုတ် Edge ဖြင့် ဖွင့်လိုက်ပါက ညာဘက်အောက်ခြေတွင် **"Install"** ခလုတ် ပေါ်လာမည်ဖြစ်ပြီး နှိပ်လိုက်ရုံဖြင့် App အဖြစ် သွင်းယူနိုင်ပါသည်။

### နည်းလမ်း (ခ) — PWABuilder ဖြင့် Android APK / Play Store AAB ဖိုင် ထုတ်ယူခြင်း
1. [https://www.pwabuilder.com](https://www.pwabuilder.com) သို့ သွားပါ။
2. သင်၏ GitHub Pages Link (`https://username.github.io/popa-park-db/`) ကို ထည့်ပြီး **Start** နှိပ်ပါ။
3. **Package for Stores → Android** ကို ရွေးပြီး **Generate Package** နှိပ်ပါက `.apk` နှင့် `.aab` ဖိုင်များကို ဒေါင်းလုဒ်ရရှိပါမည်။
4. PWABuilder က ပေးသော `assetlinks.json` (သို့မဟုတ် SHA-256 fingerprint) ကို GitHub ပေါ်ရှိ `.well-known/assetlinks.json` ထဲသို့ ကူးထည့်ပေးလိုက်ပါက Android App ဖွင့်ချိန်တွင် အပေါ်ဘက် Browser URL Bar လုံးဝမပေါ်ဘဲ Fullscreen App အဖြစ် အလုပ်လုပ်ပါမည်။
