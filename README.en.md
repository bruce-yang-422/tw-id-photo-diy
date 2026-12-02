<div align="center">

<img src="assets/icons/logo.svg" alt="TW ID Photo DIY logo" width="96" height="96">

# TW ID Photo DIY

Crop ID photos and lay out 4×6-inch prints in your browser. Your photo never leaves your device.

[![Live demo](https://img.shields.io/badge/demo-idphoto.stack--base.com-0e7c7a)](https://idphoto.stack-base.com/)
[![Photos stay on device](https://img.shields.io/badge/privacy-on--device-0e7c7a)](#tw-id-photo-diy)
[![Works offline](https://img.shields.io/badge/offline-ready-0e7c7a)](#installation)
[![8 languages](https://img.shields.io/badge/i18n-8_languages-0f2a44)](#other-features)
[![Last commit](https://img.shields.io/github/last-commit/bruce-yang-422/tw-id-photo-diy?color=0f2a44)](https://github.com/bruce-yang-422/tw-id-photo-diy/commits/main)
[![License: MIT](https://img.shields.io/github/license/bruce-yang-422/tw-id-photo-diy?color=0f2a44)](LICENSE)

[繁體中文](README.md) · **English**

[Live demo](https://idphoto.stack-base.com/) · [Installation](#installation) · [Usage](#usage) · [Photo requirements](docs/photo-requirements.md) · [Report a bug](https://github.com/bruce-yang-422/tw-id-photo-diy/issues)

</div>

Turn an everyday photo into an ID photo that matches the required size, right in your browser. Download a single JPG or a 4×6-inch sheet you can print at a convenience store. Your photo is processed on your device and is never uploaded to a server.

ID photos are often rejected because the head is too large or too small, or the crop has the wrong proportions. This tool draws the crop frame and alignment guides for each document so you can align and check the photo yourself, then export a 300 DPI file for printing. It does not retouch photos. There is no skin smoothing, background replacement, or AI enhancement, because most official requirements prohibit them.

## Installation

There is nothing to install and no build step.

1. Download the project as a ZIP and extract it, or clone the repository:

   ```sh
   git clone https://github.com/bruce-yang-422/tw-id-photo-diy.git
   ```

2. Keep the folder structure intact, and the tool works offline from then on.

**Requirements**: a recent version of Chrome, Edge, Safari, or Firefox, on a phone or a computer.

## Usage

To use it online, open <https://idphoto.stack-base.com/>. To use it offline, open [index.html](index.html) in your browser.

To open it from a local URL instead, for example to test on your phone against your computer, run this in the project folder:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

There are three steps, and the progress bar at the top shows which one you are on:

1. **Choose a preset**: under **Document type**, select the document you are applying for.
2. **Crop the photo**: select **Choose photo** or drop a JPG, PNG, or WebP onto the crop area. Drag to move the photo, and zoom with the slider, mouse wheel, or a pinch until the top of the head and the chin fall within the guide ranges.
3. **Preview and download**: choose **4×6-inch sheet** or **Single photo**, then select **Download JPG**.

![Usage: the crop area on the left shows the passport crop frame, alignment guides, and measurements, and the 4×6-inch sheet preview is on the right](docs/images/screenshot.jpg)

On your first visit, select **Try a sample** to practice.

### Supported presets

| Document | Size | Guides |
| --- | --- | --- |
| Taiwan passport | 35 × 45 mm | Top of head to chin: 32–36 mm |
| Taiwan national ID card | 35 × 45 mm | Top of head to chin: 32–36 mm |
| Taiwan NHI card | 35 × 45 mm | Center line |
| Taiwan Compatriot Permit | 35 × 45 mm | Center line |
| Taiwan driver's license (1 inch) | 28 × 35 mm | Center line |
| U.S. visa | 50.8 × 50.8 mm (2×2 inches) | Head height 50–69%, eye height 56–69% |
| General 2-inch head-and-shoulders | 42 × 47 mm | Center line |

Full requirements and official sources for each document are in [docs/photo-requirements.md (Traditional Chinese)](docs/photo-requirements.md).

> [!IMPORTANT]
> This tool only helps you check framing and size. The receiving authority decides whether to accept a photo.

## Example output

- **4×6-inch sheet**: 1800 × 1200 px (landscape) or 1200 × 1800 px (portrait) at 300 DPI, with adjustable paper orientation, margins, and cut guides.
- **Single photo**: sized for the selected preset, for example 413 × 531 px for a passport.

When printing, choose standard 4×6-inch photo printing. If the machine offers an actual-size or full-image option, turn it on, and don't apply its ID photo template. Printers scale differently, so measure with a ruler before cutting. ibon states that its 4×6 laser prints are unsuitable for passport applications. See the [ibon print service information (Traditional Chinese)](https://www.ibon.com.tw/printscan_ie.aspx).

## Other features

- **8 interface languages**: Traditional Chinese, English, Bahasa Indonesia, Tiếng Việt, ภาษาไทย, 日本語, 한국어, and Simplified Chinese. Use the globe icon in the header to switch.
- **Light and dark themes**: the page follows your system by default. Use the moon or sun icon in the header to switch manually.
- **Mobile-friendly**: a bottom tab bar switches between cropping and preview, and touch targets are at least 44 px.
- **Pre-submission checklist**: the output panel lists items to confirm, such as when the photo was taken, pose, lighting, and whether it was retouched.
- **Live warnings**: the preview flags empty areas in the crop and low source resolution.
- **Flip and brightness**: these sit under **More adjustments** with a warning, because most official requirements prohibit mirroring and post-processing.
- **Content pages**: an [ID photo requirements guide](guide.html), [FAQ](faq.html), [privacy policy](privacy.html), and [terms of use](terms.html), in Traditional Chinese and English.

## Project structure

```text
tw-id-photo-diy/
├── index.html                    # The crop tool (home page)
├── guide.html                    # ID photo requirements guide
├── faq.html                      # Frequently asked questions
├── privacy.html                  # Privacy policy
├── terms.html                    # Terms of use
├── CNAME                         # GitHub Pages custom domain (idphoto.stack-base.com)
├── LICENSE                       # MIT License
├── llms.txt                      # Site summary for AI assistants (llmstxt.org)
├── llms-full.txt                 # Full requirements and FAQ for AI assistants
├── robots.txt                    # Search engine and AI crawler rules
├── sitemap.xml                   # Sitemap, including language URLs
├── README.md                     # Documentation (Traditional Chinese)
├── README.en.md                  # Documentation (English)
├── assets/
│   ├── css/
│   │   ├── app.css               # Design tokens (light and dark themes), layout, and components
│   │   └── pages.css             # Layout for content pages (guide, FAQ, policies)
│   ├── icons/
│   │   └── logo.svg              # Site logo, also used as the favicon
│   ├── images/
│   │   ├── og-image.svg          # Social preview image source
│   │   └── og-image.jpg          # Social preview image (1200 × 630)
│   └── js/
│       ├── app.js                # Interface behavior, step progress, gestures, and downloads
│       ├── i18n.js               # Interface text in 8 languages
│       ├── photo.js              # Preset data, crop math, and JPG export
│       ├── sample.js             # Built-in sample portrait (embedded JPG)
│       └── site.js               # Shared by all pages: theme toggle and content-page language switch
└── docs/
    ├── photo-requirements.md     # Official photo requirements and sources per document
    ├── product-requirements.md   # Product requirements and feature spec
    ├── images/
    │   └── screenshot.jpg        # Usage screenshot for the README
    └── reference/
        └── sample-portrait.png   # Original sample portrait (AI-generated)
```

## License

This project is released under the [MIT License](LICENSE). You may use, modify, and distribute it freely, provided the copyright and license notice are kept.

The built-in sample portrait ([docs/reference/sample-portrait.png](docs/reference/sample-portrait.png)) shows an AI-generated, fictional person, so no real person's portrait rights apply.

## Contributing and contact

Report problems or suggest ideas in [Issues](https://github.com/bruce-yang-422/tw-id-photo-diy/issues). Pull requests are welcome.

**When you report a problem**, include your browser, interface language, document type, and steps to reproduce it, and reproduce it with the built-in sample. Do not attach a personal ID photo.

**After changing the code**, open [index.html](index.html) in a browser and check the following:

- Choosing a photo, dropping a photo, and trying the sample
- Cropping, zooming, rotating, and toggling the guides
- Switching languages and themes without breaking the layout
- Downloading both the single-photo and 4×6-inch JPG
- Phone width (about 360 px)

When you add interface text, add all 8 languages in [assets/js/i18n.js](assets/js/i18n.js). Keep the Chinese and English READMEs in sync.
