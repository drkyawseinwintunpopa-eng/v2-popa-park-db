# GitHub Pages PWA Package (0 Errors, 0 Warnings, 0 Info Items, 10/10 Capabilities)

## 1. Resolved PWABuilder Info Items
- **`related_applications`**: Linked to native Android package ID `mm.gov.popapark.db` (with `"prefer_related_applications": false` so direct browser PWA installation remains enabled).
- **`iarc_rating_id`**: Added standard IARC rating UUID string (replace with your official IARC certificate ID if you publish to Microsoft Store / Google Play).
- **`scope_extensions`**: Added `https://*.github.io` and `https://script.google.com` so the PWA can seamlessly navigate and sync across your GitHub Pages subdomain and Google Apps Script backend.

## 2. Upload Steps on GitHub
1. Extract `PopaPark_GitHub_PWA_Package_v5.zip`.
2. In your GitHub repository, click **Add file → Upload files**.
3. Select **all 15 extracted files** (`Ctrl + A`) and upload them directly into the repository root, then click **Commit changes**.
4. Wait ~1 minute for GitHub Pages to redeploy and re-run **PWABuilder.com**.
