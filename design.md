---
name: "Nindyazasha Personal Journal — Lemon Cream × Sleepy Blue"
intent: "A thoughtful, dreamy digital keepsake made by Syauqi Abid for Nindyazasha"
colors:
  warm_cream: "#F8F6ED"
  butter_lemon: "#F5EFBF"
  soft_lime: "#D9E6B8"
  sleepy_blue: "#DCEAF2"
  powder_blue: "#B8D1E2"
  sage: "#AEBEAA"
  blue_grey: "#879EAC"
  deep_slate: "#43596A"
typography:
  display: { family: "Cormorant Garamond", weights: [400, 500, 600] }
  body: { family: "Manrope", weights: [400, 500, 600, 700] }
  mono: { family: "DM Mono", weights: [400, 500] }
spacing: "8px base. Desktop sections use approximately 104–120px vertical spacing; mobile sections use 64–76px. Content max-width 1200–1240px, with 40px desktop gutters and 18–20px mobile gutters. Card gap 20–24px."
radius: "Large journal panels 28px; cards 22–26px; soft windows 20px; inputs 14–16px; pills 999px. Use paper-like silhouettes, not sharp retail boxes."
motion: "Subtle page-turn, paper-settle, slow gradient drift, gentle float, and soft hover lift. Honor prefers-reduced-motion."
---

# Nindyazasha Personal Journal — Design System

Apply this design system to the existing website. It is a full visual and content redesign of an existing project, not a request to scaffold a new application.

The design should feel like a carefully made digital keepsake: a quiet summer afternoon, a handwritten note, a pale blue sky, warm paper, and a few pressed botanical details. It should be personal and sincere without feeling childish, overly sugary, generic, or emotionally demanding.

## 1. Color system

| Token | Hex | Role |
|---|---|---|
| Warm Cream | `#F8F6ED` | Main page ground, reading surfaces, footer backgrounds |
| Butter Lemon | `#F5EFBF` | Warm light, gentle highlight, soft gradient glow |
| Soft Lime | `#D9E6B8` | Restrained fresh accent, botanical details, active markers |
| Sleepy Blue | `#DCEAF2` | Cool atmospheric gradient, large quiet surfaces |
| Powder Blue | `#B8D1E2` | Secondary panels, selected states, soft buttons |
| Sage | `#AEBEAA` | Supporting accent, dividers, illustration details |
| Blue Grey | `#879EAC` | Muted metadata, icons, quiet secondary details |
| Deep Slate | `#43596A` | Main typography, high-contrast labels, focus/active detail |

### Color balance

Use the palette approximately as follows:

- 60% Warm Cream
- 15% Sleepy Blue
- 10% Butter Lemon
- 10% Soft Lime
- 5% Deep Slate and supporting accents

These percentages describe the overall impression, not a strict per-component formula. Keep the page light and spacious. Deep Slate is the primary text color; do not use pale blue or sage for long body copy where contrast becomes weak.

### Main hero gradient

Use a broad, soft, atmospheric gradient. Recommended CSS direction:

```css
background:
  radial-gradient(ellipse at 12% 20%, rgba(245, 239, 191, .95), transparent 48%),
  radial-gradient(ellipse at 85% 18%, rgba(184, 209, 226, .78), transparent 48%),
  radial-gradient(ellipse at 48% 95%, rgba(217, 230, 184, .80), transparent 54%),
  linear-gradient(135deg, #F8F6ED 0%, #F1F0E4 52%, #DCEAF2 100%);
```

The gradient should look like soft sunlight meeting a cloudy blue sky. Keep the transitions diffuse. Avoid hard bands, high saturation, neon glows, black backgrounds, chrome, and metallic reflections.

## 2. Typography

### Display

Use **Cormorant Garamond** (400/500/600) for the main title, chapter headings, letter title, and occasional editorial statements. It should feel graceful and literary, not ornate. Use sentence case or title case; do not turn every heading into uppercase.

Suggested scales:

- Hero headline: `clamp(48px, 8vw, 104px)`, line-height 0.98–1.08, slightly negative tracking.
- Section heading: `clamp(34px, 5vw, 64px)`, line-height 1.05–1.12.
- Chapter title: `clamp(25px, 3vw, 36px)`.
- Letter title: `clamp(36px, 5vw, 60px)`.

### Body and UI

Use **Manrope** (400/500/600/700) for paragraphs, navigation, buttons, and controls.

- Body: 16–18px, line-height 1.65–1.8.
- Small supporting text: 13–14px, line-height 1.5.
- Buttons: 14–15px, weight 600.
- Keep paragraphs to a readable width, approximately 58–68 characters per line.

### Metadata

Use **DM Mono** (400/500) sparingly for dates, chapter numbers, small labels, and tiny annotations. Typical size 10–12px with 0.06–0.10em tracking. It is a detail, not the dominant typographic voice.

Self-host fonts using the project's existing Fontsource setup where possible. Never use remote font CDNs. If the suggested families are not available, use a graceful stack: `Georgia, serif`; system sans-serif; and monospace.

## 3. Layout and spacing

- Use an 8px spacing scale.
- Content max-width: 1200–1240px.
- Desktop side gutters: 40px.
- Mobile side gutters: 18–20px.
- Desktop section spacing: approximately 104–120px vertical.
- Mobile section spacing: approximately 64–76px vertical.
- Chapter card gap: 20–24px.
- Text blocks should not run edge to edge; use deliberate reading widths and generous negative space.
- Use a calm editorial grid. It may be asymmetrical, but it must remain balanced and predictable.
- Avoid the repetitive three-identical-card pattern everywhere. Vary section composition while keeping consistent tokens and rhythm.

## 4. Shape, surfaces, and depth

- Main journal panels: 28px radius.
- Cards: 22–26px radius.
- Soft floating windows: 20px radius.
- Inputs: 14–16px radius.
- Buttons and small chips: 999px capsule radius.
- Borders: warm grey/blue tinted, generally 1px and low contrast.
- Shadows: broad, very soft, low-opacity, warm or blue-grey tinted. Avoid heavy black drop shadows.
- Use subtle paper textures, faint grain, translucent surfaces, inset highlights, or layered paper edges only when they help the journal metaphor.
- Avoid excessive glassmorphism. A few softly translucent elements are enough.

## 5. Components and visual language

### Header

A floating, centered, soft translucent capsule near the top edge. Use a cream/blue-tinted surface, subtle border, and restrained backdrop blur. On mobile, reduce navigation to a clear menu or compact set of visible links; never hide essential navigation behind hover.

### Hero — the two-name opening

The first screen must introduce **both people by name**. Its dominant typographic lockup is:

```text
Nindyazasha
    &
Syauqi Abid
```

Treat the two names as a paired editorial composition with equal importance. Use Cormorant Garamond, a graceful scale, careful line spacing, and balanced alignment. The ampersand should be smaller and lighter, acting as a quiet connector rather than competing with either name. On narrow screens, keep the names on separate intentional lines and make sure neither is clipped or forced into awkward letter-by-letter wrapping.

Do **not** use `Dear Nindyazasha` as the homepage title or opening headline. A greeting such as that may still appear inside the later letter section. A small eyebrow such as `A PERSONAL JOURNAL` and a restrained supporting line such as `A little digital keepsake, made with care.` may sit around the name lockup, but must remain secondary. The first screen should not imply a mutual relationship or label the two people as a couple.

Keep the warm-to-cool layered gradient and generous breathing room. The display treatment should be typographic and graceful—not a 3D chrome wordmark. Small ornamental details may include a star, cloud, tiny flower, paper stamp, or hand-drawn line, but use them selectively.

### Chapter cards

Treat these as journal chapters or folded note cards, not product cards. Use editorial numbering, distinct but coordinated surfaces, thoughtful short descriptions, and one clear interaction. Selected state should be indicated by a calm border, background shift, or small marker—not a neon glow.

### Chapter reader

Use a large, comfortable reading surface with a clear chapter label, title, copy, and optional supporting detail. Make the selected chapter obvious. Ensure text remains readable on both cream and blue-tinted surfaces.

### Gallery / scrapbook

Only show real photos supplied by Syauqi. Use local assets. If no real photos exist, hide the gallery or use clearly abstract decorative art. Never fabricate shared memories or imply that stock imagery depicts the two people.

### Letter reveal

The final letter should feel like opening a folded note or envelope. Keep the animation soft and short. The letter must remain readable, selectable, and accessible after opening.

### Footer

End quietly with a brief sign-off from Syauqi Abid to Nindyazasha. Keep any required VibeFather attribution in a small, readable footer credit if the project uses its template/code/assets under the stated license.

## 6. Motion and transitions

Motion should suggest paper, breeze, page turns, and gentle light—not a fashion launch or tech demo.

- Hero gradient: slow drift of approximately 5–6% over 18–24 seconds; pause or simplify under reduced motion.
- Section entrances: opacity 0→1 and translateY 12–18px over 400–550ms, once per section, with small stagger only when useful.
- Cards: subtle hover lift of 2–4px and a calm border/background transition, 180–260ms.
- Chapter selection: a soft 180–260ms state transition; no aggressive scale pop.
- Decorative floating details: small 3–5px movement over 5–8 seconds, and never near important text.
- Letter reveal: a gentle opacity/height or page-fold animation, approximately 300–500ms.
- No infinite marquee is required. If a quiet text ribbon is used, keep it static by default or extremely slow and pause it for hover/focus.
- No autoplay music, audio, or video.
- No 3D metal shader, cursor tilt, intense sheen, confetti, shake, flash, or loud spring motion.

For `prefers-reduced-motion: reduce`, remove nonessential drift, float, scroll-triggered entrances, and page-turn animation. Content must appear immediately and remain fully usable.

## 7. Imagery and decoration

The page should not contain fashion garments, product photography, stock models, shopping imagery, or fake couple photographs.

Preferred imagery, only when it fits the content:

- Real photos supplied by Syauqi.
- Personal photos explicitly approved by the user for this project.
- Soft sky, sunlight, paper, pressed flowers, botanical details, clouds, or quiet abstract textures as decoration.
- CSS illustrations and inline SVGs for stars, small flowers, envelope outlines, page corners, and simple doodles.

Keep decorative art low-contrast and secondary. Do not let it compete with the words.

## 8. Accessibility and contrast

- Use Deep Slate `#43596A` for primary text on light surfaces.
- Check text contrast for all muted labels and button states; do not assume Blue Grey or Sage is sufficiently dark for small text.
- Focus indicators must be clearly visible. A 2px Deep Slate or Powder Blue/Deep Slate outline with offset is acceptable.
- Interactive elements need accessible names and keyboard states.
- Do not rely on color alone to communicate selected/expanded state.
- Keep touch targets comfortably sized (aim for at least 44×44px).
- Respect reduced-motion preferences.

## 9. Do / Don't

### Do

- Make the page feel like a personal digital journal and keepsake.
- Use cream as the foundation, sleepy blue as atmosphere, lemon as warmth, and soft lime as a fresh accent.
- Use whitespace, careful typography, tactile surfaces, gentle ornaments, and a coherent responsive system.
- Keep all writing editable in one content source.
- Use real supplied photos only.

### Don't

- Do not retain fashion-drop language, prices, stock states, size chips, checkout, waitlist, queue ticket, fake sales counts, or a drop countdown.
- Do not use the old black/ultraviolet/chrome/neon palette.
- Do not make it look like a generic SaaS dashboard, storefront, wedding invitation, or mass-produced AI landing page.
- Do not invent memories, intimate details, or Nindyazasha's feelings.
- Do not autoplay music or force the recipient to submit information.
- Do not use decorative animation that makes reading difficult.
