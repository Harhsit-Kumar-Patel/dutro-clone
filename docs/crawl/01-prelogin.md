# Dutro crawl notes: pre-login pages (crawled 2026-12-09)

Host crawled: dpo-oci-dev (dev environment). Product shown as "dutro". Legal entity in the privacy notice: KPS Intelligence Private Limited.

## Shared auth layout (/login, /register, /forgot-password)
- Two-column split. Viewport 1084x689 in the capture.
- Left panel ~393px wide, background #FAF9F7 (page body bg rgb(250,249,247)). Logo wordmark "dutro" (lowercase, heavy sans) top-left at x=49, y=41.
- Right panel: light off-white with a halftone dot grid (large dark dots in the top and bottom bands fading toward the middle, small faint dots near the centre). Centered over it:
  - H1 serif, Fraunces (fallback Georgia, Times New Roman), 40px / 52px line height, weight 400, color rgb(30,30,28): "Compliance you can prove. Accountability you can trust."
  - Subline, sans, ~18px: "Every law. Every consultant. Every outcome, on record."
- Google reCAPTCHA badge bottom-right on /register and /forgot-password.
- Footer links under the form (underlined, grey, 12px), two rows: Cookie Policy, Privacy Notice / Terms of Service, Disclaimer. Hrefs: /cookie-policy, /privacy-notice, /terms-of-service, /disclaimer.

## Tokens (computed)
- Body font: system stack (-apple-system, system-ui, Segoe UI, Roboto, Helvetica Neue, Arial). Loaded font faces: Poppins Medium/Regular, DM Sans, Inter.
- Body text rgb(28,28,30); headings rgb(35,35,35).
- Form H1: 24px, weight 700, letter-spacing -0.96px, line-height 26.4px.
- Inputs: height 36px, bg #fff, 1.5px border rgb(217,217,217), radius 4px, text 12px rgb(35,35,35), width 295px.
- Primary button "Sign in" / "Create account": bg rgb(54,122,255) (#367AFF), white text, 12px / 600, radius 4px, full width 295px, visually ~30px tall.
- Secondary button "Continue with company SSO": white bg, 1.5px border rgb(217,217,217), text rgb(35,35,35), 12px / 600, radius 4px, shield-check icon on the left, 36px tall.
- Password eye toggle: 20px icon, grey rgb(108,108,108), inside the field on the right.
- Link colour: blue, same as primary (Forgot password?, Register, Sign in).
- Helper text under subtitle and hints: ~11px grey.

## /login ("Sign in")
1. Heading: Sign in
2. Sub: Please login to continue to your account.
3. Input: Work email (type=email)
4. Button: Continue with company SSO (shield icon)
5. Divider text: "or use your password" (lines either side)
6. Input: Password (type=password) with eye toggle
7. Link right-aligned: Forgot password? -> /forgot-password
8. Button: Sign in
9. Text: Don't have an account? Register -> /register

## /register ("Create your account")
1. Heading: Create your account
2. Sub (as shipped, copy-paste of login text): Please login to continue to your account.
3. Inputs, in order: Full Name (text), Email address (email), Phone Number (tel), Password (password, eye toggle, hint "Use at least 8 characters."), Confirm password (password, eye toggle)
4. Button: Create account
5. Text: Have an account? Sign in -> /login
- No role selector on signup. Role is assigned after account creation.

## /forgot-password ("Forgot password?")
- Sub: Enter your email and we'll send you a reset link.
- Input: Email address; Button: Send reset link; Text: Remember your password? Sign in.

## Legal pages (/privacy-notice, /cookie-policy, /terms-of-service, /disclaimer)
- Single centered white card (max ~870px) on #FAF9F7 background, thin border, radius.
- Top: "<- Back to sign in" blue link. Title in caps ("PRIVACY NOTICE"), Effective Date / Last Updated lines in grey, divider, then numbered sections (1. Introduction, 1.1 ...).
- Privacy notice is ~25k characters long. Clone should use placeholder legal text, not the original wording.

## Not captured yet
- Company SSO flow, post-login shell, role differences. Waiting for the user to sign in.
