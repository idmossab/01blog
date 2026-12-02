# 01Blog design reference

What the mockups look like, written down so the redesign can follow them without the images.
Tokens live in `src/styles.css` (`--ob-*` variables). Bootstrap 5.3 is kept and themed via its CSS variables.

## Global look
- **Mood:** clean, light, calm. Warm off-white page (`#f6f6f4`), white cards, one green accent.
- **Font:** Inter. Headings are heavy (700–800) with slightly tight letter-spacing; body 15–16px regular; meta text 13–14px gray.
- **Colors:**
  - Primary green `#16a34a`-ish (buttons, active tabs, links, "01" in logo). Hover a shade darker `#15803d`.
  - Green tint `#dcfce7` / `#e8f5ec`: avatar circles, unread rows, active sidebar item, badges.
  - Text `#111827`, secondary text `#6b7280`, borders `#e5e7eb`.
  - Danger red only for the notification count dot (`#ef4444`).
- **Radius:** cards 14–16px, buttons/inputs 8–10px, avatars and pills fully round.
- **Shadows:** very soft (`0 1px 2px` + faint `0 4px 12px`), cards also have a 1px light border.
- **Spacing:** generous. Cards padded ~24px, ~16px gap between cards, page header ~40px from navbar.
- **Avatars:** circle, green tint background, dark-green bold initials (e.g. "AL"). Sizes ~40px (lists), ~44px (posts), ~140px (profile header).
- **Icons:** thin outline icons (heart, comment bubble, bell, search, more "…"). Like/comment counts sit next to icons.
- **Tabs:** text tabs with gray label; active tab is green with a 3px green underline; a 1px gray line under the whole tab row.
- **Buttons:**
  - Primary: solid green, white text, semibold, radius 8px.
  - Outline: white bg, green border + green text (Follow, Following, Mark all as read, likes pill).
  - Neutral: white bg, gray border, dark text (Cancel, Delete post, Ban user, pagination).
  - Text link button: green text, no border (Dismiss, See more, Back to feed).

## Navbar (all user pages)
- Full-width white bar, ~76px tall, 1px bottom border, no shadow.
- Left: logo "**01**Blog" — "01" green, "Blog" near-black, bold ~28px.
- Center-left: search input, gray-filled (`#eef0f2`) rounded 10px, magnifier icon, placeholder "Search posts or people".
- Right: green "+ New post" button, bell icon with small red count badge, user avatar circle (initials).

## 1. Home feed
- Page title "Home feed" (h1, ~34px, 800) + gray subtitle.
- Tabs: "For you" (active) / "Following".
- Two columns: feed (~2/3) and right sidebar (~1/3), sidebar starts aligned with first card.
- **Post card:** avatar + name (bold) + "Department · 2h ago" meta; title (h3 ~22px bold); 2-line excerpt; optional code block (light gray box, mac-style dots header + filename tab, line numbers, monospace); footer separated by a thin border: heart + count, comment + count, "…" menu on the right.
- **Sidebar "Who to follow":** card with list rows (avatar, name, department, outline "Follow" button), thin dividers, green "See more" link.
- **Sidebar "Your stats":** card with 3 columns (Posts / Followers / Following), big bold numbers, gray labels, vertical dividers.
- Footer text below sidebar: "01Blog · Learn and share", gray small.

## 2. Post detail
- Centered column ~860px. Green "← Back to feed" link on top.
- Card: big title (~32px 800), author row (avatar, name, "Dept · Dec 1, 2026"), full-width media image with rounded 10px corners, body paragraphs, divider, actions row: outline-green pill "♡ 24 likes", "💬 3 comments" plain, "…" right.
- Comments card: "Comments 3" heading (count in gray), current-user avatar + textarea "Share your thoughts...", green "Post comment" button aligned right; list of comments (avatar, bold name · time, text, small heart + count) separated by thin dividers.

## 3. Profile
- Wide header card: big avatar circle (~140px) left; name (~40px 800), @handle gray, bio, stats inline "**12** Posts | **128** Followers | **64** Following" with thin vertical separators. Right: outline-green "✓ Following ⌄" button with "Unfollow" small gray text below.
- Tabs "Posts" / "Media" with count "12 posts" on the right of the tab row.
- 3-column grid of post cards: avatar + name + date, "…" top right, optional image (rounded, ~170px tall, cover), title bold, one-line excerpt, heart/comment counts.

## 4. Create post
- Centered ~930px. Title "Create a post" + gray subtitle.
- One card form: labels bold ("Title", "Content", "Media").
- Inputs: white, 1px gray border, radius 8px, ~44px tall.
- Content: editor box with a light-gray toolbar (B, I, H | list, link, quote) and tall text area. (Toolbar formatting is only visual in the mockup.)
- Media: dashed-border drop zone, upload icon, "Drop images or videos here or **browse files**" (green underlined link), "JPG, PNG, MP4" gray. Selected file row: thumbnail, filename bold, "Image · Ready to upload", × remove.
- Footer: divider, right-aligned "Cancel" (neutral) + "Publish" (primary).

## 5. Notifications
- Centered ~950px. Title + subtitle on left, outline-green "✓✓ Mark all as read" button on right.
- Tabs: "All" (active) / "Unread" with small gray count pill.
- One card with grouped sections "Today" / "Earlier" (bold small headings).
- Row: avatar, type icon (follow / heart / comment, outline), text "**Name** action." + optional quoted text / post title + gray time. Unread rows: green-tint background, rounded 10px, green dot at right. Read rows: white, thin divider, gray check at right.

## 6. Admin dashboard
- Different layout: left sidebar (~255px, white, right border) + top bar "Administration" (bell + avatar).
- Sidebar: logo with "ADMIN" small spaced caps; nav items with outline icons (Dashboard, Reports with green count badge, Users, Posts); active item green-tint bg, green text, radius 10px. Bottom: "← Back to feed", then user card (avatar, "Mossab", "Administrator").
- Main: "Dashboard" title + subtitle; 3 stat cards (icon, gray label, big bold number).
- Reports card: title + subtitle, select "Open reports" on right; table with light-gray header row (rounded), columns Reason / Reported item (bold title + "Post by X" gray) / Date / Actions (green text "Dismiss", neutral "🗑 Delete post", neutral "Ban user"). Footer: "Showing 5 of 8 reports" + pagination (square-ish buttons, active is solid green).

## 7. Login / Register
- No navbar; logo top-left.
- Two columns: left hero — green small spaced caps "LEARN. BUILD. SHARE.", huge headline "Your ideas belong here." (~64px 800), gray paragraph, 3 checklist rows with green outline check circles.
- Right: white card (~650px, radius 16px, soft shadow). Tabs "Login" / "Register" full-width 50/50, green underline on active. "Welcome back" heading + gray sub. Inputs with leading icon (mail, lock), password eye toggle. "Remember me" checkbox + green "Forgot password?" link. Full-width green Login button (~56px tall). "New to 01Blog? **Create an account**". Divider + small terms text with green underlined links.
