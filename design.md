# Focus OS — Mobile Interface Design Plan

## Product framing

Focus OS is a quiet control center for attention. The app should feel like a first-party Android utility: calm, technical, private, and useful in a few taps. The core interaction is always intention first, then a clear preview of the environment, then a focus session with minimal interruption.

The design assumes portrait orientation and one-handed use. Primary actions sit in the lower half of the screen, tap targets are at least 44–48 dp, and advanced controls are progressively disclosed instead of crowding the first session.

## Screen list

| Screen | Primary content and functionality |
| --- | --- |
| Welcome / First intention | Short promise, “What are you working on?” choice chips for Study, Build, Read, and Custom, plus a single continue action. |
| Permission setup | Plain-language explanation of local data and device capabilities. Optional toggles for notifications, grayscale, and DND; every step can be skipped. |
| Home | Current intention or next action, active-session timer if running, today’s focus/screen-time/distraction summary, and quick-start saved modes. |
| Focus | Mode library with Study, Build, Deep Work, Read, and Custom. Each mode card shows duration, blocked categories, and allowed exceptions. |
| Mode preview / configuration | Duration picker, blocked apps/sites/content, allowed exceptions, strictness, grayscale and DND toggles, honest support-status labels, and Start session CTA. |
| Active session | Large remaining-time display, current mode, blocked-item summary, calm interruption guidance, and an intentional End session control. |
| Session complete | Focused duration, blocked attempts/restrictions applied, neutral completion copy, and actions to return Home or review Stats. |
| Stats | Weekly focus history, today’s definitions for focus/screen/distraction time, category usage bars, and top distracting targets. |
| More | Settings hub with schedules, blocking rules, unlock strictness, device behaviors, data export/deletion, and privacy explanation. |
| Schedules | Recurring mode schedules with day/time rows, enable/disable controls, conflict messaging, and add schedule action. |
| Blocking rules | App, domain, URL-path, and short-form target rows with support status and add-rule action. |
| Unlock & behaviors | Relaxed / Moderate / Strict / Hard strictness selector, delay/challenge settings, grayscale, DND, and recovery guidance. |
| Privacy & data | Local-first explanation, export action, delete-history action with confirmation, and no-account statement. |

## Navigation and layout

The primary tab bar has four destinations: **Home**, **Focus**, **Stats**, and **More**. The tab bar is a low-contrast charcoal surface with a single mint accent for the active destination. Modal and detail screens use a back affordance in the upper-left and keep the main CTA anchored near the bottom for one-handed reach.

Home leads with a compact greeting and an intention card rather than a dashboard full of numbers. Focus is the main place to choose and configure modes. Stats uses one weekly chart and a few explanatory cards; it should not show a gamified score or streak. More is an intentionally quiet list of settings grouped by purpose.

Cards use 18–24 dp corner radii, 1 px low-contrast borders, and restrained elevation. Avoid gradients, loud illustrations, decorative badges, or celebratory confetti. Use icons as functional labels, not decoration.

## Key user flows

### First session

1. User opens the app and reads the promise.
2. User taps **Study**, **Build**, **Read**, or **Custom**.
3. User optionally selects distracting apps and a strictness level.
4. User can skip optional DND, grayscale, and schedule setup.
5. User sees a mode preview with blocked and allowed items.
6. User taps **Start focus** and lands in the active session screen.
7. User ends or completes the session and sees a neutral completion summary.

### Quick-start from Home

1. User opens Home and sees the next recommended saved mode.
2. User taps a quick-start mode such as Study 90m.
3. A compact preview sheet confirms restrictions, strictness, and device behaviors.
4. User taps **Start focus** and the timer begins.

### Configure a custom mode

1. User opens Focus and taps **Create custom mode**.
2. User enters a name, chooses duration, and toggles blocked targets.
3. User adds domain or URL-path targets such as `reddit.com` or `youtube.com/shorts/*`.
4. User selects allowed exceptions and strictness.
5. User saves the mode and can start it immediately or later.

### Review and improve

1. User opens Stats after a session.
2. User sees focus duration, screen-time context, distraction time, and top targets.
3. User switches to weekly history for pattern recognition.
4. User opens More → Schedules to set recurring windows for a saved mode.

## Interaction and copy principles

Use descriptive, non-judgmental language: “Blocked during Study” instead of “You got distracted,” and “You can return when the session ends” instead of “Don’t give up.” Every restriction preview states when it applies and whether support depends on the device, browser, or app version. Active sessions show one clear way to stop or request an unlock according to the chosen strictness.

Buttons should provide visible pressed feedback and light haptics for primary actions where the platform supports them. Timers should remain accurate from a timestamp rather than relying only on a decrementing counter.

## Color choices

The brand palette is a deep graphite base with mint as the signal of intention and a warm amber for attention events. The palette intentionally avoids neon productivity colors and uses high-contrast text for accessibility.

| Token | Color | Use |
| --- | --- | --- |
| Graphite 950 | `#0C1110` | App background, active-session canvas |
| Graphite 900 | `#111918` | Navigation and deep surfaces |
| Graphite 800 | `#182220` | Cards and elevated surfaces |
| Sage 200 | `#C8D5CB` | Secondary text and icon labels |
| Sage 50 | `#F3F7F3` | Primary text on dark surfaces |
| Mint 400 | `#8FE0B5` | Primary CTA, active state, progress ring |
| Mint 500 | `#55C98A` | Stronger accent for key metrics |
| Amber 300 | `#F0C27B` | Warnings, distraction context, schedule conflicts |
| Red 300 | `#F08F8F` | Destructive actions only |
| Divider | `#2B3935` | Borders, separators, disabled affordances |

Light mode may use `#F3F7F3` as the background and `#FFFFFF` as cards, but the default visual direction is dark graphite because it reinforces calm, low-stimulation focus sessions.
