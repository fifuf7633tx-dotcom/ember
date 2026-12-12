# Ember

আগুনের মতো দ্রুত, কাচের মতো স্বচ্ছ ব্রাউজার — ডার্ক গ্লাস + অরেঞ্জ গ্রেডিয়েন্ট ডিজাইন।

| ফোল্ডার | কী আছে |
|---|---|
| `desktop/` | Electron ব্রাউজার: ভার্টিক্যাল ট্যাব রেল, গ্লাস অমনিবক্স, Ember Shield, নিউ ট্যাব ড্যাশবোর্ড |
| `site/` | ল্যান্ডিং সাইট (GitHub Pages) + ওয়েব নিউ ট্যাব |
| `android/` | Kotlin WebView অ্যাপ |
| `.github/workflows/` | তিনটি অটো-বিল্ড ওয়ার্কফ্লো |

## GitHub-এ চালু করার ধাপ
1. GitHub-এ নতুন রিপো (`ember`) বানান, এই ফোল্ডারের সব ফাইল push করুন (branch: `main`)।
2. **Settings → Pages → Source: GitHub Actions** — সাইট অটো পাবলিশ হবে।
3. `site/index.html`-এ `YOUR_USERNAME` বদলে আপনার GitHub ইউজারনেম দিন।
4. রিলিজ বিল্ড: `git tag v0.1.0 && git push --tags` — Windows/macOS/Linux ইনস্টলার ও Android APK **Releases** পেজে চলে আসবে। চাইলে **Actions** ট্যাব থেকে হাতেও চালানো যায়।

## লোকাল চালানো
```bash
cd desktop && npm install && npm start
```

## নোট
- নিউ ট্যাব ও টোকেন শেয়ার্ড: `desktop/renderer/` বদলালে `./scripts/sync-assets.sh` চালান।
- Shield-এ এখন ছোট বিল্ট-ইন ব্লকলিস্ট; পরে পূর্ণ ফিল্টার লিস্ট যোগ করা যায়।
- Android APK debug-সাইনড; Play Store-এর জন্য release signing লাগবে।
- macOS বিল্ড unsigned, তাই প্রথমবার চালাতে right-click → Open।
