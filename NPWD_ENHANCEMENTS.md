# NPWD Enhancement Opportunities

**Reference:** GKSPhone V2 (latest version as of February 28, 2026) — [gkshop.org](https://gkshop.org/)

This document identifies possible enhancements for NPWD by comparing its current feature set against GKSPhone V2, the most feature-complete alternative FiveM phone resource currently available. Each enhancement is grounded in what GKSPhone V2 delivers and mapped against what NPWD currently provides.

---

## Table of Contents

1. [New Apps to Introduce](#1-new-apps-to-introduce)
2. [Enhancements to Existing Apps](#2-enhancements-to-existing-apps)
3. [OS-Level & Phone Shell Improvements](#3-os-level--phone-shell-improvements)
4. [Server-Side & Framework Improvements](#4-server-side--framework-improvements)
5. [Developer Experience & Architecture](#5-developer-experience--architecture)
6. [Summary Matrix](#6-summary-matrix)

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

## 6. Summary Matrix

| Enhancement | Category | GKSPhone Parity | NPWD Issue Ref |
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
