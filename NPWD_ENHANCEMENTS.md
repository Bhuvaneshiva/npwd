# NPWD Enhancement Opportunities

**References:**
- GKSPhone V2 (latest: February 28, 2026) — [gkshop.org](https://gkshop.org/)
- CodeM mPhone 2.0 — [codemstore.com/mphone](https://codemstore.com/mphone)
- LB Phone — [docs.lbphone.com](https://docs.lbphone.com/phone/)
- Quasar Smartphone PRO — [quasar-store.com](https://www.quasar-store.com/product/smartphone-pro)
- nPhone by Nuvil — [nuvilstore.com/nphone](https://nuvilstore.com/nphone/)

This document identifies possible enhancements for NPWD. Part A covers features drawn from a direct comparison with GKSPhone V2. Part B covers additional ideas sourced from the broader competitive landscape (CodeM, LB Phone, Quasar, nPhone) and the FiveM roleplay community — the features that would set NPWD apart from every other phone script, not just one.

---

## Table of Contents

**Part A — GKSPhone V2 Parity**
1. [New Apps to Introduce](#1-new-apps-to-introduce)
2. [Enhancements to Existing Apps](#2-enhancements-to-existing-apps)
3. [OS-Level & Phone Shell Improvements](#3-os-level--phone-shell-improvements)
4. [Server-Side & Framework Improvements](#4-server-side--framework-improvements)
5. [Developer Experience & Architecture](#5-developer-experience--architecture)

**Part B — Beyond GKSPhone: Competitive Differentiation**
6. [Immersive Roleplay Mechanics (Unique to NPWD)](#6-immersive-roleplay-mechanics)
7. [Phone OS Realism](#7-phone-os-realism)
8. [Criminal & Law Enforcement RP Features](#8-criminal--law-enforcement-rp-features)
9. [Social & Content Creation](#9-social--content-creation)
10. [Developer Platform & Ecosystem](#10-developer-platform--ecosystem)
11. [Accessibility & Quality of Life](#11-accessibility--quality-of-life)
12. [Summary Matrix](#12-summary-matrix)

---

## 1. New Apps to Introduce

### 1.1 Live Streaming App

**GKSPhone V2 capability:** Full in-game live broadcast system with real-time viewer chat, donation monetization with animated GIF reactions, and open-room broadcasts visible to other players.

**NPWD current state:** No streaming functionality. The Twitter app supports images and GIFs but has no broadcast primitive.

**What to build:**
- A `LiveStream` app in `apps/phone/src/apps/livestream/` following the existing app scaffold pattern.
- Server-side events in `apps/game/server/` for broadcasting stream state to nearby/subscribed clients.
- A viewer count tracker and a donation queue stored per-stream in the database.
- `config.json` toggles: `enableLiveStream`, `liveStreamDonationTax` (percentage taken from donations).
- Notification integration: notify followers when a followed player goes live.

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx` — add `LIVESTREAM` entry
- New domain: `apps/game/server/livestream/` (controller, service, database)
- `import.sql` — new `npwd_livestreams`, `npwd_stream_donations` tables

---

### 1.2 Music / Audio Player App

**GKSPhone V2 capability:** Server-curated music library with admin approval workflow, individual playback, synchronized speaker playback for nearby players, and user-created playlists.

**NPWD current state:** `pma-voice` is already a declared dependency (voice calls), but there is no music playback system.

**What to build:**
- A `Music` app in `apps/phone/src/apps/music/`.
- Admin-side management endpoint in `apps/api/` or an in-game command to approve/add tracks.
- Client-side speaker sync using `pma-voice` or `xsound` for nearby broadcast.
- Playlist CRUD stored per-player in the database.
- `config.json` key: `music.requireAdminApproval` (boolean), `music.maxPlaylistSize`.

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx`
- New domain: `apps/game/server/music/`
- `import.sql` — `npwd_music_tracks`, `npwd_playlists`, `npwd_playlist_tracks`

---

### 1.3 SnapGram (Instagram-Style Social App)

**GKSPhone V2 capability:** Photo/video feed, post reactions, direct messages, public/private account toggle, and follower graph.

**NPWD current state:** The Twitter app (`LifeInvader`) provides a public microblog but no follow graph, private accounts, or DM channel separate from the Messages app.

**What to build:**
- A `SnapGram` app in `apps/phone/src/apps/snapgram/` with feed, profile, and DM views.
- Server-side follow/unfollow events and a `npwd_snapgram_follows` join table.
- `npwd_snapgram_posts` and `npwd_snapgram_dms` tables in `import.sql`.
- Public/private profile flag respected when serving the feed — private profiles only show content to approved followers.
- Admin block command (mirrors the existing `twitterSendBlockCommand` pattern in config).

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx`
- New domain: `apps/game/server/snapgram/`
- `config.json` — `snapgram.verifyCommand`, `snapgram.sendBlockCommand`

---

### 1.4 AI Assistant App

**GKSPhone V2 capability:** "Lucy AI" — a natural-language assistant that can initiate calls, send messages, transfer money, and take screenshots by voice/text command.

**NPWD current state:** No AI assistant or command dispatch layer.

**What to build:**
- A `AIAssistant` app in `apps/phone/src/apps/ai-assistant/` with a simple chat-style UI.
- A server-side intent parser (lightweight rule-based or an optional external LLM API call) that maps commands to existing NPWD server exports (`calls`, `messages`, `photo`).
- `config.json` key: `aiAssistant.provider` (`"local"` | `"openai"`), `aiAssistant.apiKey` (convar).
- Implement at minimum: "Call [contact name]", "Message [contact] [text]", "Take a photo", "Open [app name]".

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx`
- New domain: `apps/game/server/ai/`
- Shared NUI dispatch via existing `fetchNui` pattern

---

### 1.5 Dedicated Bank App

**GKSPhone V2 capability:** Balance display, peer-to-peer transfers (nearby, by contact, or by number), bill payments, and job-owner invoice generation.

**NPWD current state:** A `BANK` icon exists in `apps/phone/src/os/apps/icons/` but there is no Bank app registered in `apps.tsx` or any bank domain in `apps/game/server/`. Contacts app allows money sending via additional config, but there is no first-class banking UI.

**What to build:**
- A `Bank` app in `apps/phone/src/apps/bank/` with transaction history, transfer form, and invoice list views.
- Server-side events bridge-dispatching to the active framework's economy (ESX/QBCore bank exports).
- Invoice system: job-role-gated invoice creation stored in `npwd_invoices` table; recipients see and pay pending invoices in-app.
- `config.json` key: `bank.transferCommission` (percentage), `bank.allowOfflineTransfer`.

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx` — activate the already-registered `BANK` id
- New domain: `apps/game/server/bank/`
- `apps/game/server/bridge/` — framework-specific money transfer calls per bridge

---

### 1.6 GPS / Saved Locations App

**GKSPhone V2 capability:** Save named waypoints, mark them on the minimap, and share location links with contacts.

**NPWD current state:** A `location` app component exists in `apps/phone/src/apps/location/component/LocationApp.tsx` but is not registered in `apps.tsx` and appears skeletal.

**What to build:**
- Complete the existing `LocationApp` scaffolding.
- Server-side: persist named locations per player (`npwd_saved_locations` table).
- Client-side: call `SetNewWaypoint` / `DisplayRadar` natives when a saved location is activated.
- Share-location message type in the Messages app (renders as a tappable map link).

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx` — register `LOCATION`
- `apps/phone/src/apps/location/` — complete UI
- New domain: `apps/game/server/location/`
- `apps/game/client/` — waypoint/native calls

---

### 1.7 SIM Card Management App

**GKSPhone V2 capability:** Acquire additional numbers, switch active numbers, purchase call/SMS/data bundles.

**NPWD current state:** One phone number per player, generated at first load and stored in the player table. Number change is only possible via an admin RCON command.

**What to build:**
- A `SIM` app in `apps/phone/src/apps/sim/` listing owned numbers with an "active" toggle.
- Server-side multi-number support: extend the player service to track multiple numbers per identifier.
- Optional bundle system (`npwd_sim_bundles` table) that limits calls/SMS per day unless a bundle is active.
- Admin command to assign or reassign a specific number to a player.

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx`
- `apps/game/server/players/` — multi-number logic
- `import.sql` — `npwd_sim_cards` table

---

### 1.8 News App

**GKSPhone V2 capability:** City news feed with written articles, embedded images, and embedded video; reporter role required to publish.

**NPWD current state:** No news system.

**What to build:**
- A `News` app in `apps/phone/src/apps/news/` with an article list and article detail view.
- Reporter role gate: `config.json` key `news.reporterJobs` array (job names allowed to publish).
- Database: `npwd_news_articles` with `title`, `body`, `image_url`, `video_url`, `author_id`, `created_at`.
- Discord webhook logging for published articles (reuse the existing `sendWebhookMessage` helper).

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx`
- New domain: `apps/game/server/news/`

---

### 1.9 Email / Mail App

**GKSPhone V2 capability:** In-city email inbox for receiving and sending formal communications.

**NPWD current state:** An `EMAIL` icon exists in both `material` and `npwd_icons` sets but no Mail app is implemented or registered in `apps.tsx`.

**What to build:**
- A `Mail` app in `apps/phone/src/apps/mail/` with inbox, compose, and read views.
- Server-side system mail for server events (e.g. paycheck notifications, fine notices from police MDT).
- `npwd_mail` table: `id`, `sender_phone`, `recipient_phone`, `subject`, `body`, `is_read`, `sent_at`.
- Server export `exports.npwd:sendMail({ to, subject, body })` for other resources to send mail.

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx` — activate existing `EMAIL` id
- New domain: `apps/game/server/mail/`

---

### 1.10 In-Phone Mini Games

**GKSPhone V2 capability:** 2048, Blackjack, and Snake with a global per-game scoreboard.

**NPWD current state:** Calculator app exists but no games.

**What to build:**
- A `Games` app in `apps/phone/src/apps/games/` with a game selection menu and individual game components.
- Scoreboard backed by `npwd_game_scores` table; top scores shown in-app per game.
- Pure client-side game logic (no server round-trips during gameplay); only score submission hits the server.

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx`
- New domain: `apps/game/server/games/` (score submission only)

---

### 1.11 Garage App

**GKSPhone V2 capability:** View owned vehicles, spawn them to a player's location; integrates with popular garage resources (codesign, loaf).

**NPWD current state:** No vehicle integration.

**What to build:**
- A `Garage` app in `apps/phone/src/apps/garage/` with a vehicle list and "bring to me" action.
- Framework bridge helpers in `apps/game/server/bridge/` per framework for owned-vehicle queries.
- `config.json` keys: `garage.tableName`, `garage.outValue`, `garage.integrations` (codesignGarage, loafGarages).

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx`
- New domain: `apps/game/server/garage/`
- `apps/game/server/bridge/` — per-framework garage queries

---

### 1.12 Stock Market / Crypto App

**GKSPhone V2 capability:** Real-time (server-simulated) stock/crypto prices; buy and sell positions per player.

**NPWD current state:** No financial market apps.

**What to build:**
- A `StockMarket` app in `apps/phone/src/apps/stockmarket/` with a price ticker and a trade panel.
- Server-side price simulation engine (configurable volatility) in `apps/game/server/stockmarket/`.
- Database: `npwd_stocks`, `npwd_stock_prices` (time-series), `npwd_player_positions`.
- `config.json` key: `stockMarket.updateIntervalSeconds`, `stockMarket.tickers` (symbol list).

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx`
- New domain: `apps/game/server/stockmarket/`

---

### 1.13 Job Center App

**GKSPhone V2 capability:** Individual and group job listings with in-app application/acceptance flow.

**NPWD current state:** No job system.

**What to build:**
- A `JobCenter` app in `apps/phone/src/apps/jobcenter/` with job listing and detail views.
- Server-side job management with employer/employee roles; employers post jobs, applicants accept.
- `npwd_job_listings`, `npwd_job_applications` database tables.
- Role-gated posting: only players with a matching framework job grade can create listings.

---

### 1.14 Services / Dispatch App

**GKSPhone V2 capability:** Send location-tagged reports to police, EMS, and businesses; check service availability (open/closed) and call them.

**NPWD current state:** No dispatch integration built into the phone. The dialer can call numbers, but there is no structured report-filing or service-status system.

**What to build:**
- A `Services` app in `apps/phone/src/apps/services/` with a category list (police, EMS, mechanic, etc.) and a report form.
- Each report stores player location (from client), category, and message; dispatched to subscribers via `emitNet`.
- Optional integration flag: `config.json` key `services.cdDispatch` (boolean) to forward reports to CodeDesign dispatch.
- Service "open/closed" status toggled by job employees via an in-app switch.

---

### 1.15 MDT (Mobile Data Terminal) App

**GKSPhone V2 capability:** Police/LEO-gated app for looking up citizen records, vehicle records, and wanted person flags.

**NPWD current state:** No MDT.

**What to build:**
- A `MDT` app in `apps/phone/src/apps/mdt/` restricted to configured law-enforcement job grades.
- Record lookup: search by player identifier, name, or plate via server-side database calls.
- Warrant/flag management: set and clear wanted status with reason and timestamp.
- `config.json` key: `mdt.authorizedJobs` (array of job name + minimum grade pairs).

---

### 1.16 Taxi App

**GKSPhone V2 capability:** Players request a taxi ride; nearby taxi drivers see the request; fare shown on completion.

**NPWD current state:** No taxi integration.

**What to build:**
- A `Taxi` app in `apps/phone/src/apps/taxi/` with a request form and fare estimate.
- Server broadcasts taxi requests to online players with the configured taxi job.
- `config.json` keys: `taxi.jobName`, `taxi.pricePerKm`.

---

### 1.17 House App

**GKSPhone V2 capability:** View owned properties, manage keys, transfer ownership.

**NPWD current state:** No housing integration.

**What to build:**
- A `House` app in `apps/phone/src/apps/house/` integrated via framework bridge.
- `config.json` keys: `house.integration` (`"loaf"` | `"custom"`), `house.tableName`.
- Optional: share a key with a contact directly from the app.

---

## 2. Enhancements to Existing Apps

### 2.1 Messages App — Rich Media Support

**GKSPhone V2 capability:** Messages support text, images, videos, GIFs, emoji, audio recordings, location pins, and contact card sharing in both 1:1 and group threads.

**NPWD current state:** Images and group messages exist. Voice message component (`RecordVoiceMessage.tsx`) is in the Match app but not in Messages. No video or location-pin message types.

**What to add:**
- **Audio messages:** Port `RecordVoiceMessage` into `apps/phone/src/apps/messages/` and wire up an audio message type to the server.
- **Location sharing:** A "share my location" button in the message composer that sends a structured location payload; rendered as a tappable pin in the conversation view.
- **Contact card sharing:** Drag a contact into a conversation to share their name and number.
- **Video support:** Accept and display video URLs (`.mp4`) in `MessageEmbed.tsx` using a `<video>` element.

**Files affected:**
- `apps/phone/src/apps/messages/components/form/MessageInput.tsx`
- `apps/phone/src/apps/messages/components/modal/MessageBubble.tsx`
- `apps/phone/src/apps/messages/components/modal/MessageEmbed.tsx`
- `apps/game/server/messages/` — new message content types

---

### 2.2 Dialer — Group & Video Calls

**GKSPhone V2 capability:** Individual and group voice calls; video calls.

**NPWD current state:** 1:1 audio calls only via `pma-voice`.

**What to add:**
- **Group calls:** Allow up to N participants (configurable); server creates a shared voice channel and adds all callee `src` values.
- **Video call UI:** NUI panel that renders a placeholder video frame (actual video requires a browser-source overlay resource like `scaleform-video`; wire up the UI shell and emit the NUI focus event).
- `config.json` key: `calls.maxGroupSize` (default 4).

**Files affected:**
- `apps/phone/src/apps/dialer/components/`
- `apps/game/server/calls/calls.service.ts` — group call orchestration
- `apps/game/client/cl_calls.ts`

---

### 2.3 Camera — Video Recording

**GKSPhone V2 capability:** Photo and video capture in portrait and landscape orientations.

**NPWD current state:** Photo-only; two photo modes (front/rear). Landscape/portrait toggle missing.

**What to add:**
- A record button in the camera UI that triggers a `screenshot-basic` loop or a FiveM native screen-capture export, stitching frames into a short clip reference stored in the gallery.
- Landscape mode toggle: emit a NUI `setOrientation` event and rotate the phone container via CSS transform.
- Video type stored in the gallery alongside photos.

**Files affected:**
- `apps/phone/src/apps/camera/components/CameraApp.tsx`
- `apps/game/server/photo/photo.service.ts`

---

### 2.4 Dark Chat — Multi-Account Support

**GKSPhone V2 capability:** Create multiple anonymous accounts and switch between them quickly.

**NPWD current state:** Single anonymous identity per player per session. `DarkChatApp` has a basic channel list but no multi-account concept.

**What to add:**
- An account selector UI in the DarkChat header; accounts stored in `npwd_darkchat_accounts` (linked to player identifier).
- Server-side: `activeAccount` field tracked per session; all messages and channel memberships scoped to the account, not the player.
- Create/delete account flow with alias and optional avatar.

**Files affected:**
- `apps/phone/src/apps/darkchat/components/ui/DarkChatHeader.tsx`
- `apps/game/server/darkchat/` — account model
- `import.sql` — `npwd_darkchat_accounts`

---

### 2.5 Twitter / LifeInvader — Polls, Audio, Video

**GKSPhone V2 capability:** GKSPhone's "Squawk" supports polls, audio recordings, video embeds, and hashtag feeds in addition to standard image/text posts.

**NPWD current state:** Like, reply, retweet, image/GIF, Discord logging. No polls, no audio posts, no hashtag browsing.

**What to add:**
- **Polls:** A post type with up to 4 options; vote tallies updated server-side.
- **Hashtag feed:** Clickable `#tag` tokens in tweet bodies that filter the feed by hashtag.
- **Audio tweet:** Short voice clip attached to a tweet (reuse voice-message infrastructure).
- `npwd_twitter_polls` and `npwd_twitter_votes` tables.

**Files affected:**
- `apps/phone/src/apps/twitter/`
- `apps/game/server/twitter/`

---

### 2.6 Match App — Profile Images & Sexual Preference Filter

**GKSPhone V2 capability:** Profile picture upload, rich bio, and preference-based filtering.

**NPWD current state:** README explicitly notes "As of v1.0, there is no filter for sexual preference." Profile images are also absent in the current ProfileForm.

**What to add:**
- Avatar upload in `ProfileEditor.tsx` using the existing image-upload service (`photo.service.ts`).
- Preference fields (`interestedIn`) stored in `npwd_match_profiles`; filter applied server-side before returning candidates.

**Files affected:**
- `apps/phone/src/apps/match/components/views/ProfileEditor.tsx`
- `apps/game/server/match/match.service.ts`

---

### 2.7 Notes App — Image Attachments & Sharing

**GKSPhone V2 capability:** Notes with embedded pictures and note sharing with other players.

**NPWD current state:** Text-only notes. No sharing mechanic.

**What to add:**
- Image attachment field in `NoteModal.tsx`; store image URL alongside note body.
- Share button that sends the note as a structured message to a chosen contact.

**Files affected:**
- `apps/phone/src/apps/notes/modal/NoteModal.tsx`
- `apps/game/server/notes/`
- `apps/phone/src/apps/messages/` — shared note message type

---

### 2.8 Marketplace — Car Seller View

**GKSPhone V2 capability:** Dedicated car-selling category with fixed-price instant purchase or contact-to-negotiate flow.

**NPWD current state:** Generic marketplace with ad + image. No vehicle-specific category or instant-buy transaction.

**What to add:**
- A `VEHICLE` category in the marketplace with a plate/hash field and an optional instant-buy price.
- If `instantBuy` price is set, clicking "Buy" triggers a framework money transfer and a configurable garage hand-off export.
- `config.json` keys: `marketplace.carSeller.enabled`, `marketplace.carSeller.defaultGarage`, `marketplace.carSeller.tax`.

**Files affected:**
- `apps/phone/src/apps/marketplace/`
- `apps/game/server/marketplace/`

---

## 3. OS-Level & Phone Shell Improvements

### 3.1 Dual Phone Design (iOS / Android Theme)

**GKSPhone V2 capability:** Two complete visual identities selectable per player — one iOS-style, one Android-style.

**NPWD current state:** Six physical case/frame options plus dark/light theme. All frames share the same interaction paradigm.

**What to add:**
- A second shell layout component (`AndroidShell`) alongside the existing one, differing in navigation bar position (bottom vs. top), gesture behavior, and icon grid density.
- Theme selection in `SettingsApp` with a live preview.
- Shell-level CSS variables for border-radius, font family, and status-bar height.

**Files affected:**
- `apps/phone/src/Phone.tsx`
- `apps/phone/src/apps/settings/components/SettingsApp.tsx`
- `apps/phone/src/os/navigation-bar/`

---

### 3.2 AirDrop — Proximity File/Contact Sharing

**GKSPhone V2 capability:** Drop a file, image, or contact card to nearby players (within a configurable radius) without exchanging phone numbers.

**NPWD current state:** No proximity-based sharing.

**What to add:**
- Client-side proximity scan using `GetEntityCoords` to find nearby players; render them in an AirDrop picker.
- Server routes a transfer payload (contact card, image URL, note) from sender to recipient `src` directly.
- `config.json` key: `airdrop.radius` (metres, default 10).

**Files affected:**
- New: `apps/phone/src/apps/airdrop/`
- New: `apps/game/server/airdrop/`
- `apps/game/client/` — proximity util

---

### 3.3 Signal Zones (Dead Zones)

**GKSPhone V2 capability:** Configurable map zones (PolyZone) where phone signal is absent; calls and messages are blocked in these areas for realism.

**NPWD current state:** No signal simulation; phone works everywhere.

**What to add:**
- Client-side PolyZone (or the built-in `checkpoints` approach) to detect entry/exit of configured no-signal areas.
- NUI overlay showing "No Signal" when inside a dead zone.
- Server-side gate on calls and message delivery when the sender's reported zone state is `noSignal`.
- `config.json` key: `signal.enabled`, `signal.zones` (array of poly-coordinates).

**Files affected:**
- `apps/game/client/` — signal zone checker
- `apps/phone/src/Phone.tsx` — no-signal overlay
- `apps/game/server/calls/calls.service.ts`, `messages.service.ts` — signal gate

---

### 3.4 Phone Battery / Power Bank System

**GKSPhone V2 capability:** Phone battery item that drains over time; recharge with a power bank inventory item.

**NPWD current state:** No battery system; phone is always available.

**What to add:**
- Battery state tracked server-side per player (integer 0–100), depleted at a configurable rate.
- NUI battery indicator in the status bar.
- When battery reaches 0, the phone UI closes and the phone item becomes unusable until recharged.
- `config.json` keys: `battery.enabled`, `battery.drainRatePerMinute`, `battery.chargeItemName`.

**Files affected:**
- `apps/game/server/players/`
- `apps/phone/src/os/` — battery status bar widget

---

### 3.5 Online Status Indicator in Contacts

**GKSPhone V2 capability:** Contacts list shows a green dot for currently connected players (`Config.OnlineContactPlayers`).

**NPWD current state:** No online indicator; contacts are static.

**What to add:**
- Server export/event that returns a list of online phone numbers from the player map.
- NUI polling (or a push event on player connect/disconnect) updates a Recoil atom.
- Green presence dot rendered in `ContactsApp` list items.

**Files affected:**
- `apps/game/server/players/player.service.ts`
- `apps/phone/src/apps/contacts/`

---

### 3.6 Phone Lock Screen / PIN Protection

**GKSPhone V2 capability:** Players can set a PIN/password to lock their phone, preventing others from accessing it after picking up the device item.

**NPWD current state:** No lock screen; opening the phone immediately shows the home screen.

**What to add:**
- `lockScreen` app/overlay that intercepts phone open when a PIN is configured.
- PIN stored hashed server-side per player identifier.
- Configurable lock-after-idle duration; unlock attempt counter with lockout.
- `config.json` key: `security.enablePinLock` (boolean).

**Files affected:**
- `apps/phone/src/Phone.tsx` — conditional lock overlay
- New: `apps/game/server/security/`

---

### 3.7 Notification Do-Not-Disturb Mode

**GKSPhone V2 capability:** Per-app notification preferences can silence specific apps.

**NPWD current state:** `Settings` configuration allows filtering notification preferences, but there is no DND mode that silences all notifications while keeping the phone functional.

**What to add:**
- A DND toggle in the quick-access notification bar.
- When enabled, notification alerts are suppressed (no popup, no sound); notifications still queue in the notification center.
- Scheduled DND: configurable time window in Settings.

**Files affected:**
- `apps/phone/src/os/notifications/`
- `apps/phone/src/apps/settings/components/SettingsApp.tsx`

---

### 3.8 In-Phone App Gallery (App Store)

**GKSPhone V2 capability:** An in-phone App Gallery where players can discover and download/enable optional apps.

**NPWD current state:** External apps use Module Federation (`useExternalApps`), but discovery requires server-side configuration by the operator. There is no in-phone UI for it.

**What to add:**
- An `AppGallery` screen in `apps/phone/src/apps/app-gallery/` that lists registered external apps with name, description, and install toggle.
- Server emits the available external app registry on phone open.
- Toggling installs/removes the remote entry from the Webpack module federation loader at runtime.

**Files affected:**
- `apps/phone/src/os/apps/hooks/useApps.tsx`
- New: `apps/phone/src/apps/app-gallery/`
- `config.json` — `externalApps` array now supports `description`, `icon`, `installable` fields

---

## 4. Server-Side & Framework Improvements

### 4.1 Multiple Phone Number per Player (SIM Multi-Number)

Detailed in §1.7 above. The core server change requires extending `player.service.ts` and `player.database.ts` to support a one-to-many relationship between player identifier and phone numbers, with an `active` flag.

---

### 4.2 Server-Side Message Intercept Export

**Open issue #1052** — `onMessage` event allowing cancellation.

**What to add:**
- Before persisting a message, emit `exports.npwd:onMessage` and await a boolean response. If `false`, reject the message and emit an error to the sender's NUI.

**Files affected:**
- `apps/game/server/messages/messages.service.ts`

---

### 4.3 Phone Reset Command / Export

**Open issue #985.**

**What to add:**
- `exports.npwd:resetPhone(source)` — clears all messages, contacts, photos, and regenerates the player's phone number.
- In-game admin command `/resetphone [playerid]`.

**Files affected:**
- `apps/game/server/server.ts`
- `apps/game/server/players/player.service.ts`

---

### 4.4 Server-Side Spam Protection Upgrade

**GKSPhone V2 capability:** Configurable spam threshold with automatic player kick.

**NPWD current state:** Rate limiting exists under `server/lib/` but no automatic kick for repeat offenders.

**What to add:**
- A per-player message counter that resets on a configurable interval; if exceeded, apply a configurable penalty (warn → temporary phone disable → DropPlayer).
- `config.json` keys: `spam.limit`, `spam.resetSeconds`, `spam.penaltyMode` (`"disable"` | `"kick"`), `spam.kickMessage`.

**Files affected:**
- `apps/game/server/lib/`
- `apps/game/server/messages/messages.service.ts`
- `apps/game/server/twitter/twitter.service.ts`

---

### 4.5 Anonymous Call Toggle in `startPhoneCall` Export

**Open issue #771.**

**What to add:**
- Add `anonymous: boolean` to the `startPhoneCall` export payload; when `true`, the caller's number is hidden from the recipient's call UI.

**Files affected:**
- `apps/game/server/calls/calls.service.ts`
- `typings/call.ts`

---

### 4.6 On-Disk Image Upload Support

**Open issue #1176.**

**What to add:**
- A new upload strategy in `apps/game/server/lib/http-service.ts` that writes base64 image data to `dist/html/photos/` and returns a relative URL.
- `config.json` key: `images.strategy` (`"discord"` | `"fivemanage"` | `"local"`), `images.localPath`.

**Files affected:**
- `apps/game/server/lib/http-service.ts`
- `apps/game/server/photo/photo.service.ts`

---

### 4.7 Default Browser Start URL

**Open issue #947.**

**What to add:**
- `config.json` key: `browser.defaultUrl` (string, defaults to `"https://projecterror.dev"`).
- Read in `BrowserApp.tsx` via the `resourceConfig` Recoil atom on mount.

**Files affected:**
- `apps/phone/src/apps/browser/components/BrowserApp.tsx`
- `typings/config.ts`

---

### 4.8 Group Chat Participant Management

**Open issue #1120.**

**What to add:**
- Add/remove participant UI in `GroupDetailsModal.tsx`.
- Server events: `npwd:addGroupParticipant`, `npwd:removeGroupParticipant` with the conversation ID and target phone number.
- Leave-group action for non-creator members.

**Files affected:**
- `apps/phone/src/apps/messages/components/modal/GroupDetailsModal.tsx`
- `apps/game/server/messages/messages.service.ts`

---

## 5. Developer Experience & Architecture

### 5.1 Typed Server Export SDK (`@npwd/server-exports`)

Currently, third-party resources calling NPWD exports must know the exact payload shape from documentation. Adding a published `@npwd/server-exports` package (types + stub functions) would allow TypeScript-based resources to import typed wrappers.

**Files affected:**
- New `packages/server-exports/` package
- `pnpm-workspace.yaml`

---

### 5.2 External App Registry Endpoint

The `apps/api/` Express server currently only exposes contact endpoints. Exposing a `/npwd-external-apps` endpoint that returns the registered external apps list would enable tooling (dashboards, server panels) to inspect the phone's app registry without querying the game server.

---

### 5.3 React 18 Migration

NPWD `apps/phone` uses React 17 (`react@^17`). React 18 introduces concurrent rendering, automatic batching, and `Suspense` improvements that would benefit the notification and external-app loading flows.

**Migration path:**
1. Update `react` and `react-dom` to `^18` in `apps/phone/package.json`.
2. Replace `ReactDOM.render(...)` with `createRoot(...)` in the entry point.
3. Audit `useEffect` dependencies for the stricter `StrictMode` double-invoke behaviour.

---

### 5.4 Vite 5 Upgrade

`apps/phone` uses Vite (pinned in `package.json`); Vite 5 brings improved HMR reliability and faster cold starts, which benefits development iteration.

---

### 5.5 End-to-End Test Harness

NPWD has no automated integration tests for server↔NUI flows. Introducing a lightweight test environment (e.g. a mock FiveM `onNet` emitter in Jest) would allow unit-testing service and database layers without a live FiveM server.

**Files affected:**
- Root `package.json` — add `jest` + `@types/jest`
- New `apps/game/__tests__/`

---

---

# Part B — Beyond GKSPhone: Competitive Differentiation

The features below are not in GKSPhone V2 but are present in competing scripts (CodeM mPhone 2.0, LB Phone, Quasar Smartphone PRO, nPhone) or are explicitly demanded by the FiveM roleplay community. Implementing even a subset would make NPWD the most complete free/open-source phone option on the market.

---

## 6. Immersive Roleplay Mechanics

### 6.1 Unique / Stealable Phone Items

**Inspired by:** LB Phone (unique phones with inventory metadata support)

**What it is:** Each phone item in the player's inventory carries a unique UUID. All data (contacts, messages, photos, DarkChat accounts) is bound to that UUID rather than to the player's identifier. If a player is robbed and their phone item is taken, the thief can open that phone and see all of the victim's data.

**Why it matters:** This is a transformational RP mechanic. Police investigations, criminal operations, and kidnapping scenarios all become richer when data lives on the device, not the player.

**What to build:**
- Add a `phone_id` (UUID) column to all data tables (`npwd_messages`, `npwd_contacts`, `npwd_photos`, etc.) alongside the existing `identifier` column.
- On phone open, the server resolves which `phone_id` the player is currently holding (from inventory metadata via `ox_inventory` / `qb-inventory`).
- Config flag: `general.uniquePhones` (boolean, defaults to `false` for backwards compatibility).
- When `uniquePhones` is `false`, behavior is identical to today (data keyed to identifier).

**Files affected:**
- `apps/game/server/players/player.service.ts` — resolve `phone_id` from inventory
- All `*.database.ts` files — add `phone_id` query variant
- `import.sql` — add `phone_id` columns with indexes
- `config.json` / `typings/config.ts`

---

### 6.2 Payphone / Phone Booth

**Inspired by:** LB Phone (payphone add-on), CodeM community request, open NPWD config already has `PhoneBoothModel` placeholders in GKSPhone V1 docs

**What it is:** Physical phone booth props scattered across the map that any player can interact with. Interacting opens a stripped-down phone UI (calls and messages only). Useful for players who don't own a phone item, or for dramatic RP scenarios (witness protection, fugitives).

**What to build:**
- Client-side `cl_payphone.lua` / `.ts` that scans nearby prop hashes from a config list and shows an interaction prompt.
- Payphone UI: a minimal NUI overlay reusing the Dialer and Messages components, but loaded with a temporary burner number.
- Each payphone use generates a session number that expires after the interaction ends.
- `config.json` keys: `payphone.enabled`, `payphone.propHashes` (array), `payphone.sessionDurationSeconds`.

**Files affected:**
- `apps/game/client/` — new `cl_payphone.ts`
- `apps/phone/src/` — payphone mode flag passed to Phone shell
- `fxmanifest.lua` — register new client script

---

### 6.3 Call Speaker / Hands-Free Mode

**Inspired by:** CodeM mPhone 2.0 ("built-in speaker system enabling nearby players to hear conversations — a technically complex feature in FiveM that is rarely implemented properly")

**What it is:** When a player enables speaker mode during a call, nearby players (within a configurable radius) can hear the call audio through their game audio, not just through their NUI.

**What to build:**
- A "Speaker" toggle button in the active call UI (`CallControls.tsx`).
- When enabled, the server notifies nearby clients to join the `pma-voice` channel for that call as passive listeners.
- Passive listeners hear the call but cannot speak; they are removed from the channel when they move out of range or the call ends.
- `config.json` key: `calls.speakerEnabled` (boolean), `calls.speakerRadius` (metres, default 3).

**Files affected:**
- `apps/phone/src/os/call/components/CallControls.tsx`
- `apps/game/server/calls/calls.service.ts`
- `apps/game/client/cl_calls.ts`

---

### 6.4 Message Forwarding & Reply Threading

**Inspired by:** CodeM mPhone 2.0 ("supports replying and forwarding messages")

**What it is:** Reply to a specific message with a quoted preview (WhatsApp-style threading). Forward a message from one conversation to another.

**What to build:**
- `replyTo` field added to the message payload (stores the ID and preview of the quoted message).
- `MessageBubble.tsx` renders a quoted preview block above the reply text.
- Long-press context menu in `MessageContextMenu.tsx` gains "Reply" and "Forward" options.
- Forward flow: contact picker opens; message is re-sent to the chosen conversation with an attribution tag.

**Files affected:**
- `apps/phone/src/apps/messages/components/modal/MessageBubble.tsx`
- `apps/phone/src/apps/messages/components/modal/MessageContextMenu.tsx`
- `typings/messages.ts`
- `apps/game/server/messages/messages.service.ts`

---

### 6.5 In-Message Money Transfer

**Inspired by:** CodeM mPhone 2.0 ("send money directly within chats"), GKSPhone Bank App

**What it is:** A "Send Money" button inside a message conversation. Tapping it opens a mini amount entry; the transfer is executed immediately using the framework's economy bridge, and a styled "money transfer" bubble appears in the chat.

**What to build:**
- New message content type `MONEY_TRANSFER` (alongside `IMAGE`, `TEXT`).
- A transfer bubble in `MessageBubble.tsx` with sender, amount, and framework-bridge confirmation.
- Server-side: validate sender balance before executing; rollback on failure.
- `config.json` key: `messages.allowMoneyTransfer` (boolean), `messages.transferCommission`.

**Files affected:**
- `apps/phone/src/apps/messages/components/modal/MessageBubble.tsx`
- `apps/phone/src/apps/messages/components/form/MessageInput.tsx`
- `apps/game/server/messages/messages.service.ts`
- `apps/game/server/bridge/` — per-framework money transfer

---

### 6.6 FastShare / AirShare (Proximity Content Drop)

**Inspired by:** CodeM mPhone 2.0 ("FastShare system"), LB Phone ("AirShare")

Covered partially in the GKSPhone section as "AirDrop." The distinction worth adding here: FastShare should support sharing **any content type** — a gallery photo, a note, a contact card, or a live location ping — not just files, and should work with a single tap via a floating share sheet rather than a dedicated app.

**What to build:**
- A universal share sheet component (bottom drawer) triggered by a share icon on any content item across all apps.
- Nearby player list populated from a client-side proximity scan.
- Delivery routed through the server to the target's NUI directly.

---

## 7. Phone OS Realism

### 7.1 Dynamic Island / Status Bar Live Activities

**Inspired by:** GKSPhone V2, nPhone, Quasar Smartphone PRO

**What it is:** A pill-shaped cutout at the top of the phone (Apple Dynamic Island style) that shows live activity: active call timer, music now-playing pill, incoming notification preview, battery charging indicator.

**What to build:**
- A `DynamicIsland` React component rendered above the phone content area.
- State machine with activity types: `CALL_ACTIVE`, `MUSIC_PLAYING`, `NOTIFICATION`, `CHARGING`.
- Tap to expand the relevant app; collapse back to pill on tap-outside.
- CSS animation for expand/collapse transitions.

**Files affected:**
- `apps/phone/src/Phone.tsx` — mount `DynamicIsland` above main content
- New: `apps/phone/src/os/dynamic-island/`

---

### 7.2 Home Screen Widgets

**Inspired by:** Quasar Smartphone PRO ("customizable widgets & home personalization")

**What it is:** Configurable widgets on the home screen that display live data: clock, weather, unread message count, bank balance, battery level. Players can drag, resize, and remove widgets.

**What to build:**
- A widget registry in `apps/phone/src/os/widgets/` with a `WidgetBase` interface (`id`, `size: 1x1 | 2x1 | 2x2`, `Component`).
- Built-in widgets: `ClockWidget`, `WeatherWidget`, `QuickDialWidget`, `BatteryWidget`, `UnreadWidget`.
- Home screen edit mode (long press) reveals a widget picker and enables drag-to-reorder.
- Widget layout persisted per player in `npwd_widget_layouts` table.

**Files affected:**
- `apps/phone/src/apps/home/components/Home.tsx`
- New: `apps/phone/src/os/widgets/`
- `import.sql` — `npwd_widget_layouts`

---

### 7.3 App Folders on Home Screen

**Inspired by:** Quasar Smartphone PRO ("app folder organization system")

**What it is:** Players can long-press an app icon and drag it onto another to create a folder, exactly like iOS/Android. Folder contents are persisted per player.

**What to build:**
- Drag-and-drop state in `Home.tsx` using `@dnd-kit/core` (already a React ecosystem standard).
- `npwd_app_folders` table: `player_id`, `folder_name`, `app_ids` (JSON array), `position`.
- Folder icon renders a grid of up to 4 miniature app icons.

**Files affected:**
- `apps/phone/src/apps/home/components/Home.tsx`
- `import.sql`
- `apps/game/server/` — new `appLayout` domain

---

### 7.4 Clock App (Alarms, Timers, World Clocks)

**Inspired by:** nPhone ("effortlessly manage time zones, set personalized alarms, precise timers, countdowns"), LB Phone (Clock app)

**What it is:** A full-featured Clock app: in-game alarms that fire a notification at a set in-game time, a countdown timer, a stopwatch, and world clock for players on international servers.

**What to build:**
- A `Clock` app in `apps/phone/src/apps/clock/` with tabs: World Clock, Alarm, Stopwatch, Timer.
- Alarms stored in `npwd_alarms`; server checks on a tick and fires a NUI notification to the player.
- Stopwatch and timer are purely client-side with no persistence needed.
- In-game time integration: read the current FiveM game clock for "local" time display.

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx`
- New: `apps/phone/src/apps/clock/`
- New: `apps/game/server/alarms/`

---

### 7.5 Weather App

**Inspired by:** nPhone, LB Phone

**What it is:** Displays current in-game weather (clear, rain, thunder, snow, etc.) and time-of-day. Optionally shows a real-world weather forecast using a public API for servers that want real weather mirroring.

**What to build:**
- Client-side: read `GetPrevWeatherTypeHashName` and `GetCloudHatTransition` natives.
- Map native weather hash to a human-readable label and icon set.
- Optional real-world forecast via a configurable API key (`weather.openWeatherApiKey` in `config.json`).

**Files affected:**
- `apps/phone/src/os/apps/config/apps.tsx`
- New: `apps/phone/src/apps/weather/`
- New: `apps/game/client/cl_weather.ts`

---

### 7.6 Calendar App

**Inspired by:** Community demand; not present in any major FiveM phone script

**What it is:** A monthly calendar where players and server admins can create events. Server admins can push city-wide events (e.g. "Police Auction — Saturday 8PM") visible to all players. Players can add personal reminders.

**What to build:**
- A `Calendar` app in `apps/phone/src/apps/calendar/` with month/week/day views.
- `npwd_calendar_events`: `id`, `creator_id`, `title`, `description`, `start_time`, `end_time`, `is_public`.
- Admin command `/caladdrevent` to create public city events.
- Reminder notifications 15 minutes before a player-set event fires.

---

### 7.7 Phone Face ID / Biometric Unlock Animation

**Inspired by:** nPhone ("Face ID/PIN settings"), Quasar Smartphone PRO ("PIN protection, account recovery")

An extension of the PIN lock (already listed in Part A §3.6): add a Face ID animation that plays on phone open. The animation is purely cosmetic (a scan line effect over the camera cutout) but adds significant perceived realism.

**What to build:**
- CSS keyframe animation triggered on phone open when `security.enableBiometricAnimation` is `true`.
- Falls back to PIN entry after the animation if the PIN is set.
- Configurable bypass: hold Shift + phone key to skip biometric and go straight to PIN.

---

### 7.8 In-Game Notification Sound Customization Per App

**Inspired by:** nPhone ("muting specific apps"), NPWD Settings already has ringtone/alert volume sliders

**What it is:** Per-app notification sound selection in Settings. Each app can have a different notification tone (or be fully silenced). Applied at the NUI audio level.

**What to build:**
- Extend the `IPhoneSettings` type with a `perAppNotificationTone: Record<string, string>` field.
- Settings UI: per-app row with a sound picker (reusing the existing ringtone picker component).
- NUI audio layer plays the per-app tone when a notification for that app arrives.

**Files affected:**
- `apps/phone/src/apps/settings/components/SettingsApp.tsx`
- `typings/settings.ts`
- `apps/phone/src/os/new-notifications/`

---

## 8. Criminal & Law Enforcement RP Features

### 8.1 Burner / Trap Phone Mode

**Inspired by:** Cfx.re community (dedicated "Trap Phone V2" script); community demand for criminal RP immersion

**What it is:** A separate phone item (`burner_phone`) that generates a random temporary number not linked to any player identity. No contacts, no history persisted beyond the current session. The phone "burns" (deletes all data) if the item is destroyed or if a configurable time-to-live expires.

**What to build:**
- New item type detected by `general.burnerPhoneItemName` in `config.json`.
- When a burner phone is opened, the server generates a one-time number in a configured range (e.g. `999-XXX-XXXX`).
- All messages/calls routed through a shadow identity; data purged on item drop/destroy or TTL expiry.
- DarkChat locked; only Messages and Dialer are available on a burner.

**Files affected:**
- `apps/game/server/players/player.service.ts` — burner identity logic
- `apps/phone/src/os/apps/hooks/useApps.tsx` — restrict apps in burner mode
- `config.json` / `typings/config.ts`

---

### 8.2 Call Wiretap (Police Investigation Tool)

**Inspired by:** Community demand from police RP servers; unique feature not offered by any major phone script

**What it is:** Authorized players (configurable job + grade) can place a server-side wiretap on a specific phone number. While the tap is active, any calls made to/from that number emit the audio channel ID to the monitoring officer's client, who can listen in silently.

**What to build:**
- Admin/police command: `/wiretap [phonenumber] [duration_minutes]`. Stored in `npwd_wiretaps` table.
- When a tapped number initiates or receives a call, the server additionally emits the voice channel to all active tappers.
- `config.json` keys: `wiretap.authorizedJobs` (array), `wiretap.maxDurationMinutes`, `wiretap.logToDiscord`.
- All wiretap activations logged to Discord webhook for server admin oversight.

**Files affected:**
- New: `apps/game/server/wiretap/`
- `apps/game/server/calls/calls.service.ts`
- `apps/game/server/bridge/` — voice channel join per framework

---

### 8.3 Message Evidence Extraction (Evidence Locker)

**Inspired by:** Police RP investigation workflows; not present in any current script

**What it is:** When police seize a phone item (unique phone mode), an authorized officer can open an "Evidence" view that exports a formatted PDF/text dump of all messages, call history, and contacts from that phone to a Discord channel or in-game MDT.

**What to build:**
- A hidden "Evidence Mode" entered via a command or keybind when an officer holds a seized phone item.
- Server-side: query all data for the phone's UUID and format into a structured report.
- Output options: POST to a Discord webhook (JSON embed) or append to `npwd_evidence_reports` table for MDT display.
- `config.json` keys: `evidence.authorizedJobs`, `evidence.webhookUrl`.

---

### 8.4 Encrypted / Self-Destructing Messages

**Inspired by:** Demand from serious criminal RP communities; partially analogous to DarkChat but for standard Messages

**What it is:** A toggle on individual messages (or an entire conversation) to mark them as "encrypted". Encrypted messages auto-delete from both sender and receiver after a configurable read-timer (e.g. 60 seconds after being opened — Snapchat-style).

**What to build:**
- `is_encrypted` and `destruct_after_seconds` columns on `npwd_messages`.
- After the recipient reads the message, a server-side timer fires and soft-deletes the message.
- NUI displays a countdown timer on encrypted message bubbles.
- `config.json` key: `messages.allowEncrypted` (boolean).

**Files affected:**
- `apps/phone/src/apps/messages/components/modal/MessageBubble.tsx`
- `apps/game/server/messages/messages.service.ts`
- `import.sql`

---

### 8.5 Number Spoofing / Caller ID Override

**Inspired by:** Criminal RP demand; not in any open phone script

**What it is:** A consumable item or server-side toggle that lets a player make a call appearing as a different number to the recipient. The server substitutes the caller number in the call payload. Detectable by authorized police tools (wiretap cross-reference).

**What to build:**
- `spoof_as` optional field in the `initiate call` event payload.
- Server validates: the player must possess the configured spoof item (`spoofing.itemName`) or the call is rejected.
- Recipient sees the spoofed number; call history on the recipient's side stores the spoofed number but the server log stores the real one.
- `config.json` keys: `spoofing.enabled`, `spoofing.itemName`, `spoofing.logRealNumber`.

---

## 9. Social & Content Creation

### 9.1 Real Mobile Companion App (iOS / Android)

**Inspired by:** GKSPhone V2's most differentiating feature; no open-source phone script offers this

**What it is:** A real iOS and Android companion app that connects to the FiveM server via a persistent WebSocket. Players can read and reply to messages, check their Twitter/SnapGram feed, and see missed calls while away from their PC.

**What to build:**
- A React Native (Expo) app in a new `apps/mobile/` workspace package.
- Server-side WebSocket endpoint in `apps/api/` (Express + `ws`) that authenticates via a token the player generates in-game (`/phoneotp`).
- Push to messages, new notifications, and call missed events forwarded over the WebSocket.
- Read-only gallery and timeline browsing (no game-native interactions like calling out of game unless pma-voice supports it).

**Files affected:**
- New: `apps/mobile/` (React Native / Expo)
- `apps/api/src/index.ts` — WebSocket upgrade + OTP auth
- `pnpm-workspace.yaml`

---

### 9.2 Photo Filters & In-Phone Editing

**Inspired by:** Real-world Instagram; not in any current FiveM phone script

**What it is:** After taking a photo in the Camera app, a filter strip appears (grayscale, sepia, vivid, noir, etc.) and basic sliders (brightness, contrast, saturation) before saving to the gallery.

**What to build:**
- A `PhotoEditor` component in `apps/phone/src/apps/camera/` that uses CSS `filter` on a `<canvas>` element.
- Filters defined as a list of CSS filter strings; applied live via `canvas.getContext('2d')`.
- "Save" exports the filtered canvas to base64 and proceeds through the existing photo upload pipeline.

**Files affected:**
- `apps/phone/src/apps/camera/components/`

---

### 9.3 Story / Status System (24-Hour Expiring Posts)

**Inspired by:** WhatsApp Status / Instagram Stories; not in any current phone script

**What it is:** A lightweight status system where any player can post a photo or short text that expires after 24 in-game hours (or real-world hours, configurable). Other players see a status ring around a poster's contact avatar.

**What to build:**
- `npwd_statuses` table: `id`, `phone_number`, `content_type`, `content_url`, `text`, `expires_at`.
- Status ring indicator on contact avatars in the Contacts app and the Messages list.
- A Status tab in the Camera/Gallery app to post and view stories.

---

### 9.4 Voice Notes / Walkie-Talkie Messages

**Inspired by:** Discord voice messages, WhatsApp voice messages; the Match app already has `RecordVoiceMessage.tsx`

**What it is:** In-message voice recordings that play back inline. Push-to-record button in the message composer; recorded as a short audio blob, uploaded to the media host, stored as an audio message type.

This is listed in Part A §2.1 for completeness, but deserves emphasis here because it is the single most-requested messaging enhancement across the CFX community and **zero** current open-source phone scripts implement it with full record/playback inline.

---

### 9.5 Reaction Emojis on Messages

**Inspired by:** iMessage / Telegram reactions; not in any FiveM phone script

**What it is:** Long-press a message to react with an emoji. Reactions are stored per-message and displayed as a floating pill below the bubble showing the emoji and a count.

**What to build:**
- `npwd_message_reactions` table: `message_id`, `phone_number`, `emoji` (single Unicode char), `created_at`.
- Long-press context menu shows emoji picker (6 preset + custom).
- `MessageBubble.tsx` renders reaction pills with count; tap to see who reacted.

---

### 9.6 Read Receipts & Typing Indicators

**Inspired by:** Standard modern messaging UX; not in NPWD or GKSPhone

**What it is:** "Delivered" / "Read" status ticks on sent messages. A "…" animated typing bubble when the other party is composing.

**What to build:**
- Server events: `npwd:messageRead(conversationId, messageId)` emitted when the recipient's Messages app renders the bubble on screen.
- Typing: debounced `npwd:typingStart` / `npwd:typingStop` events emitted from `MessageInput.tsx`; forwarded to conversation participants.
- `config.json` key: `messages.readReceipts` (boolean), `messages.typingIndicators` (boolean).

---

## 10. Developer Platform & Ecosystem

### 10.1 Official Custom App Template (Scaffold CLI)

**Inspired by:** Quasar Smartphone PRO ("developer app system with a custom app template"), CodeM ("easy app expansion")

**What it is:** A CLI command (`pnpm create npwd-app`) that scaffolds a new external app with all boilerplate: NUI component, server controller, client events, Recoil atoms, and Module Federation config.

**What to build:**
- A `packages/create-npwd-app/` package using `prompts` + file templates.
- Generates the complete directory structure for a minimal external app in seconds.
- Includes a TypeScript-typed example that connects to the NPWD notification system.

---

### 10.2 NPWD Developer Dashboard (Web Admin Panel)

**Inspired by:** Server admin needs across all phone scripts; no current phone script offers this

**What it is:** A web-based admin panel (running in `apps/api/`) where server owners can:
- View all registered phone numbers and their owners.
- Moderate Twitter/SnapGram posts (delete, warn user).
- View and manage wiretap orders.
- Push server-wide announcements as system notifications.
- Review Discord-webhook-mirrored evidence reports.

**What to build:**
- Extend `apps/api/src/` with an `/admin` Express router, JWT-gated.
- Simple React SPA (can be a new `apps/admin/` Vite app in the monorepo).
- Real-time player list via Server-Sent Events from the game server.

---

### 10.3 Lua Bridge / Export Compatibility Layer

**Inspired by:** The majority of FiveM servers use Lua for their custom scripts, not TypeScript

**What it is:** A `npwd_lua_bridge` companion resource (pure Lua) that exposes all NPWD server exports as named Lua functions and events, so server owners can integrate NPWD from Lua scripts without knowing TypeScript.

```lua
-- Example usage after bridge is loaded:
exports['npwd_lua_bridge']:sendNotification(source, {
  app = 'MESSAGES',
  title = 'New Message',
  body = 'You have a new message from police!',
})
```

**Files affected:**
- New: `examples/npwd_lua_bridge/` in the monorepo
- Documentation update

---

### 10.4 Webhook / Zapier-Style Automation Triggers

**Inspired by:** Enterprise app integrations; unique in the FiveM space

**What it is:** Server operators can configure outbound HTTP webhooks triggered by NPWD events (new tweet, new marketplace listing, player called 911). This allows integration with external tools (Discord bots, web dashboards, Google Sheets via Zapier) without modifying NPWD code.

**What to build:**
- `config.json` key: `webhooks` — array of `{ event, url, secret }` objects.
- A webhook dispatcher in `apps/game/server/lib/webhook-dispatcher.ts` that fires POST requests on configured events.
- Signed with HMAC-SHA256 using the `secret` so receivers can verify authenticity.

---

### 10.5 Plugin / Hook System for Server-Side App Logic

**Inspired by:** The `onMessage` intercept issue (#1052) generalized into a full plugin pattern

**What it is:** A first-class server-side hook system where any resource can register middleware for NPWD events:

```typescript
exports.npwd.registerHook('beforeSendMessage', async (payload, next) => {
  if (containsBannedWords(payload.message)) return; // cancel
  await next(payload); // allow
});
```

This is more powerful than the current single-export pattern and enables filter plugins, logging plugins, and moderation bots.

**Files affected:**
- New: `apps/game/server/lib/hook-system.ts`
- Integrate hook dispatch points into all service methods

---

## 11. Accessibility & Quality of Life

### 11.1 Text Size / Font Scaling

Most phone scripts ignore accessibility. NPWD already has a "Zoom" slider (100%–70%) in Settings, but text remains fixed.

**What to add:** Separate font-size scalar from the zoom setting. Use a CSS custom property (`--npwd-font-scale`) applied at the root; all `font-size` values use `em`/`rem` relative to it.

---

### 11.2 Colorblind / High Contrast Mode

**What to add:** A toggle in Settings that switches to a high-contrast palette (WCAG AA compliant) and replaces all color-only indicators (notification dots, status badges) with shape + color combinations.

---

### 11.3 Haptic Feedback Simulation (Screen Flash on Notification)

Real phones vibrate. FiveM can't vibrate the controller in all setups, but a very brief screen edge flash (semi-transparent white border) on notification arrival mimics the feeling of a buzz.

**What to add:** A `NotificationFlash` component that mounts a `position: fixed` border overlay and fades out in 200 ms on each new notification.

---

### 11.4 Quick-Reply from Notification Banner

**What it is:** When a message notification banner appears at the top of the phone (while in another app), the player can type a reply directly in the banner without leaving the current app.

**What to build:**
- Expand the notification alert (`NotificationAlert.tsx`) with a text input that shows on swipe-down of the banner.
- Submits via the existing send-message server event with the conversation ID from the notification payload.

**Files affected:**
- `apps/phone/src/os/new-notifications/components/NotificationAlert.tsx`
- `apps/phone/src/apps/messages/`

---

### 11.5 Scheduled Messages

**What it is:** Players can schedule a message to be sent at a future in-game time. Useful for RP reminders, scheduled threats, automated business messages.

**What to build:**
- A "Send Later" option in `MessageInput.tsx`; opens a time picker.
- `npwd_scheduled_messages` table: `id`, `conversation_id`, `sender_phone`, `message`, `send_at`.
- Server tick (every 30 seconds) checks for due scheduled messages and delivers them.

---

### 11.6 Search Across All Apps

**What it is:** A global search bar accessible from the home screen (swipe down, like iOS Spotlight) that searches contacts, messages, tweets, notes, marketplace listings, and gallery captions simultaneously.

**What to build:**
- A `GlobalSearch` overlay component in `apps/phone/src/os/`.
- Each app registers a search adapter implementing `search(query: string): SearchResult[]`.
- Results grouped by app type with icons; tapping a result deep-links into the relevant app.

---

### 11.7 Multiple Wallpaper Slots + Animated Wallpapers

**Inspired by:** Community demand; NPWD has wallpaper support but only static images

**What to add:**
- Predefined animated wallpapers (CSS/Canvas-based, not video — for performance): particle rain, aurora, retro grid.
- Multiple wallpaper "slots" for different times of day (day/night auto-switch based on in-game time).
- `config.json` key: `ui.allowAnimatedWallpapers` (boolean, default off for performance).

---

## 12. Summary Matrix

| Enhancement | Source | Category |
|---|---|---|
| **Part A — GKSPhone V2 Parity** | | |
| Live Streaming App | GKSPhone V2 | New App |
| Music Player App | GKSPhone V2 | New App |
| SnapGram App | GKSPhone V2 | New App |
| AI Assistant App | GKSPhone V2 | New App |
| Bank App | GKSPhone V2 | New App |
| GPS / Saved Locations App | GKSPhone V2 | New App |
| SIM Card Management | GKSPhone V2 | New App |
| News App | GKSPhone V2 | New App |
| Email / Mail App | GKSPhone V2 | New App |
| Mini Games (3 games) | GKSPhone V2 | New App |
| Garage App | GKSPhone V2 | New App |
| Stock Market / Crypto | GKSPhone V2 | New App |
| Job Center App | GKSPhone V2 | New App |
| Services / Dispatch App | GKSPhone V2 | New App |
| MDT App | GKSPhone V2 | New App |
| Taxi App | GKSPhone V2 | New App |
| House App | GKSPhone V2 | New App |
| Messages Rich Media | GKSPhone V2 | Existing App |
| Group & Video Calls | GKSPhone V2 | Existing App |
| Camera Video Recording | GKSPhone V2 | Existing App |
| DarkChat Multi-Account | GKSPhone V2 | Existing App |
| Twitter Polls / Audio / Video | GKSPhone V2 | Existing App |
| Match Profile Images + Filters | GKSPhone V2 | Existing App |
| Notes Image Attachments | GKSPhone V2 | Existing App |
| Marketplace Car Seller | GKSPhone V2 | Existing App |
| Dual Phone Design | GKSPhone V2 | OS Shell |
| AirDrop / FastShare | GKSPhone V2 | OS Shell |
| Signal Dead Zones | GKSPhone V2 | OS Shell |
| Battery / Power Bank | GKSPhone V2 | OS Shell |
| Online Status in Contacts | GKSPhone V2 | OS Shell |
| Phone PIN Lock Screen | GKSPhone V2 | OS Shell |
| Notification DND Mode | GKSPhone V2 | OS Shell |
| In-Phone App Gallery | GKSPhone V2 | OS Shell |
| Message Intercept Export (#1052) | NPWD Issue | Server |
| Phone Reset Export (#985) | NPWD Issue | Server |
| Spam Protection Upgrade | GKSPhone V2 | Server |
| Anonymous Call Flag (#771) | NPWD Issue | Server |
| On-Disk Image Upload (#1176) | NPWD Issue | Server |
| Default Browser URL (#947) | NPWD Issue | Server |
| Group Chat Participant Mgmt (#1120) | NPWD Issue | Server |
| Typed Server Export SDK | Architecture | DX |
| External App Registry Endpoint | Architecture | DX |
| React 18 Migration | Architecture | DX |
| Vite 5 Upgrade | Architecture | DX |
| E2E Test Harness | Architecture | DX |
| **Part B — Competitive Differentiation** | | |
| Unique / Stealable Phone Items | LB Phone | Immersive RP |
| Payphone / Phone Booth | LB Phone + Community | Immersive RP |
| Call Speaker / Hands-Free Mode | CodeM mPhone 2.0 | Immersive RP |
| Message Forwarding & Reply Threading | CodeM mPhone 2.0 | Immersive RP |
| In-Message Money Transfer | CodeM mPhone 2.0 | Immersive RP |
| Universal FastShare / AirShare | CodeM + LB Phone | Immersive RP |
| Dynamic Island / Live Activities | nPhone + Quasar | OS Realism |
| Home Screen Widgets | Quasar Smartphone PRO | OS Realism |
| App Folders on Home Screen | Quasar Smartphone PRO | OS Realism |
| Clock App (Alarms, Timers) | nPhone + LB Phone | OS Realism |
| Weather App | nPhone + LB Phone | OS Realism |
| Calendar App | Unique (no current script has it) | OS Realism |
| Face ID / Biometric Animation | nPhone + Quasar | OS Realism |
| Per-App Notification Sounds | nPhone | OS Realism |
| Burner / Trap Phone Mode | CFX Community | Criminal RP |
| Call Wiretap | Unique (no current script has it) | Criminal RP |
| Message Evidence Extraction | Unique (no current script has it) | Criminal RP |
| Encrypted / Self-Destructing Messages | Unique (no current script has it) | Criminal RP |
| Number Spoofing / Caller ID Override | Unique (no current script has it) | Criminal RP |
| Real Mobile Companion App | GKSPhone V2 (unique open-source) | Social |
| Photo Filters & In-Phone Editing | Unique | Social |
| Story / Status System (24h posts) | Unique (no current script has it) | Social |
| Voice Notes (inline record/play) | Community demand | Social |
| Reaction Emojis on Messages | Unique (no current script has it) | Social |
| Read Receipts & Typing Indicators | Unique (no current script has it) | Social |
| Scaffold CLI (`create-npwd-app`) | Quasar + CodeM | Dev Platform |
| Web Admin Dashboard | Unique | Dev Platform |
| Lua Bridge Companion Resource | Community demand | Dev Platform |
| Webhook / Automation Triggers | Unique | Dev Platform |
| Plugin / Hook System | Architecture | Dev Platform |
| Text Size / Font Scaling | Accessibility | QoL |
| Colorblind / High Contrast Mode | Accessibility | QoL |
| Haptic Feedback Simulation | Unique | QoL |
| Quick-Reply from Notification Banner | Standard UX | QoL |
| Scheduled Messages | Unique | QoL |
| Global Search (Spotlight-style) | Standard UX | QoL |
| Animated Wallpapers + Day/Night Slots | Community demand | QoL |
|---|---|---|---|
| Live Streaming App | New App | Yes | — |
| Music Player App | New App | Yes | — |
| SnapGram App | New App | Yes | — |
| AI Assistant App | New App | Yes | — |
| Bank App | New App | Yes | — |
| GPS / Saved Locations App | New App | Yes | — |
| SIM Card Management | New App | Yes | — |
| News App | New App | Yes | — |
| Email / Mail App | New App | Yes | — |
| Mini Games | New App | Yes | — |
| Garage App | New App | Yes | — |
| Stock Market / Crypto | New App | Yes | — |
| Job Center App | New App | Yes | — |
| Services / Dispatch App | New App | Yes | — |
| MDT App | New App | Yes | — |
| Taxi App | New App | Yes | — |
| House App | New App | Yes | — |
| Messages Rich Media | Existing App | Yes | — |
| Group & Video Calls | Existing App | Yes | — |
| Camera Video Recording | Existing App | Yes | — |
| DarkChat Multi-Account | Existing App | Yes | — |
| Twitter Polls/Audio/Video | Existing App | Yes | — |
| Match Profile Images + Filters | Existing App | Yes | — |
| Notes Image Attachments | Existing App | Yes | — |
| Marketplace Car Seller | Existing App | Yes | — |
| Dual Phone Design | OS Shell | Yes | — |
| AirDrop | OS Shell | Yes | — |
| Signal Dead Zones | OS Shell | Yes | — |
| Battery / Power Bank | OS Shell | Yes | — |
| Online Status in Contacts | OS Shell | Yes | — |
| Phone PIN Lock Screen | OS Shell | Yes | — |
| Notification DND Mode | OS Shell | Partial | — |
| In-Phone App Gallery | OS Shell | Yes | — |
| Message Intercept Export | Server | No | #1052 |
| Phone Reset Export/Command | Server | No | #985 |
| Spam Protection Upgrade | Server | Yes | — |
| Anonymous Call Export Flag | Server | No | #771 |
| On-Disk Image Upload | Server | No | #1176 |
| Default Browser URL Config | Server | No | #947 |
| Group Chat Participant Mgmt | Server | No | #1120 |
| Typed Server Export SDK | DX | No | — |
| External App Registry Endpoint | DX | No | — |
| React 18 Migration | DX | No | — |
| Vite 5 Upgrade | DX | No | — |
| E2E Test Harness | DX | No | — |
