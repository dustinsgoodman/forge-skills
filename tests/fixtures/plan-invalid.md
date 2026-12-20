## Plan v2 for ABC-1234: Fix reply count drift

Status: Proceeding (risk low)

### Problem
The reply count stays one higher after a reply is deleted.

### Approach
Read the count from the thread store.

### Scope
- Repos: acme/web
- Base branch: main
- Ticket ID: ABC-9999
- Change kind: bugfix
- UI change: maybe
- Risk: high

### Verification
- [ ] Check it. How: open the app. Pass when: it works.

### Builder
Sonnet.
