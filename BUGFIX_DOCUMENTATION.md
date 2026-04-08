# NPWD Bug Fix Documentation

This document tracks all identified bugs, their root causes, and the solutions applied. Issues are sourced from the upstream `project-error/npwd` GitHub issue tracker.

---

## Table of Contents

1. [Fixed Bugs (Code Changes Applied)](#fixed-bugs)
2. [Configuration & Setup Issues (User-Side)](#configuration--setup-issues)
3. [Environment & Dependency Issues](#environment--dependency-issues)
4. [Feature Requests / Enhancements](#feature-requests--enhancements)
5. [Wont-Fix / Out of Scope](#wont-fix--out-of-scope)

---

## Fixed Bugs

### Issue #1175 — Back button breaks permanently when pressed on home screen

**Affected versions:** 3.15.0+  
**File(s) changed:** `apps/phone/src/os/navigation-bar/components/Navigation.tsx`

**Problem:**  
When a player opens the phone and presses the back (chevron left) navigation button while still on the home screen (the `/` route), `history.goBack()` is called. Because there is no previous history entry, the browser history enters a broken state. After this, pressing the back button when inside any app has no effect, permanently until the game is restarted.

**Root cause:**  
`handleGoBackInHistory` called `history.goBack()` unconditionally. When already at the root route `/`, there is nothing to go back to, so the history stack is corrupted.

**Solution:**  
Guard the `history.goBack()` call with `!isExact` (i.e. only go back when NOT on the home screen). The back button is also visually dimmed (`opacity: 0.3`) and marked `disabled` when on the home screen to give the player a visual cue.

```typescript
const handleGoBackInHistory = () => {
  if (!isExact) {
    history.goBack();
  }
};
```

---

### Issue #1198 — `disabledApps` config array has no effect in-game

**Affected versions:** 3.16.0  
**File(s) changed:** `apps/phone/src/os/apps/hooks/useApps.tsx`

**Problem:**  
Adding an app ID (e.g. `"BROWSER"`) to the `disabledApps` array in `config.json` does not hide the app from the phone's home screen or prevent it from being opened.

**Root cause:**  
The filtering logic was commented out:
```typescript
//const filteredApps = apps.filter((app) => !ResourceConfig?.disabledApps.includes(app.id));
```
The `resourceConfig` from Recoil state was never read in `useApps`, so no filtering ever happened.

**Solution:**  
Read `resourceConfig` from `phoneState.resourceConfig` inside `useApps` and compute `isDisabled` by OR-ing the static `app.disable` flag with `disabledApps.includes(app.id)`. The `resourceConfig` is added to the `useMemo` dependency array so the list re-renders when config loads.

```typescript
const disabledApps: string[] = resourceConfig?.disabledApps ?? [];
const isDisabled = app.disable || disabledApps.includes(app.id);
```

---

### Issue #952 — "Failed to create your profile" when posting tweets with images (Discord webhook)

**Affected versions:** All versions using Discord webhook image upload  
**File(s) changed:** `apps/game/server/lib/http-service.ts`

**Problem:**  
When uploading a photo via a Discord webhook and then attaching it to a tweet, the upload appears to succeed but the tweet fails with "Failed to create your profile". The image URL stored is `https://media.discordapp.net/attachments/...` (the `proxy_url`) which is an ephemeral CDN link that expires and cannot be embedded.

**Root cause:**  
In `webhookPhotoUpload`, the code stored `response.attachments[0].proxy_url` instead of `response.attachments[0].url`. The `proxy_url` points to Discord's media proxy which throttles or denies non-browser access; `url` points to the permanent `cdn.discordapp.com` which is always accessible.

**Solution:**  
Change `proxy_url` to `url`:

```typescript
resolve(response.attachments[0].url);
```

---

### Issue #1200 — Base64 data strip leaves corrupt image data (photo upload)

**Affected versions:** All  
**File(s) changed:** `apps/game/server/photo/photo.service.ts`

**Problem:**  
When taking a photo and uploading it via screenshot-basic, the resulting image file on disk may be corrupt, leading to failed uploads or broken thumbnails in the gallery.

**Root cause:**  
The base64 header strip regex was missing the trailing comma separator:
```typescript
// Before (wrong — leaves a leading comma in the base64 string)
data.replace(`data:${type};base64`, '')

// After (correct)
data.replace(`data:${type};base64,`, '')
```
The leading comma left in the base64 string corrupts the decoded binary data.

**Solution:**  
Add the missing comma to the replacement pattern.

---

### Issue #993 — Enter key to send message inserts blank line at start of next message

**Affected versions:** All  
**File(s) changed:** `apps/phone/src/apps/messages/components/form/MessageInput.tsx`

**Problem:**  
When a player types a message and sends it by pressing Enter, the next message they compose starts with an empty line above the text. This is because a `\n` is inserted by the browser into the textarea value before the `keydown` handler clears it, and the cleared state still carries the newline.

**Root cause:**  
`setMessage('')` clears the input, but the message text sent to the server was not trimmed, and the `message.trim()` check happened after sending. The textarea `value` was set to `''` but some browser + React state timing combinations let the `\n` linger.

**Solution:**  
Trim the message before both checking it and sending it:
```typescript
const trimmed = message.trim();
if (trimmed) {
  await sendMessage({ ..., message: clean(trimmed), ... });
  setMessage('');
}
```
This ensures the sent message is always clean and the cleared state starts fresh.

---

### Issue #1190 — External app notifications not showing (notification silently dropped)

**Affected versions:** 3.14.3+  
**File(s) changed:**  
- `apps/phone/src/os/new-notifications/useNotificationListener.ts`  
- `apps/phone/src/os/new-notifications/useNotification.tsx`

**Problem:**  
Notifications sent from external apps (e.g. `npwd_qbx_mail`) via the notification API do not appear on the phone, even though the external app itself works. Built-in app IDs like `"TWITTER"` work fine.

**Root cause:**  
`useNotificationListener` calls `getApp(data.appId)`. If the external app has not finished loading its remote entry by the time the first notification arrives (a common race condition), `getApp` returns `null` and the code does a hard `return` — silently dropping the notification. The same issue exists in `useNotification.tsx` where `app.id` would throw if `app` is `null`.

**Solution:**  
Fall back to using `data.appId` directly when the app is not yet registered, logging a warning instead of an error, so the notification is always delivered. In `useNotification.tsx`, use `resolvedAppId = app ? app.id : appId` throughout:

```typescript
if (!app) {
  console.warn(`App "${data.appId}" not found. Using raw appId as fallback.`);
  enqueueNotification({ appId: data.appId, ... });
  return;
}
```

---

### Issue #1141 — NDCore phone number becomes NULL on character change or disconnect

**Affected versions:** 3.13.0+  
**File(s) changed:**  
- `apps/game/server/players/player.database.ts`  
- `apps/game/server/players/player.service.ts`

**Problem:**  
When using the ND Core framework integration, a player's phone number in the `nd_characters` database table is set to `NULL` after they disconnect or change character. On the next load, NPWD generates a new phone number for the character, causing them to lose their existing messages, contacts, and call history associations.

**Root cause:**  
ND Core clears the `phonenumber` column during its own character unload routine. NPWD's `handleUnloadPlayerEvent` only removes the player from its in-memory maps; it never writes the phone number back to the database before that happens. When the character reloads, `findOrGeneratePhoneNumber` reads `NULL` from the database and generates a brand-new number.

**Solution:**  
Before removing a player from the in-memory maps on unload, persist their current phone number to the player table using a new `savePhoneNumber` method on `_PlayerRepo`:

```typescript
async handleUnloadPlayerEvent(src: number) {
  await this.clearPlayerData(src);

  const player = this.getPlayer(src);
  if (player) {
    await this.playerDB.savePhoneNumber(player.getIdentifier(), player.getPhoneNumber());
  }

  this.deletePlayerFromMaps(src);
  ...
}
```

```sql
UPDATE {playerTable} SET {phoneNumberColumn} = ? WHERE {identifierColumn} = ?
```

---

### Issue #1104 — Calls/messages fail when number is entered without hyphens

**Affected versions:** All  
**File(s) changed:**  
- `apps/game/server/misc/phoneUtils.ts` (new file)  
- `apps/game/server/calls/calls.service.ts`  
- `apps/game/server/messages/messages.service.ts`

**Problem:**  
NPWD stores phone numbers in `xxx-xxx-xxxx` format. If a player dials `5555551212` (no hyphens), the system cannot match it to the stored `555-555-1212` and the call or message never reaches the recipient.

**Root cause:**  
No normalization was applied to the input phone number before looking up the recipient in the player map or database.

**Solution:**  
Introduced a `normalizePhoneNumber(input: string): string` utility that converts a 10-digit all-numeric string to hyphenated format. Applied to `receiverNumber` in `calls.service.ts` and to conversation `participants` in `messages.service.ts`:

```typescript
export function normalizePhoneNumber(input: string): string {
  const stripped = input.replace(/-/g, '').trim();
  if (/^\d{10}$/.test(stripped)) {
    return `${stripped.slice(0, 3)}-${stripped.slice(3, 6)}-${stripped.slice(6)}`;
  }
  return input.trim();
}
```

---

### Issue #1016 — Player can walk/shoot while typing in contacts app input fields

**Affected versions:** 1.7.1+  
**File(s) changed:** `apps/phone/src/ui/components/Input.tsx`

**Problem:**  
When a player clicks on the search bar or any input field in the Contacts app (or any other app using the shared input components), GTA V's movement controls are not disabled. The player can continue to move, aim, and shoot while typing.

**Root cause:**  
The shared input components (`NPWDInput`, `NPWDTextarea`, `NPWDSearchInput`, `TextField`, `InputBase`) only call `toggleKeys(false)` on `onMouseUp`. However, focus can also be gained via Tab, touch tap, or programmatic `focus()` calls that do not trigger `onMouseUp`.

**Solution:**  
Added `onFocus` event handlers to all shared input components that call `toggleKeys(false)`. This guarantees controls are disabled regardless of how the input receives focus:

```typescript
onFocus={(e) => {
  toggleKeys(false);
  if (props.onFocus) props.onFocus(e);
}}
```

---

### Issue #1210 — TypeError: Cannot read properties of undefined (reading 'map') in Autocomplete

**Affected versions:** 3.15.1-beta.2+  
**File(s) changed:**  
- `apps/phone/src/apps/messages/components/modal/MessageContactModal.tsx`  
- `apps/phone/src/apps/messages/components/form/NewMessageGroupForm.tsx`  
- `apps/phone/src/apps/contacts/hooks/state.ts`

**Problem:**  
The MUI Autocomplete component throws `TypeError: Cannot read properties of undefined (reading 'map')` when trying to render. This crashes the phone UI and makes autocomplete-dependent features (contact search, new group message) unusable.

**Root cause:**  
Two issues:

1. The `options` prop of `<Autocomplete>` in `MessageContactModal.tsx` received the raw `contacts` Recoil value, which can be `undefined` while loading (async selector). MUI's internal `groupedOptions` rendering assumes `options` is always an array.

2. In `contacts/hooks/state.ts`, the `filteredContacts` selector returned `contacts` (the Recoil atom reference itself) instead of `contactsValue` (the resolved array) when no filter was active. This produced a non-array value being passed as `options`.

**Solution:**  
- Added `?? []` null-coalescing guards on all `options` props passed to `<Autocomplete>`.
- Fixed the `filteredContacts` selector to return `contactsValue` (the resolved array):

```typescript
// Before (bug)
if (!filterInputVal) return contacts;

// After (fix)
if (!filterInputVal) return contactsValue;
```

---

## Configuration & Setup Issues

These are issues caused by incorrect setup or misconfiguration by the server operator. No code changes are needed — the solution is documentation/guidance.

### Issue #1201 — "No such export newPlayer in resource npwd"

**Problem:** The `newPlayer` and `unloadPlayer` exports from NPWD are only registered when `useResourceIntegration: true` is set in `config.json`. If a QBCore/QB-NPWD integration tries to call these exports before the config is loaded, the server throws this error.

**Solution:**
1. Set `"useResourceIntegration": true` in `config.json` under `general`.
2. Ensure `qb-npwd` (or equivalent) starts **before** `npwd` in your `server.cfg`.
3. Do NOT call `exports.npwd:newPlayer` on resource start — use the `playerLoaded` event from your framework bridge instead.

---

### Issue #1189 — ESX integration not working

**Problem:** The ESX bridge requires `useResourceIntegration` to be set correctly and `es_extended` to be started before NPWD.

**Solution:**
1. In `config.json`, set `"useResourceIntegration": true` and the appropriate `database` column mappings for your ESX version (see `config.default.json` for field names).
2. Ensure the resource start order in `server.cfg` is: `es_extended` → `npwd`.
3. For ESX Legacy 1.9+, use the standard `playerLoaded` / `playerUnloaded` exports; do not manually call `newPlayer`.

---

### Issue #1203 / #1092 — `screenshot-basic` not found / dependency error

**Problem:** NPWD requires `screenshot-basic` to be installed and started for the camera app to work. The `fxmanifest.lua` declares it as a dependency.

**Solution:**
1. Download `screenshot-basic` from https://github.com/citizenfx/screenshot-basic.
2. Add it to your resources folder and start it **before** NPWD in `server.cfg`.
3. Set the `SCREENSHOT_BASIC_TOKEN` convar in your server config:
   ```
   set SCREENSHOT_BASIC_TOKEN "your-token-here"
   ```

---

### Issue #1182 — "Failed to load external app `npwd_services`"

**Problem:** An external app listed in the `apps` array of `config.json` could not be loaded.

**Solution:**
1. Ensure the external app resource is installed and started **before** NPWD.
2. The app name in the `apps` array must exactly match the FiveM resource name.
3. The external app must expose a `web/dist/remoteEntry.js` endpoint (Module Federation).
4. Check the browser console for the specific load error — most commonly the resource is not started.

---

### Issue #995 — Warning: could not find `client_script` / `server_script`

**Problem:** NPWD ships as compiled JavaScript. The `fxmanifest.lua` points to `dist/game/client/client.js` and `dist/game/server/server.js`. If the resource was downloaded as source (without running `pnpm build`), these files do not exist.

**Solution:**
- Use a release build from the GitHub Releases page, which includes the pre-compiled `dist/` folder.
- If running from source, run `pnpm install && pnpm build` in the workspace root to compile the scripts.

---

### Issue #1113 / #1009 — Database `getaddrinfo ENOTFOUND` / `Access denied` errors

**Problem:** NPWD cannot connect to the MySQL/MariaDB database.

**Solution:**
1. Ensure the `npwd:database` convar is set correctly in `server.cfg`:
   ```
   set npwd:database '{"host":"127.0.0.1","port":3306,"user":"root","password":"yourpass","database":"yourdb"}'
   ```
2. Use `127.0.0.1` instead of `localhost` — Node.js resolves `localhost` differently than MySQL clients.
3. Ensure the database user has `SELECT`, `INSERT`, `UPDATE`, `DELETE` privileges on the NPWD schema.
4. Run `import.sql` against your database to create the required tables.

---

### Issue #1089 — `import.sql` not working

**Problem:** Errors when importing `import.sql` into the database, such as foreign key constraint failures or duplicate table errors.

**Solution:**
1. Run `import.sql` on a fresh `npwd`-specific schema/database, or use `IF NOT EXISTS` (all `CREATE TABLE` statements already use this).
2. If upgrading, run only the `ALTER TABLE` migration statements at the top of the file (they are commented out by default — uncomment the ones you need).
3. If you get foreign key errors, disable foreign key checks temporarily:
   ```sql
   SET FOREIGN_KEY_CHECKS = 0;
   SOURCE /path/to/import.sql;
   SET FOREIGN_KEY_CHECKS = 1;
   ```

---

### Issue #1010 — Error when using `/relog` in multi-character frameworks

**Problem:** When a player uses a multi-character `/relog` command (ESX Legacy), NPWD throws an error because the player was already unloaded but a second unload or reload event fires unexpectedly.

**Solution:**
1. Ensure `useResourceIntegration: true` is set in `config.json`.
2. Use the `exports.npwd:unloadPlayer(source)` export in your multi-char resource before loading the new character, and `exports.npwd:newPlayer({...})` after.
3. Do not call both the standalone `playerDropped` path AND the `unloadPlayer` export — use one or the other depending on your framework bridge config.

---

### Issue #1122 — How to configure `defaultContacts`

**Problem:** The `defaultContacts` configuration field is not documented.

**Solution:**  
In `config.json`, add default contacts that every new player receives:
```json
"defaultContacts": [
  {
    "display": "Police Department",
    "number": "911"
  },
  {
    "display": "EMS",
    "number": "912"
  }
]
```
These contacts are created for a player on first load if they do not already exist.

---

### Issue #1162 — Browser app cannot open external websites (iframe blocked)

**Problem:** The in-phone browser app uses an `<iframe>` to load websites. Most modern websites send `X-Frame-Options: DENY` or `Content-Security-Policy: frame-ancestors 'none'` headers which prevent embedding in iframes.

**Root cause / Limitation:** This is a browser security policy enforced by the websites themselves — it cannot be overridden from the client side.

**Workaround:**
- Only link to websites that explicitly allow iframe embedding.
- For server-hosted web apps (e.g. custom housing panels), add the header `X-Frame-Options: SAMEORIGIN` or a permissive `frame-ancestors` CSP to your web server.
- Consider using the NPWD external app system instead of the browser for complex integrations.

---

## Environment & Dependency Issues

### Issue #1200 — `[DEP0005] DeprecationWarning: Buffer() is deprecated`

**Problem:** The FXServer console shows a Node.js deprecation warning about `Buffer()`.

**Root cause:** NPWD's own code already uses `Buffer.from()` correctly. The warning originates from a third-party dependency (likely an older version of `node-fetch` or `screenshot-basic`).

**Solution:**  
The NPWD codebase has been audited and the base64 strip regex was also corrected (was missing the trailing comma). For the external dependency warning, run FXServer with `--trace-deprecation` to identify the exact callsite. Update the offending dependency if possible, or suppress the warning if it is non-critical.

---

### Issue #1033 — Radar/minimap still visible in camera photos

**Problem:** Despite the changelog mentioning that the radar is hidden during photo capture, it remains visible in taken photos.

**Root cause:** Hiding the radar requires specific NUI/game scripting that toggles the HUD component. This behavior depends on the game build version and may not work consistently across all FXServer artifact versions.

**Solution:**
- Ensure you are running the latest NPWD release.
- Try using `SetRadarBigmapEnabled(false, false)` in a client Lua script before taking a photo if the issue persists on your server.

---

## Feature Requests / Enhancements

The following are open enhancement requests that have not yet been implemented but are tracked for future work.

| Issue | Title | Description |
|-------|-------|-------------|
| #1176 | Add support for on-disk uploads | Allow saving uploaded photos directly to the server filesystem without requiring a third-party image host |
| #1136 | Gallery import | Allow importing existing images from a URL into the phone gallery |
| #1120 | Add/remove people from group chats | Allow group chat participants to be managed after creation |
| #1104 | *(Fixed)* | Phone number normalization (handled above) |
| #1052 | Ability to cancel messages via `onMessage` event | Allow server-side scripts to intercept and cancel outgoing messages |
| #1045 | Phone booth | Allow players to use a stationary phone without holding the mobile phone |
| #947 | Change default browser URL | Allow config to set the default URL opened when the browser app launches |
| #985 | Phone reset command | Add a command or export to reset a player's phone (clear data, regenerate number) |
| #838 | Deleting photos confirmation dialog | Prompt the user to confirm before bulk-deleting photos |
| #771 | Anonymous call toggle in `startPhoneCall` export | Allow external resources to initiate anonymous calls via the export |

---

## Wont-Fix / Out of Scope

| Issue | Title | Reason |
|-------|-------|--------|
| #1162 | Browser iframe blocked by external sites | Third-party websites' security headers; cannot be fixed in NPWD |
| #1205 | How to use SaltyChat | SaltyChat is a separate resource; refer to their documentation |
| #1197 | Installation guide (French) | Documentation gap; refer to the official docs at projecterror.dev |
| #1207 | (No title, empty issue) | Insufficient information |
| #1204 | Bug: (empty description) | Insufficient information |
| #1174 | Bug: (empty description) | Insufficient information |
| #1211 | Bug: (empty description) | Insufficient information |
| #906  | Keep-open notifications (wontfix) | Marked wontfix by maintainers |
