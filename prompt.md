# Build Brief — A Personal Journal for Nindyazasha

## Project instruction

Redesign the **existing website project** in this repository. Do not create a new application or scaffold a replacement. Inspect the current codebase first, then transform its visual environment, content model, sections, interactions, and responsive styling into a personal digital journal / keepsake gift.

This is a gift made by **Syauqi Abid** for **Nindyazasha**. The intended recipient is the user's crush. Keep the writing sincere, thoughtful, warm, and respectful. Do not assume the feelings are mutual or that the people are already in a relationship. The website should feel like a meaningful surprise, not a demand for a response.

Follow `agent.md` (and `AGENTS.md`, if present) for repository workflow and `design.md` for the complete visual system.

---

## 1. Creative brief

### Working identity

- Recipient: **Nindyazasha**
- Made by: **Syauqi Abid**
- Working title: **Nindyazasha & Syauqi Abid**
- Homepage name lockup: **Nindyazasha / & / Syauqi Abid**
- Supporting line: **A little digital keepsake, made with care.**
- Format: one-page personal digital journal / memory-inspired keepsake.
- Visual theme: **Lemon Cream × Sleepy Blue** — warm cream, butter lemon, soft lime, sleepy blue, powder blue, sage, and deep slate.

### Purpose

Create a polished, thoughtful website that Nindyazasha can open and explore at her own pace. It should feel like opening a small journal made especially for her: a gentle introduction, a sequence of short chapters, optional photographs if supplied, a personal letter, and a quiet sign-off.

The experience should reward curiosity and feel personal without becoming overly sentimental, theatrical, or emotionally pressuring. The opening screen must feature both names — Nindyazasha and Syauqi Abid — as the primary title; do not open with “Dear Nindyazasha.”

### Audience

One intended recipient, primarily viewing on a phone. The layout must also feel complete and editorial on desktop.

### Tone of voice

- Sincere, warm, gentle, and natural.
- Personal rather than corporate.
- Short, thoughtful sentences; allow longer letter paragraphs when useful.
- A little playful in small details, but not childish.
- No sales language, fake urgency, or overblown declarations.
- Do not use generic marketing clichés such as “elevate,” “curated,” “unlock your potential,” or “the ultimate experience.”
- Never pressure Nindyazasha to reply, sign up, share information, or return affection.

### Content integrity

Only the following personal facts are known: the recipient is Nindyazasha, the creator is Syauqi Abid, and this is a surprise website gift for the user's crush. Do not invent shared events, memories, inside jokes, dates, locations, personality traits, hobbies, photos, or relationship status. Personal writing that needs those details must be made easy for Syauqi to edit in one content file. Until real details are supplied, use safe, general, sincere copy.

---

## 2. Work with the existing application

1. Inspect the repository before changing it: package scripts, framework, dependency versions, lockfile, source tree, styles, assets, existing components, and existing behavior.
2. Preserve the current framework, package manager, build setup, and architecture wherever practical. The original starter prompt described Vite 5 + React 18 + TypeScript + Tailwind CSS 3.4, but the installed project files are authoritative. Do not migrate versions or regenerate the project without a concrete reason.
3. Reuse and refactor existing components. This is a complete redesign of the site experience, **not** a new project generated beside it.
4. Map old fashion-drop components into the new journal sections. Delete unused fashion-only code only after checking imports and references.
5. Keep the existing build command and verify it after the redesign.
6. Use existing animation libraries if already installed. Prefer Motion (`motion/react`) if present. Do not add GSAP, a UI kit, MCP, or extra dependencies just for decoration.
7. The old Three.js / React Three Fiber / Drei setup is not required for this new design. Remove those dependencies only if the repository confirms that no remaining feature uses them. Do not keep the old 3D chrome wordmark just to preserve the original template.

### Suggested file responsibilities

Adapt these names to the real project rather than forcing a new structure:

- `src/content.ts`: all visible text, labels, chapter copy, gallery paths, letter text, footer credit, and section settings.
- Existing root/App component: owns the selected chapter and letter open state, then passes them to sections.
- Existing global stylesheet: CSS variables, font imports, global background, responsive foundations, keyframes, reduced-motion overrides.
- Existing component directory: Header, Hero, IntroRibbon (optional), ChapterRail, ChapterReader, Gallery (conditional), LetterReveal, GentleReminders, Footer, and small decorative components.
- `src/lib/`: only retain/add small helpers that the current architecture needs.

Do not create duplicate content stores or duplicate design tokens.

---

## 3. Technical expectations

### Framework and build

- Preserve the exact versions and scripts already used by the current project.
- If it is still the original Vite/React/TypeScript/Tailwind project, keep that stack.
- Preserve the current `base` URL behavior, static asset paths, TypeScript settings, and build output configuration unless a bug requires a change.
- The project should remain deployable as a static website using its existing build setup.
- No backend, database, authentication, checkout, external API, analytics, or tracking is needed.
- Do not add external runtime script tags, remote font CDNs, or remote image dependencies.

### Fonts

Preferred direction:

- Display: Cormorant Garamond, 400/500/600.
- Body/UI: Manrope, 400/500/600/700.
- Metadata: DM Mono, 400/500.

Use local/self-hosted Fontsource packages if compatible with the current app. Inspect existing font packages first; install only the minimum necessary. If the desired font packages cannot be added safely, use `Georgia, serif`, the system sans-serif stack, and monospace fallbacks. Never fetch fonts from Google Fonts at runtime.

### Styling

- Follow every token in `design.md`.
- Use CSS custom properties as the primary color source.
- If Tailwind is already configured, expose the same tokens through `theme.extend`; do not create competing palettes.
- Prefer CSS gradients, subtle borders, paper-like surfaces, restrained soft shadows, and SVG/CSS ornamental details.
- No black/ultraviolet page ground, chrome-metal typography, neon pink/cyan, acid yellow, or holographic borders.

### Images and assets

- Inspect existing image assets before replacing them.
- Do not use fashion model/product photos in the new journal.
- Do not fetch or invent personal photographs of either person.
- Use real local images supplied by Syauqi only. If no suitable photos exist, hide the gallery section or use abstract CSS/SVG decoration that does not pretend to be a real memory.
- Any real photo used should have a useful alt description. Decorative images should use empty alt text or be hidden from assistive technology.
- Keep Vite base-path compatibility for local assets.

---

## 4. Design system

The authoritative detail is in `design.md`. Implement this palette:

| Token | Hex | Usage |
|---|---|---|
| Warm Cream | `#F8F6ED` | Main page ground and reading surface |
| Butter Lemon | `#F5EFBF` | Warm glow, gentle highlights |
| Soft Lime | `#D9E6B8` | Small fresh accents and botanical details |
| Sleepy Blue | `#DCEAF2` | Cool atmospheric glow and large quiet surfaces |
| Powder Blue | `#B8D1E2` | Secondary panels and active states |
| Sage | `#AEBEAA` | Supporting accent |
| Blue Grey | `#879EAC` | Muted metadata and icon detail |
| Deep Slate | `#43596A` | Primary readable text and strong detail |

### Opening gradient

The first screen needs a large, softly blended gradient over Warm Cream:

- Butter Lemon glow toward upper-left.
- Sleepy/Powder Blue glow toward upper-right.
- Soft Lime haze around the lower-center/lower-left.
- The center remains light and readable.
- Gradient movement, if used, must be slow and restrained.

### Typography

- Editorial serif for hero title, section headings, and letter title.
- Clean sans-serif for body text, buttons, and navigation.
- Small mono labels for chapter numbering and quiet annotations only.
- Avoid all-caps as the default. Use sentence case and generous line spacing.

### Layout

- Max content width approximately 1200–1240px.
- Desktop gutters 40px; mobile gutters 18–20px.
- Desktop section spacing 104–120px; mobile 64–76px.
- 8px base spacing scale.
- Main cards 22–28px radius; soft windows 20px; form/input-like controls 14–16px; buttons/chips capsule-shaped.
- Build mobile-first for approximately 390px width and test at desktop width too.

---

## 5. Page structure and experience

Build a single, connected page. All sections share a consistent visual rhythm and content source.

### 5.1 Global app and content state

Create one central content object for:

- Site title, creator, recipient, and footer sign-off.
- Header navigation labels.
- Hero eyebrow, headline, subtitle, and CTA labels.
- Optional ribbon text.
- Chapter data and reading content.
- Optional gallery items.
- Final letter content and open/close labels.
- Gentle reminder accordion items.
- Required attribution link if the underlying VibeFather template/code/assets are retained.

State should remain small and predictable:

- `activeChapterId`: currently selected chapter.
- `isLetterOpen`: whether the letter is expanded.
- Optional `activeGalleryIndex` only if a gallery is actually present.

Do not keep state that no longer serves the journal. Remove fashion state such as `activeProductId`, `selectedSize`, stock state, waitlist status, queue number, countdown target, and cart-like behavior.

Suggested initial content model (adapt to the existing code conventions):

```ts
export const siteContent = {
  recipient: "Nindyazasha",
  creator: "Syauqi Abid",
  title: "Nindyazasha & Syauqi Abid — A Personal Journal",
  navMark: "N + S",
  hero: {
    eyebrow: "A PERSONAL JOURNAL",
    nameLockup: {
      firstName: "Nindyazasha",
      connector: "&",
      secondName: "Syauqi Abid"
    },
    subtitle: "A little digital keepsake, made with care.",
    primaryAction: "Explore the journal",
    secondaryAction: "Read the letter"
  },
  chapters: [
    {
      id: "hello",
      number: "01",
      title: "A little hello",
      summary: "Some words I wanted to leave here for you.",
      body: [
        "I wanted to make you something a little different — a small place you can open whenever you feel like it.",
        "No big occasion needed. Just a thoughtful little thing, made with care."
      ]
    },
    {
      id: "little-things",
      number: "02",
      title: "The little things",
      summary: "A few thoughts worth keeping.",
      body: [
        "Some things are better said gently and without a big explanation.",
        "This space is here for the words I wanted to put somewhere, rather than leave unwritten."
      ]
    },
    {
      id: "cloudy-days",
      number: "03",
      title: "For a cloudy day",
      summary: "A gentle reminder for whenever you need one.",
      body: [
        "I hope you get soft days, kind people, and enough room to be yourself.",
        "You do not have to have everything figured out all at once."
      ]
    },
    {
      id: "one-more-note",
      number: "04",
      title: "One more note",
      summary: "A quiet ending, with no expectations attached.",
      body: [
        "That's all this is: a small gift, shared sincerely and without any pressure to respond.",
        "Thank you for taking a little time to open it."
      ]
    }
  ],
  gallery: [],
  letter: {
    title: "A letter for you",
    greeting: "Dear Nindyazasha,",
    paragraphs: [
      "I wanted to make something that felt a little more personal than an ordinary message.",
      "I hope this small corner of the internet brings a little warmth to your day.",
      "With care,\nSyauqi Abid"
    ],
    openLabel: "Read my letter",
    closeLabel: "Fold the letter"
  }
};
```

This is safe starter copy, not a claim about shared history. Syauqi may replace it with his own words. Do not invent more personal details to make it sound specific.

### 5.2 Header

Create a floating navigation capsule with:

- A small, quiet journal mark (simple star, flower, or handwritten initial treatment).
- Compact brand/site mark `N + S`, with an accessible full name such as `Nindyazasha & Syauqi Abid`. Do not use `Dear Nindyazasha` as the site brand or homepage title.
- Anchor links: `The chapters`, `Little moments` (only if gallery exists), `The letter`.
- A compact `Read the letter` action on desktop if it fits without crowding.

Layout:

- Fixed or sticky capsule near the top, approximately 16px from the viewport edge.
- Desktop max-width approximately 1120px, height approximately 58–64px.
- Warm translucent surface with a subtle border and restrained backdrop blur.
- On mobile, collapse to a clean, accessible menu or a compact set of links. No hover-only navigation.
- Add appropriate scroll offset so anchor headings are not hidden under the header.

Motion:

- A small height/spacing adjustment on scroll is acceptable, but do not make the header jump or distract.
- Use reduced-motion-safe transitions.

### 5.3 Hero — the two-name opening

This is the emotional first impression. Do not use the old fashion-drop 3D wordmark or countdown. The first screen must introduce **both names** as its main visual, not a greeting addressed only to Nindyazasha.

Content:

- Eyebrow: `A PERSONAL JOURNAL`.
- Main name lockup, in this exact order and spelling: `Nindyazasha` / `&` / `Syauqi Abid`.
- Supporting line: `A little digital keepsake, made with care.`
- Primary CTA: `Explore the journal` → scrolls to the chapter section.
- Secondary CTA: `Read the letter` → scrolls to the letter section.

Composition and hierarchy:

- Make `Nindyazasha` and `Syauqi Abid` the dominant first-screen focal point. Give both names equal typographic importance; place a smaller, lighter ampersand between them.
- Use a graceful editorial serif, ideally centered as three lines on desktop and mobile: first name, ampersand, second name. A carefully balanced two-line variation is acceptable only if both names remain equally prominent.
- Do not put `Dear Nindyazasha` above, instead of, or more prominently than the two-name lockup. The phrase may be used later as the greeting inside the letter only.
- Do not label the two people as a couple or imply mutual feelings. The name lockup is simply the identity of this personal keepsake.

Layout:

- Spacious first screen, minimum height around `min-height: max(88svh, 680px)` where practical.
- Center or slightly off-center editorial composition; maintain good reading order.
- Broad layered cream/lemon/lime/blue gradient as specified in `design.md`.
- Use `clamp(46px, 8vw, 104px)` as an initial display scale, then tune each name independently so both fit without awkward wrapping. On a 390px viewport, keep safe side gutters and ensure `Nindyazasha` and `Syauqi Abid` remain fully visible.
- Keep the ampersand smaller (approximately 0.45–0.60 of the name size) with open vertical space around it.
- Add a few small ornamental details such as a star, cloud, subtle flower, or fine hand-drawn line. Avoid clutter.
- Optional small paper-like floating note panel may show one short line from the safe starter copy, but must not compete with the names.
- Keep content readable over the gradient; do not place low-contrast text over busy art.

Motion:

- Reveal the first and second names with a calm, coordinated fade/settle. The ampersand may appear between them with a slight delay. Keep the complete lockup visible quickly; never make visitors wait to read the names.
- A low-amplitude gradient drift is allowed.
- No sticker slam, particle explosion, 3D spin, countdown animation, or intense parallax.

### 5.4 Optional quiet ribbon — a line of little things

This section replaces the fashion-drop marquee. It is optional; omit it if it makes the page feel too busy.

Suggested text fragments:

- `little things`
- `kind thoughts`
- `notes to keep`
- `a page just for you`
- `made with care`

Design:

- A thin, soft cream/blue/lime band or gently angled paper strip.
- Use small stars or flower marks between phrases.
- Keep the background low contrast and the typography elegant.
- If animated, make it very slow and pause on hover/focus. A static ribbon is preferred.
- Never use drop numbers, stock counts, scarcity, sales phrases, or a countdown.

### 5.5 Chapter index — four little chapters

This replaces the fashion-piece carousel.

Section id: `chapters`.

Heading: `A few little chapters`.
Intro: `Take your time. There's no particular order to read them in.`

Create four chapter cards using the central content data:

1. **A little hello** — a gentle opening note.
2. **The little things** — a place for thoughtful words and appreciation.
3. **For a cloudy day** — a reassuring reminder.
4. **One more note** — a quiet closing thought.

Card composition:

- Editorial chapter number (`01`, `02`, etc.) in small mono.
- Serif title.
- Short body summary in Manrope.
- Small abstract decoration, like a pressed-flower outline, cloud, star, folded corner, or pale color block.
- Use coordinated but subtly varied cream, butter-lemon, sleepy-blue, and soft-lime surfaces.
- Selected card uses a clear outline/background change and a small `OPEN` or selected marker; no neon border.

Behavior:

- Clicking/tapping a card updates `activeChapterId` and reveals or scrolls to its corresponding reader section.
- Keep the active chapter synchronized with any chapter reader navigation.
- Support keyboard activation and visible focus.
- On mobile, use either a vertical stack or a horizontally scrollable rail with snap points. Keyboard and screen-reader users must still be able to reach every card.
- Do not use drag-only interaction.

### 5.6 Chapter reader — the open journal page

Section id: `chapter-reading`.

Use a large paper-like reading surface. The active chapter data drives its number, title, summary, and paragraphs.

Layout:

- Desktop: balanced two-column arrangement if it improves the design—small decorative side note/illustration on one side and the reading card on the other.
- Mobile: one column, text first, no cramped sidebars.
- Reading surface may include a tiny chapter label, a fine divider, a generous serif title, and body copy at 16–18px with 1.65–1.8 line height.
- Use a subtle paper edge, soft blue tint, or butter-lemon note detail. Keep paragraphs comfortably narrow.

Behavior:

- Add previous/next chapter buttons only if they are useful and clearly labeled.
- Update the selected chapter when previous/next is used.
- At the last chapter, do not wrap unexpectedly to the beginning; use a clear end state or disable the next button.
- Avoid unnecessary page reloads or route changes.

### 5.7 Optional gallery — little moments

Section id: `moments` (render only when `gallery` contains real local assets).

Heading: `Little moments` or another content-driven title.

The gallery should be optional and data-driven. Only use photos Syauqi actually supplies and chooses to include. Do not fabricate shared memories or use fashion model images as personal photographs.

Design:

- A quiet scrapbook/photo-journal strip with varied but harmonious aspect ratios.
- Rounded paper frames, subtle borders, and gentle shadows.
- Captions are optional and must come from the content file.
- Images should use `object-fit: cover` only when the crop is intentional; preserve the subject.
- Add useful alt descriptions for meaningful photos; decorative images use empty alt text.

If there are no real gallery images, hide this section entirely rather than showing broken images, empty stock-photo frames, or instructions such as `Add photo here` to the recipient.

### 5.8 Final letter — the main keepsake moment

Section id: `letter`.

Heading: `A letter for you`.
Intro line: `Some things feel nicer when they're written down.`

Create a folded note/envelope treatment in the same palette. The button should say `Read my letter`.

Closed state:

- Show an elegant envelope or folded-paper card with the recipient's name.
- Button is a real button with accessible expanded state.

Open state:

- Reveal the letter content from the central content file.
- Use a gentle page/fold or height/opacity transition, not a long theatrical animation.
- The letter is plain, selectable text, not text baked into an image.
- Keep a clear `Fold the letter` control if closing is supported.
- Respect keyboard navigation and reduced motion.

The letter should not promise a relationship or require a response. Use the safe starter text from the content model until Syauqi supplies a more personal version.

### 5.9 Gentle reminders — a quiet final page

This replaces the original drop rules FAQ.

Heading suggestion: `A few things to remember`.

Use a small accordion or stacked note cards for a few gentle statements, such as:

- `You deserve kindness.`
- `It's okay to take your time.`
- `You don't need to have everything figured out today.`

Keep these as general supportive reminders, not claims about Nindyazasha's life. Store each title and answer in the central content file.

Behavior:

- Real buttons with `aria-expanded` and `aria-controls`.
- Clear focus state.
- One or more panels may be open, but behavior should be predictable.
- Animate height/opacity only if it remains accessible and reduced-motion-safe.

### 5.10 Footer — the quiet sign-off

Use a calm, light footer with:

- `Made with care by Syauqi Abid`.
- `For Nindyazasha`.
- Optional short sign-off from the content file.
- Optional subtle star/flower illustration.
- Preserve the small VibeFather template attribution and link if this project retains the original template code/assets and the license requires it. Do not remove required attribution casually.

No newsletter signup, social links, contact data, fake business address, fake email, or fabricated copyright year.

---

## 6. Shared interaction rules

- All section links scroll smoothly, except use instant/auto behavior when reduced motion is requested.
- Add `scroll-margin-top` to section targets to account for the floating header.
- Keep selection state centralized in the root component and pass it down to the chapter rail and reader.
- Make interactive elements work with pointer, touch, and keyboard.
- Use meaningful button names; avoid clickable `div` elements.
- Avoid fake success states and network-like spinners because there is no backend.
- Do not collect the recipient's email, name, phone, location, or any personal data.
- No waitlist, queue, ticket, reservation, shopping cart, payment, login, or account creation.
- No countdown: this gift should be available whenever she opens the link.

---

## 7. Responsive design

Prioritize mobile, especially 390px wide and a typical 844px-tall viewport.

### Mobile

- Header uses compact, accessible navigation.
- Hero title wraps into 2–3 deliberate lines without horizontal scrolling.
- Keep hero copy and actions comfortably spaced.
- Chapter cards stack or become a horizontally scrollable rail; they must not be clipped.
- Reading content is single-column with generous line-height.
- Letter card fills the available width and remains readable.
- Decorative elements are reduced so they never cover text.
- Touch targets should be at least 44×44px where practical.

### Desktop

- Use a max-width editorial layout.
- Preserve generous negative space.
- Chapter cards can use a four-column or asymmetrical grid where content fits.
- Reader and optional gallery may use two-column or staggered composition.
- Avoid making the site look like a dashboard with repeated equal cards in every section.

### All sizes

- No horizontal page overflow.
- No overlapping fixed header and hero text.
- No clipped focus rings.
- No hover-only content.
- Test at least one narrow mobile size and one desktop size if browser preview is available.

---

## 8. Accessibility and performance

- Semantic `header`, `nav`, `main`, `section`, and `footer` landmarks.
- One meaningful `h1`; section headings should follow a logical hierarchy.
- Visible keyboard focus at all times.
- Sufficient contrast using Deep Slate for primary text.
- Use `aria-expanded`, `aria-controls`, and appropriate button semantics for disclosure interactions.
- Honor `prefers-reduced-motion` and do not convey meaning through animation alone.
- Avoid unnecessary large dependencies, heavy canvas scenes, autoplay assets, and remote runtime requests.
- Lazy-load below-the-fold images where appropriate.
- Use local assets and preserve the static build path.
- Avoid layout shifts from images without dimensions/aspect ratios.

---

## 9. Remove or repurpose the old fashion-drop experience

The following old elements must disappear from the visible website and the user journey:

- Fashion brand/merchandise positioning.
- Drop number, drop date, live countdown, and scarcity messaging.
- Product carousel and garment cards.
- Product price, stock status, edition-size sticker, size selection, and spec table.
- Lookbook imagery showing fashion models/garments.
- Waitlist form, queue position, queue ticket, and fake submission state.
- Drop rules, shipping, returns, pickup, and restock FAQ.
- Chrome/ultraviolet/neon color system, liquid-metal 3D wordmark, chrome capsules, holographic borders, and aggressive sticker language.

Repurpose the underlying architecture where helpful:

| Old template concept | New journal equivalent |
|---|---|
| Fashion drop hero | Personal opening note |
| Countdown | Remove; no countdown needed |
| Marquee | Optional quiet ribbon of little things |
| Piece carousel | Four journal chapter cards |
| Piece detail and size picker | Selected chapter reader |
| Lookbook strip | Optional real-photo scrapbook gallery |
| Waitlist + queue ticket | Final letter reveal; no form or submission |
| Drop rules accordion | Gentle reminders |
| Fashion footer | Personal sign-off by Syauqi Abid |

---

## 10. Quality assurance and completion criteria

Before finishing:

1. Check the content file for all user-facing strings. Remove stale fashion copy from visible components.
2. Search the codebase for visible leftovers such as `Drop`, `stock`, `waitlist`, `sold out`, product prices, garment names, shipping, return policy, and size-picker labels. Keep only references needed for unused historical notes or legal attribution; do not leave old copy in the UI.
3. Verify every navigation link and button.
4. Verify chapter selection and chapter reader state stay synchronized.
5. Verify letter open/close behavior.
6. Verify the gallery is hidden when there are no supplied images.
7. Verify keyboard flow, focus indicators, and reduced-motion behavior.
8. Check mobile and desktop layouts if a browser preview is available.
9. Run the existing build, typecheck, lint, or test scripts found in the repository. Fix issues caused by the redesign.
10. Report accurately which files changed, what was reused, what was removed, where the copy/photos can be edited, and whether the build passed.

Do not claim deployment or browser verification unless it actually happened.

---

## 11. Final creative standard

The finished site should feel like someone took time to make a small, beautiful place for one person. It should be polished but not flashy, romantic in atmosphere but respectful in wording, visually rich but easy to read, and personal without inventing private details.

The first screen should make her curious. The chapters should invite her to explore. The letter should feel like the heart of the gift. The final sign-off should leave her with warmth, not pressure.
