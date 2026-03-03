# Required Assets for ColabStro Landing Page

The redesigned landing page uses **CSS-generated visuals** (SVG ink blobs, gradients, Unicode ornaments) wherever possible to avoid broken images. Below are optional assets that could further enhance the design if provided:

| #   | Asset Name           | Description                                                                                                               | Dimensions | Format                 | Used In                          |
| --- | -------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------- | -------------------------------- |
| 1   | `hero-texture.png`   | Subtle parchment / aged paper texture overlay for the hero section (optional — CSS radial gradients are used as fallback) | 1920×1080  | PNG (semi-transparent) | Hero section `background-image`  |
| 2   | `ink-splatter.svg`   | Decorative ink splash illustration in deep navy tone (optional — SVG blob shapes are used as fallback)                    | 400×400    | SVG                    | Hero section decorative elements |
| 3   | `colabstro-logo.png` | App logo — already placed by user in `/public/logo.png`                                                                   | Any        | PNG transparent        | Navbar (already integrated)      |

## Notes

- **No external images are required** for the page to render correctly. All visuals use inline SVGs, CSS gradients, and Unicode literary ornaments (❦ ✦ ❧).
- The typewriter animation, scroll-reveal fade-ins, and card hover effects are all pure CSS/JS — no external libraries needed.
- Fonts are loaded via Google Fonts CDN: **Playfair Display**, **Lora**, and **Cormorant Garamond**.
