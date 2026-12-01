# Google Calendar data disclosure

This is the website appendix to the Calendar acceptance record in the FlowIQ app,
`docs/Settings/2026-10-11_google_calendar_resume.md`. Calendar MAIN owns the
current Google activation and verification request. Quinten requested completion
and public readiness on 1 December 2026; website publication remains his action.

Verified property: `/Users/quintenmac/dev/FreightIQ/flowiq_website`, local main
at `12d574a78608d4c87cba8a61f5216aa6273fbf42`, existing
`Quintencd/flowiq-website` repository. The website checkout and index were clean
before this change. The inherited app working agreements, website README,
August Google-data disclosure, October conversion disclosure and targeted
privacy history were read. No other website or repository was substituted.

The published privacy page describes Google email and Ads but does not mention
Calendar. Google's current [sensitive-scope verification guidance](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification)
requires the privacy policy to describe access, use, storage and sharing of
Google data. Its video requirement also covers the real consent flow and use
of the sensitive scopes. A prepared draft or successful private test is not
Google approval.

The existing Google-data section now explains optional per-user Calendar
connections, independently of company email; verified identity; the read-only
calendar list used to choose a writable destination; FlowIQ-managed reminder
creation, reads, updates and removal; and permission-checked optional time
changes back to the source reminder. It describes private user/organisation
records, encrypted server-side OAuth tokens, queued event cleanup and
credential removal after disconnect, and user-directed Google revocation.
The existing sharing, advertising, AI and Limited Use statements are preserved.
The policy date is updated to 1 December 2026.

These are disclosures of the existing Calendar behavior, not new permissions or
retention promises. The actual deployed Calendar endpoint v8/worker v3 and
canonical disconnect finalizer were reviewed. The signed-in Demo user completed
Google consent; independently bounded Google reads verified one private task
event created, updated and removed through its FlowIQ source. The account stays
connected, the selected calendar is active, and the original automatic reminder
preferences are restored. Production task/business records are not removed by
Calendar disconnection. Google grant revocation by FlowIQ is not promised for
Calendar because the worker's disconnect finalizer removes its credentials
after event cleanup rather than calling a Google revocation endpoint.

Validation: the three existing Google conversion-disclosure tests and scoped
whitespace checks pass. Existing HTML anchors are preserved and the new Calendar
anchor is unique. Desktop visual review passes. The browser reported a 585px
narrow viewport with no horizontal overflow, but its narrow screenshots were
blank even after reload; narrow visual acceptance is therefore unverified.
The temporary viewport was reset and only task-owned preview tabs closed.
Scoped local-main integration contains only this appendix, the privacy copy
and its README index entry; public readback remains pending. The existing section styling is reused; no runtime,
tracking, consent or data behavior changes. No extra test mirrors this copy.

Public acceptance requires Quinten's website publication and readback of the
Calendar text at `https://www.flowiq.info/privacy.html#google-calendar-data`.
Google verification submission remains dependent on that publication and the
actual consent/feature demonstration video; Google controls the review outcome.
No Netlify deployment, GitHub push or provider submission occurred here.

Recovery is a scoped revert of this disclosure/date and index entry. It changes
no credentials, Calendar connections, events or business data. If withdrawn,
hold the Calendar public-verification submission until the disclosure is
accurate and publicly available again.
