# Dorm Gourmet: Usability Study

> **Status:** plan ready; sessions not run yet. Don't edit the tasks between sessions, so the results stay comparable.

## 1. Goals

1. Can a first-time visitor find a recipe that fits their equipment, time, and budget without help?
2. Can they use reviews to decide whether a recipe works with their setup?
3. Can they create an account and post, edit, and delete their own review and recipe?
4. Are the button colors and labels clear (approve vs. cancel vs. delete)?

## 2. Method

- **Participants:** 6 in total, 3 recruited by each team member. Target: college students who live or have lived in a dorm. Nobody who has seen the app before.
- **Format:** moderated, think-aloud, 15–20 minutes, in person or over a video call with screen sharing.
- **Setup:** the deployed site (https://dorm-gourmet.onrender.com) in the participant's own browser. Open it once before the session so the free-tier server is awake.
- **Roles:** one moderator (reads the script, doesn't help) and, if possible, one note-taker.
- **Recorded per task:** success (✅ unaided, ⚠️ with a hint, ❌ failed or gave up), time on task, errors or wrong turns, quotes, and a post-task ease rating (1 = very hard … 7 = very easy).

## 3. Moderator Script

> Thanks for helping. We're testing the website, not you, so there are no wrong answers. Please think out loud: say what you're looking at, what you expect, and what confuses you. I can't answer questions during the tasks, but I'll answer anything at the end. You can stop at any time. Is it OK if I take notes [and record the screen]?

Read each task aloud and hand over a copy. Start the timer when the participant starts. Stop it when they say they're done or after 3 minutes. Only give a hint if they've been stuck for 60 seconds, and mark that task ⚠️.

## 4. Tasks

| #   | Task (read aloud)                                                                                               | Success means                                                                 |
| --- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| T1  | "You only have a microwave, $3, and 10 minutes. Find a recipe you could make tonight."                          | Opens a microwave recipe with prep ≤ 10 min and cost ≤ $3, using the filters. |
| T2  | "Before you buy ingredients, find out whether other students who cooked it with a microwave liked it."          | Gets to that recipe's reviews and filters or reads by equipment used.         |
| T3  | "Create an account."                                                                                            | Registered and logged in (username shown in the nav bar).                     |
| T4  | "You made the recipe. Leave a 4-star review that says you used a microwave."                                    | Review saved with 4 stars and Microwave checked.                              |
| T5  | "You changed your mind. Change your review to 3 stars, then delete it."                                         | Rating changed to 3, then the review is deleted after confirming.             |
| T6  | "Share a recipe of your own. Make one up: a title, an ingredient or two, and a step."                           | Recipe posted, and its detail page is shown.                                  |
| T7  | _(keyboard only, optional)_ "Put the mouse away. Using only the keyboard, find any no-cook recipe and open it." | Opens a no-cook recipe using only the keyboard.                               |

Demo account (a fallback if registration fails during T3): `seed_ramen_ronin` / `seed-password-123`.

## 5. Findings and Changes

List each problem seen in more than one session, or one that blocked a task. Severity: 1 = cosmetic, 2 = minor, 3 = major, 4 = blocker.

| #   | Problem observed | Participants | Severity | Change made (commit) |
| --- | ---------------- | ------------ | -------- | -------------------- |
|     |                  |              |          |                      |

## 6. Changes Made Before the Study (design and accessibility pass)

These were made beforehand from a heuristic review, so they aren't study findings:

- Gave every action a consistent color (basil = approve, neutral = cancel, tomato = delete) and a consistent order (primary first, then Cancel).
- Added a one-line instruction under each page title and a password-length hint on sign-up.
- Moved focus to the new page after navigation, gave each page its own tab title, and made Escape close the mobile menu.
- Replaced the default system font with Fraunces + DM Sans and switched every component to shared spacing and type tokens.
