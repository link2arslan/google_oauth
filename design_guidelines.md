# Design Guidelines - Google OAuth Function (Minimal UI)

## User Requirements
The user has **explicitly requested NO visuals** - only a functional JavaScript implementation that:
- Calls Google OAuth authentication
- Returns a simple user object for Firebase integration
- No session management
- No elaborate UI needed

## Design Approach
**Minimal Functional Approach** - This is a utility function, not a visual interface. Keep the design extremely minimal.

## Core Design Elements

### A. Color Palette
**Dark Mode Only** (minimal implementation)
- Background: `222 15% 12%` (neutral dark)
- Text: `0 0% 95%` (light gray)
- Button Primary: `221 83% 53%` (Google blue reference)
- Error Text: `0 72% 51%` (red for error states)

### B. Typography
- Font: System default (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto`)
- Single size: 16px base for any text needed
- Weight: 400 (normal) and 600 (button text)

### C. Layout System
- Minimal spacing: Use only `p-4, m-4, gap-4` for any UI elements
- Center-aligned content if any UI is shown
- No complex grid systems needed

### D. Component Library
**Minimal Components Only:**
1. **Test Button** (if needed for testing the function)
   - Simple button following Google's branding guidelines
   - White background with Google logo
   - Border: 1px solid light gray
   - Padding: `px-6 py-3`
   - Rounded: `rounded-lg`

2. **Status Display** (optional for debugging)
   - Simple text display for authentication status
   - Error messages if authentication fails
   - User object display in JSON format for verification

### E. Functional Focus
Since this is a **function-first implementation**:
- The main deliverable is the JavaScript function, not visual design
- Any UI is purely for testing/debugging purposes
- Keep it bare minimum - a single button to trigger auth if needed
- Focus on clean, working code over visual polish

## Critical Note
**Respect the user's explicit request**: They stated "no visuals needed" - deliver a clean functional implementation with minimal UI for testing purposes only. Do not over-design.