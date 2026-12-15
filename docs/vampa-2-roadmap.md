# VAMPA 2.0 interactive experience

Development only. Do not merge to main or deploy production until all twelve phases are complete, tested and approved by the owner.

## Phase 1–2: initial implementation
- Dependency-free motion controller and stylesheet, loaded only by the public landing page.
- Existing poster images, dates, links, artist list, newsletter markup and backstage are unchanged.
- Ambient cursor spotlight, event palette previews, gentle poster tilt, collage drift, scanline texture, globe rotation and portrait treatment.
- Motion control respects OS reduced-motion preference, stores visitor choice locally and pauses animations in hidden tabs. No audio or external services added.
- Original artwork is flattened; independent vinyl and flame animation needs separate transparent layers, not a rotation of the whole logo.

## Release checklist
1. Technical foundation / preview isolation
2. Living landing page (initial implementation; visual QA and logo layers pending)
3. Navigation and transitions
4. Event pages
5. Artist directory
6. FM (licensed/approved audio)
7. TV (approved video)
8. Poster wall
9. After Dark
10. Community and Easter eggs
11. Backstage controls and event modes
12. QA, owner approval, release

## Manual QA before approval
- Serve repository root with a local static HTTP server. Compare landing page to main.
- Desktop pointer: poster movement, color preview, leave reset; keyboard tab: visible focus and functioning event links.
- Mobile portrait/landscape: no horizontal overflow, no hover dependency, normal tap and scroll.
- Toggle motion, reload, confirm preference; turn on system reduced motion; switch tabs.
- Confirm original event links, Instagram, newsletter state and backstage still behave as before.
- Check browser console, loading time and frame pacing. No browser QA has yet been performed.

## Phase 3–4 implementation
Native same-origin cross-document View Transitions on public home and four archive pages (unsupported browsers keep ordinary navigation). Paper wipe by default and CRT squeeze for Two Girls One Mom; honor reduced motion and saved motion preference. No interception of links or changes to backend scripts. Event-specific overlay effects keep original darkened backdrops: launch embers and heat, NETTTA rings, N00M1 red shadows, Two Girls One Mom scanlines. Event reading progress, pointer glow, restrained scroll parallax and motion switch. No strobing. Browser QA pending; original logo layering remains pending. Test back/forward, direct navigation, modifier clicks, mobile, modal galleries and reduced motion before release.

## Phase 05–06 initial implementation
- `/artists/`: responsive editorial artist directory, 12 acts verified against the four existing event lineups, text and chapter filters, shareable query-string profile links, and reciprocal links from event lineups and homepage. Abstract monograms are intentional until artist portrait identities and rights are verified; no mislabeled photos used. No invented artist biographies.
- `/fm/`: listening room with opt-in official SoundCloud embed for the supplied Frekwenza B2B Morris recording, direct source fallback, and separate listening tab for uninterrupted browsing. No autoplay, no downloads, no unsupported claim of beat-synced animation or uninterrupted same-tab playback. Confirm permission/availability and privacy handling before production. Other tracks pending.
- Manual QA: keyboard and touch navigation, search and event filters, 12 deep links, B2B lineup links, reduced motion, narrow screens, third-party embed consent and playback, unload, new-tab playback and no regressions. Hosted browser testing remains outstanding.

## Phase 07–08 initial implementation
- `/tv/`: CRT-inspired artwork television, four selectable channels, cyclic previous/next, power toggle, restrained channel-change animation, event and original Instagram links. Existing supplied/reference posters only; no footage claimed or embedded. Approved videos and their playback controls remain pending.
- `/posters/`: horizontal exhibition wall with mouse drag, native touch scroll, chapter search, keyboard navigation, cyclic next/previous, modal viewer and 2x zoom. All four existing event posters, including reference designs where applicable, are shared with TV through a local data file. This is a finite collection with wraparound controls, not an unbounded generated archive. Artwork updates currently require regenerating that data file; backstage sync pending.
- QA pending: desktop/mobile visual review, keyboard and focus restoration, drag versus click, cyclic navigation, artwork zoom, TV power state, reduced motion and cross-page navigation. No production deploy.

## Phase 09–10 initial implementation
- `/after-dark/`: alternate late-night destination with three manually selected abstract visual frequencies, optional site-wide night-mode preference, FM/TV/poster doors and reduced-motion behavior. No time-based automatic activation, autoplay or flashing.
- `/signal/`: four collectible marks on the homepage, FM, TV and poster archive; hints, progress log, completion message and reset. Browser-local storage only, no account, tracking, prize, private access or server-side entitlement. Community accounts, messaging, user-generated content and actual exclusive media remain out of scope until approved.
- QA pending: preference persistence, storage unavailable behavior, keyboard focus, touch, cross-tab updates, signal completion/reset, reduced motion and responsive layouts. Hosted browser preview still outstanding.

## Phase 11 initial implementation — Backstage review workspace
- New authenticated Backstage Experience tab with draft website mode/announcement, navigation visibility, artist biography/portrait/social fields, event captions/artwork/video links, featured FM mix link and poster order. Local save/reset and JSON import/export; explicit browser-local preview mode adds a visible preview banner and stop control. No server writes, database migrations, changes to existing permissions or changes to newsletter delivery.
- Preview applies settings to public pages on the same origin/browser only. Feature visibility is navigation presentation, not security/access control. Modes show a draft banner, not full timed event-specific layouts. Images and videos are HTTPS links, not new upload or playback services. Existing Media/Newsletter tabs still use their current backend; shared publishing, storage integrations, validation of author rights, production authorization and audit history are future work.
- QA before release: test actual authorized and unauthorized sessions, login expiry, local save/import/reset, feature toggles, all artist/event previews, poster order, preview stop, invalid URL rejection, mobile layout, and regression of Media/Analytics/Type Lab/Newsletter. No live backend changes or hosted browser verification performed.

## Owner-directed scope reduction (15 Dec 2026)
TV, standalone poster archive, After Dark, and signal hunt/community experiments are deferred. Remove public routes, shared archive payload, navigation, local discovery scripts and associated Backstage controls. Keep the existing event archive and its individual poster/media sections, artists, FM, original cinematic motion and remaining Backstage controls. The experimental implementation remains available in Git history (merge e27cf0ff061a909d487dfb40835d60b37445dbd6). No database changes.

## Owner-directed music change
Standalone FM page retired (old URL redirects home). Shared public music popup offers Yes/No, loads SoundCloud only after opt-in, selects one of 20 distinct fractions of the actual duration (3.5%–88%), and avoids immediate repeat when shuffling. Fractions are evenly distributed candidates, not audio-verified musical cue points. Session storage remembers consent, cue and recent position across full page navigation; a new embed resumes where browser policies allow, so continuous gapless audio is not guaranteed. Floating control exposes original player, play/pause, new start and music off. SoundCloud embed permission, real playback, mobile autoplay restrictions and navigation still require browser QA. No database changes.

## Persistent music and magazine transitions
Public home, artist directory/profiles and the four event pages use same-origin soft navigation with History API, preserving the original SoundCloud iframe and music controls as persistent body children. Existing page scripts reinitialize and registered motion/analytics listeners are cleaned up. External links, modified clicks, admin routes, refresh and fetch failures retain ordinary navigation; those full document loads may interrupt audio. Five randomly selected jagged paper masks (left, right, top, bottom, diagonal) animate the magazine artwork loader, with the same variants used in event gallery image changes. No immediate repeated variant; respect motion preference. Syntax and integration checks are not a substitute for live browser testing: verify continuous playback, direct links, back/forward, mobile, gallery, managed media, analytics consent and reduced motion before treating this as fully verified.

## Editorial release polish
All public Artists navigation targets `/artists/`. Event dates and venues appear in the hero only; event copy expanded using existing lineups and descriptions. Placeholder photography removed; gallery is hidden until an event-group image is identified as photography in Backstage (e.g. alt `Event photo — dancefloor`); promotional/reference artwork is excluded. Media links point to existing Instagram destinations, with no claimed videos. Disabled newsletter form replaced with a genuine Instagram follow CTA until a dedicated verified VAMPA sender, rate-limited public double-opt-in endpoint, privacy notice and unsubscribe flow are operational. Connected Resend account did not list vampaevents.com. No provider or database changes.
