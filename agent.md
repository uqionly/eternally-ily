# Agent Instructions — Nindyazasha Personal Journal

> These are project-level instructions for Codex and other coding agents. Apply them to the existing repository. This is a redesign of an existing website, not a greenfield rebuild.

## 1. Mission

Transform the existing VibeFather-inspired Y2K Chrome Fashion Drop Page into a personal digital journal / keepsake gift made by **Syauqi Abid** for **Nindyazasha**.

The finished website must feel thoughtful, calm, intimate, editorial, dreamy, and carefully made. Its visual world is **Warm Cream × Butter Lemon × Soft Lime × Sleepy Blue**. It must no longer look or behave like a fashion-drop storefront.

The emotional tone is sincere and affectionate without assuming that the feelings are reciprocated or that the two people are already in a relationship. Do not make the recipient feel pressured to respond, sign up, or reciprocate.

## 2. First rule: preserve the existing project

Before editing anything:

1. Inspect the repository tree, `package.json`, lockfile, Vite/Tailwind/TypeScript configuration, `src/`, `public/`, existing assets, and current build scripts.
2. Identify the actual framework, versions, routing approach, component conventions, and any existing working interactions.
3. Reuse the project's current stack and architecture wherever practical. Do **not** scaffold a new Vite app, replace the package manager, regenerate the lockfile unnecessarily, or migrate frameworks just to match an old prompt.
4. Keep useful components, utilities, accessible patterns, and working responsive behavior. Refactor in place.
5. Remove or repurpose fashion-drop-specific UI only after tracing its imports and confirming it is no longer needed.
6. Do not delete files or dependencies merely because they are not immediately visible. Verify usage first.

The previous template prompt described Vite 5, React 18, TypeScript, Tailwind CSS 3.4, Motion, Three.js, React Three Fiber, Drei, and Lucide. Treat those as the **expected original stack**, not permission to overwrite the versions already installed. Preserve the versions in the repository. Keep Three.js only if the existing project still needs it for another feature; the new journal hero does not require the old liquid-metal shader or 3D wordmark.

## 3. Files and source of truth

- `design.md` is the visual system. Follow it for colors, typography, layout, imagery, and motion.
- `prompt.md` is the product brief and complete page specification.
- Keep all displayed copy, section labels, chapter data, letter text, gallery items, and navigation labels in the project's existing content source. Prefer `src/content.ts` if that convention already exists or fits the project.
- Components should render data; they should not contain scattered hard-coded paragraphs or duplicated copy.
- Keep one source of truth for color tokens. Define CSS custom properties in the global stylesheet and map them into Tailwind only if Tailwind is already used.
- Keep existing asset paths and imports valid. Use local assets and `import.meta.env.BASE_URL` where the current Vite project requires it.

## 4. Non-negotiable visual direction

Use the **Lemon Cream × Sleepy Blue** palette:

- Warm Cream `#F8F6ED`
- Butter Lemon `#F5EFBF`
- Soft Lime `#D9E6B8`
- Sleepy Blue `#DCEAF2`
- Powder Blue `#B8D1E2`
- Sage `#AEBEAA`
- Blue Grey `#879EAC`
- Deep Slate `#43596A`

The first screen should use a broad, soft, layered gradient: warm lemon light toward the upper-left, powder/sleepy blue toward the upper-right, and a restrained soft-lime haze toward the lower area, all over warm cream. Gradients must blend naturally with no harsh color bands.

**Homepage identity is both names together.** The first screen's dominant visual must be the two names `Nindyazasha` and `Syauqi Abid`, arranged as a balanced editorial name lockup with a smaller ampersand between them (for example, `Nindyazasha` / `&` / `Syauqi Abid`). Give both names clear visual importance. Do not lead with `Dear Nindyazasha`, a greeting, or a generic title. The small supporting line may identify the page as a personal journal, but the two names must remain the first-screen focal point. This is a personal gift, not a declaration that a relationship is mutual; do not imply relationship status.

The old ultraviolet/black ground, chrome lettering, holographic borders, neon pink/cyan accents, metallic 3D wordmark, acid-yellow stickers, fashion cards, and scarcity graphics are not part of the new identity. Do not retain them as decorative leftovers.

Use editorial serif display typography with a clean sans-serif body and a restrained mono face for tiny labels. Prefer self-hosted Fontsource packages only when compatible with the installed stack. Suggested families:

- Display: Cormorant Garamond, weight 400/500/600
- Body/UI: Manrope, weight 400/500/600/700
- Metadata: DM Mono, weight 400/500

If those packages are not installed, inspect the current typography setup and add only what is needed. Use graceful local fallbacks (`Georgia`, system sans-serif, and monospace). Do not load fonts from Google Fonts or remote CDNs.

## 5. Content integrity and personal boundaries

Only use the facts already supplied:

- Recipient: Nindyazasha
- Creator/sender: Syauqi Abid
- Purpose: a personal website gift for the user's crush

Do **not** invent:

- Shared memories, dates, locations, inside jokes, conversations, or events.
- Nindyazasha's personality, appearance, preferences, hobbies, or life circumstances.
- A relationship status, mutual feelings, promises, or future plans.
- Photos of the two people or personal images that have not been provided.

Use gentle, non-specific starter copy where needed. Make personal content easy for Syauqi to replace in one content file. Use clearly marked developer-only placeholders or empty arrays for details that require real memories/photos; never expose `TODO`, dummy names, fake dates, fake statistics, or template instructions in the finished UI.

Do not create a countdown, waitlist, queue, fake visitor count, scarcity message, product price, inventory, size picker, checkout, or purchase flow. This is a gift, not a store.

## 6. Interaction and accessibility rules

- Every interactive control must work and must be keyboard accessible.
- Use semantic landmarks, correct heading order, descriptive buttons/links, visible focus states, and sufficient color contrast.
- The horizontal chapter rail must support touch scrolling, mouse/trackpad scrolling, and keyboard access. Do not make dragging the only way to use it.
- Use `prefers-reduced-motion` to disable or simplify decorative movement and scroll-triggered effects.
- Do not autoplay music, video, or audio. If a user-provided audio feature exists, make playback opt-in with a visible control.
- Do not use fake form submission or claim that data was sent. Avoid collecting personal information; no backend or external API is required for this gift.
- Avoid modal traps. If using a dialog, implement focus management, Escape-to-close, and return focus to the opener. Prefer an inline expandable letter reveal if it is simpler and more accessible.
- Never communicate success before an actual action has completed.

## 7. Motion principles

Motion should feel like a page turning, paper settling, or a soft breeze—not a product launch.

- Keep transitions subtle and purposeful, generally 180–500ms.
- Use restrained fade/translate entrances, gentle gradient drift, tiny decorative float, soft card hover lift, and a calm envelope/letter reveal.
- Do not use 3D chrome text, cursor-following metallic sheen, aggressive tilts, confetti bursts, shaking, flashing, or constant motion that competes with reading.
- Keep motion on the compositor where practical (`transform` and `opacity`).
- Disable nonessential movement for reduced-motion users.
- Prefer the Motion library already in the project if installed (`motion/react`); otherwise use lightweight CSS transitions. Do not add GSAP or another animation dependency without a demonstrated need.

## 8. Asset rules

- Audit `public/` and existing imported images before changing them.
- Do not reuse fashion-product/model images as if they were personal memories.
- Do not invent or fetch private-looking photos of Nindyazasha or Syauqi.
- Prefer real images supplied by Syauqi. Until they exist, use graceful CSS/illustrative placeholders or hide the optional gallery section.
- Keep decorative visual details lightweight: paper grain, soft botanical line art, tiny stars, clouds, pressed-flower-like motifs, subtle page edges, or abstract shapes.
- No remote runtime assets, remote scripts, CDN fonts, analytics, tracking, or external APIs.
- If the project is derived from the VibeFather template and uses its licensed assets/code, preserve the required attribution in the footer and respect the stated CC BY-NC 4.0 non-commercial terms. Do not imply that the license allows commercial use.

## 9. Responsive behavior

Design mobile-first, especially for a 390px-wide phone viewport.

- Desktop content max-width: approximately 1200–1240px.
- Desktop outer gutters: 40px; mobile gutters: 18–20px.
- Desktop section spacing: approximately 104–120px; mobile: 64–76px.
- Chapter cards should become a touch-friendly horizontal rail or a single-column stack on small screens.
- The hero headline must wrap intentionally and never overflow.
- Do not hide essential navigation or content behind hover-only interactions.
- Avoid horizontal page overflow, clipped text, and fixed elements covering content.

## 10. Implementation workflow

1. Audit and summarize the current project structure and identify the files responsible for the old fashion-drop sections.
2. Map the old components to the new journal sections before editing.
3. Update design tokens and typography first, then global page background and shared layout primitives.
4. Refactor the header and hero, then replace the fashion carousel/detail flow with journal chapters, then update optional gallery, letter reveal, gentle reminders, and footer.
5. Move all visible content into the central content file.
6. Remove obsolete fashion-only code and dependencies only after verifying no remaining imports or uses.
7. Check all navigation, chapter selection, letter reveal, responsive behavior, keyboard flow, and reduced-motion behavior.
8. Run the existing build command (usually `npm run build`) and any existing lint/typecheck/test commands discovered in `package.json`.
9. Fix all errors introduced by the redesign. Do not silence TypeScript errors with broad `any`, `@ts-ignore`, or disabled lint rules.
10. If a browser preview is available, run the existing dev server and inspect at mobile and desktop widths. Report honestly if visual browser inspection is unavailable.

## 11. Definition of done

The redesign is complete when:

- The existing project runs without being rebuilt from scratch.
- The visual identity follows `design.md` consistently across every section.
- No fashion-drop terminology or storefront behavior remains in the visible UI.
- The site reads as a personal journal/keepsake made by Syauqi Abid for Nindyazasha.
- No fabricated personal facts, fake memories, fake imagery, fake queue counts, or fake submissions appear.
- All visible content is centralized and easy to personalize.
- Mobile and desktop layouts are polished; keyboard navigation and reduced-motion behavior work.
- The production build passes.

## 12. Final report to the user

When finished, summarize:

- Which existing files were modified and which components were reused.
- Which old fashion-drop features were removed or repurposed.
- Where Syauqi can edit personal copy and add real photos.
- Build/test results and any remaining work that requires real personal material.

Do not claim that a command, test, preview, or deployment succeeded unless it actually did.
