# Fonts and navigation review

The local review found no high-severity issues in the new Fonts controls. It covered the added routes, preview text, clipboard, ZIP contents and navigation. It did not cover a deployed server, third-party accounts, or rights to existing artwork.

## Items to verify before publication

1. **Licensing**. The Civane preview requires a locally activated font. The page links to Adobe Fonts and offers no Civane font download. See scripts/fonts.json line 7 and scripts/public_site.py line 18.
2. **Deployment**. Check effective headers on the live host before publishing. The local server uses a file allowlist and the release generator includes the new page in its policy. See scripts/public_site.py lines 21–25 and scripts/release.py lines 41–43.

## Checks performed

- Preview text uses textContent and is excluded from copied CSS. A test string containing markup remained plain text and was absent from observed requests. See assets/js/fonts.js lines 21–25 and 70–94.
- Civane availability is tested on request only. See assets/js/fonts.js lines 7–20.
- Each downloadable archive contains one local font, its OFL notice and a stylesheet. The release check verifies the expected entries and compares the font and license bytes to the packaged files. See scripts/check-release.py lines 37–45.
