# UZPIC AI

UZPIC AI — responsive, static front-end for a multilingual creative AI website.

## Included
- Uzbek, English and Russian interface
- Responsive landing page and creative studio
- AI chat connected to the third-party Pollinations legacy OpenAI-compatible endpoint
- Browser Text-to-Speech for reading chat answers aloud (available voices depend on the device/browser)
- Prompt-based image generation using the third-party Pollinations image endpoint
- Image aspect ratios: 1:1, 16:9 and 9:16
- Styles: Realistic, Anime, 3D, Roblox, 2D and Stickman
- Prompt guidance for named historical people and several city prompts
- Image preview and download/open controls
- Telegram contact: https://t.me/rustam_bro

## Important limitations
- The AI chat and image generator rely on external services. Their availability, speed, accuracy, free quotas, and watermark behavior are controlled by those providers and cannot be guaranteed.
- The image service may rate-limit requests or fail temporarily. Image generation can interpret prompts incorrectly.
- Browser Text-to-Speech depends on installed device voices. Uzbek voice availability varies by device.
- Email sign-in, account creation, saved chat history across devices, and a user database are not connected. The sign-in form is only a placeholder.
- This is a static GitHub Pages site. Do not put private API keys in browser JavaScript. A production account system or private API integration requires a secure backend.

## Deployment
GitHub Actions deployment for the latest update completed successfully. The public site is:
https://hammatinchmi-code.github.io/uzpic-ai/
