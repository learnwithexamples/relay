# Relay · a first electronics and wireless lab

Open index.html in any recent browser. The simulations run locally. No account, build step, external library, server or microphone permission is required. Shopping and reference links need internet access.

## Free GitHub Pages hosting

1. Sign into GitHub. Create a new public repository named relay. A public repository makes the site and all its source files visible to everyone.
2. Unzip the site on your computer. Upload the contents of Relay-site to the repository root using Add file → Upload files. On an empty repo, choose uploading an existing file. Keep Firmware.zip zipped. You should see index.html directly next to Build.pdf, Science.pdf, wiring.svg, Firmware.zip and README.md. Commit to main.
3. Open Settings → Pages. Under Build and deployment select Deploy from a branch. Pick main and /(root), then Save.
4. Check Actions for the Pages deployment. After it completes, use Visit site in Settings → Pages. The URL usually looks like https://YOUR-USERNAME.github.io/relay/.
5. Try the electricity switch, radio channels and Files downloads. To update the site, replace the edited files on main with the same filenames and capitalization.

[GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Project status

The sketch compiled for ESP32 Dev Module with Arduino-ESP32 2.0.17. Physical assembly, audio, range and power bank behavior have not been tested. Broadcast voice is unencrypted. The radio simulator is conceptual. The circuit simulator uses an ideal resistor. Prices are a snapshot, not live quotes.
