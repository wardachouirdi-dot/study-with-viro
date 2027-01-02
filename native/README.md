# Foxus native installers (pilot)

The web app is still the single source of truth. These thin installers launch the existing HTTPS site in an actual browser, not an embedded WebView; the normal Google login, origin storage, backend and offline service worker are retained. Android launches a browser Custom Tab, which includes browser controls. Windows opens the user's supported default Chromium browser in app-window mode when found, or uses a regular default-browser launch. No new Supabase calls or background workers are introduced by the wrappers.

The workflow **Foxus native installer builds** uses standard GitHub-hosted runners and produces Android and Windows test artifacts. It runs on changes to the native sources or on manual dispatch, not on every web update.

## Release requirements

- Android: configure a stable app signing keystore in repository secrets `FOXUS_ANDROID_KEYSTORE_B64`, `FOXUS_ANDROID_STORE_PASSWORD`, `FOXUS_ANDROID_KEY_ALIAS`, `FOXUS_ANDROID_KEY_PASSWORD`. Keep the original key under owner control outside the public repository. The workflow produces `Foxus.apk` only if signing and signature verification pass. Otherwise the output is explicitly named `Foxus-unsigned.apk` (not installable).
- Windows: the build generates a per-user installer and uninstaller, smoke-tests install/uninstall, and produces `Foxus-Setup-unsigned.exe` for controlled testing. For trusted distribution, sign the launcher and installer with a trusted Authenticode identity and verify the signatures. Do not ask users to bypass OS protections.
- Test real Android and Windows devices: fresh install, same-origin Google login and return, timer/save, offline after first online load, existing accounts, uninstall and reinstall, and update behavior. Browser profiles may have separate local data. Never delete an existing PWA or clear browser storage with pending sessions.
- Once the actual verified files are ready, place `Foxus.apk` and `Foxus-Setup.exe` in `downloads/` on GitHub Pages. Enable the corresponding flag in `FOXUS_NATIVE_RELEASES` in index.html and bump the service-worker cache version. Enable each platform independently only after its file actually exists and is tested. The existing PWA remains the fallback until then; iPhone and other operating systems retain PWA installation. A download is not an installation: the system/user must open and approve it.
- APK/EXE files are static GitHub Pages downloads, not Supabase storage, and intentionally are not precached by the service worker.
- The preview gates remain restricted to the existing four pilot accounts; the native wrapper does not grant access or admin rights. Public Pages download URLs themselves are not access-controlled.
