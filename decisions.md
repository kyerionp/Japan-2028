# Japan 2028 — Decisions (single source of truth)

Rule: every decision lives here and nowhere else. Other files point to this one. When something changes, edit this file first.

Last reconciled: 2026-11-21, against the Nov 16 guidebook and chat history (the first pass on Nov 21 missed the Nara, Katsuo-ji, and stamp decisions; now fixed).
Guidebook status corrected and live guidebook checked against this file: 2026-12-02 (see Guidebook section). Nothing else was re-reconciled that day.
Moved into this GitHub repo: 2026-12-11. Kabuki reversed the same day. Guide 2.0 decisions logged the same day (see Guidebook).

## Family
- 4 travelers: two parents, two kids (11 and 13 in April 2028)
- Spring break Apr 10–17, 2028; family leaves early (Apr 5)

## Dates and shape — DECIDED
- Apr 5–15, 2028. Depart IAD Apr 5 evening, land NRT Apr 6 (13-hr difference).
- Tokyo (Apr 6–11) → Osaka (Apr 11–14) → Tokyo last night (Apr 14) → fly home Apr 15.
- Return routes back through Tokyo because the family wants a nonstop home (no nonstop KIX–IAD).
- **Apr 10: Yanaka morning → Ikebukuro afternoon.** Ikebukuro is a definite want (confirmed Dec 2). Animate, Sunshine City, Pokémon Center.
- **Day trip Apr 13: Nara (Todai-ji, deer).** Kyoto/Arashiyama was dropped in favor of Nara.
- **Apr 12 morning anchor: Katsuo-ji** (daruma temple, stamp rally). Then a mellow afternoon (Kuromon, Dotonbori). Nakazakicho is optional.
- **Apr 14 morning: Osaka Castle** if energy allows. First thing to cut. Shinsaibashi and Shinsekai are backups.
- Universal Studios Japan: not included.
- **Kabuki: back in (Dec 11), on Apr 8 late afternoon.** One act at Kabukiza (single-act seats, ~1 hr), Ginza Line from Omotesando, then Ginza Line home to Ueno. Reverses the Dec 2 drop. Ticket method still to verify (see Open items).

## Lodging
- **Tokyo base: Ueno (park side)** — decided Nov 2026. Apartment/house, not hotel.
- **Lead listing:** Shukuka Ueno Rikyu, 4-bedroom house, sleeps 6, ~1 min from the station (4.78 stars, 117 reviews as of Nov 2026). Backup: Japanese-style house near Ueno Station, sleeps 5 (4.53, 73 reviews). Apr 2028 price and availability not yet known (calendar not open). Check before booking: stairs, noise, which side of the station (park side or toward Yanaka/Nezu; avoid the Uguisudani side).
- **Osaka base: Dotonbori.** Nakazakicho is a day visit only.
- Last Tokyo night (Apr 14): same Ueno place if available (direct Skyliner to Narita). Not booked.
- Avoid Kabukicho/red-light districts near lodging.

## Superseded (do not use)
- ~~Nakameguro / Daikanyama / Ebisu as Tokyo base~~ (and the Tomo's House Ebisu apartment) → Ueno.
- ~~Kyoto / Arashiyama day trip~~ → Nara.
- ~~West Shinjuku, Shibuya/Shinsen, Kichijoji, Yanaka as base.~~
- ~~Dedicated Arigato Tokyo food tour day~~ → food spots fold into afternoon crawls.
- ~~Shibuya Sky~~ — not of interest.
- ~~Kabuki not included (Dec 2)~~ → back in (Dec 11).

## Pacing rules — DECIDED
- One anchor activity in the morning. Afternoon = open food crawl, not a second scheduled activity.
- Early dinner 5–6pm near the lodging, then wind down. Default, not a hard rule.
- Slow evenings matter to the family.
- Apr 7 breaks the rule on purpose (Asakusa + Ueno + Akihabara), with permission to drop a stop.

## Guided tours
- Osaka food tour, Apr 11 evening: DECIDED. Candidates: Absolute Osaka Food Tour, Hungry Osaka Tours. Avoid anything titled nightlife, backstreet, or bar crawl.
- Asakusa budget or tip-based walking tour, Apr 7: decided.
- Optional, family may pick one, both, or neither: Arigato Kawaii Food Tour (Harajuku, Apr 8), Arigato Shinsekai and Kuromon tours. Kids 3–12 half price with advance booking.

## Kid side quest — DECIDED
- Stamp collecting: goshuin (temple/shrine stamps, in a goshuincho book) and eki stampu (station stamps). Stops and etiquette are in `itinerary.md`. Never worth a detour that breaks the day.
- Stamps are the trip's throughline (Dec 11). The guide's Near me tab leads with the nearest stamp the kids haven't collected yet.

## Phones — DECIDED
- 2 local eSIMs (one per parent, kids tether). Keep US Verizon lines on with data roaming off. Compare providers 1–2 months out.

## Guidebook — DECIDED
- Goal: a polished visual guide.
- **The live published artifact is the current version.** "Japan 2028 — Family Guidebook", updated Nov 30, 2026: the daruma-themed phone app rebuilt Nov 29 (Today / Days / Stamps / Help tabs, per-stop swaps, kanji). Link: https://claude.ai/artifact/2qnUJmGwNzhdozbfHBAk7L
- The older Nov 16 scrolling HTML page is stale and was left out of this repo on purpose. Do not rebuild from it. The live artifact is too large to copy here (embedded fonts), so `outputs/guidebook-link.md` points to it instead.
- Older versions are superseded: Sep 25 artifact, Nov 16 scrolling page.
- Checked Dec 2: the live guide matches this file on dates, bases, Nara, Katsuo-ji, Ikebukuro on Apr 10, and lodging nights (Ueno Apr 6–10 and Apr 14, Osaka Apr 11–13). It does not say "10 nights."

### Guide 2.0 — DECIDED Dec 11 (in review)
- Upgrade approved Dec 11: works offline, a fifth tab **Near me**, a **Recharge stop** on each day, Kabuki on Apr 8. Today, Days, Stamps and Help all stay.
- Near me: hand-picked spots sorted by distance, each with "what's inside" in plain English, picked for the kids (food, anime, manga, ninjas, culture). Top banner names the nearest uncollected stamp. No push alerts; it shows when the app is opened. Spot list lives in `guide/src/data.json`.
- Two optional goshuin added for Near me: Kanda Myōjin (Akihabara, Apr 7) and Namba Yasaka Jinja (Namba, Apr 12).
- The guide's source now lives in this repo (`guide/`), so changes are reviewable. The built single file is not committed.
- Tested Dec 11: GPS can't work inside the Claude artifact (Claude blocks location and offline caching in artifacts). Near me there falls back to "pick an area". GPS and offline both work in the home-screen version (tested in a browser, not yet on an iPhone).
- 1.0 stays live and untouched until 2.0 is approved. 2.0 review copy: see `outputs/guidebook-link.md`.

## Open items
- [x] Guide 2.0 offline: home-screen app on GitHub Pages, chosen Dec 19, live Dec 22 (link in `outputs/guidebook-link.md`). Needs the repo to stay public.
- [ ] Guide 2.0: Kye tests it on his iPhone (GPS, offline), then decide whether it replaces 1.0
- [ ] Repo is public (found Dec 11). Kye to decide: keep public or switch to private
- [ ] Ikebukuro: split Pokémon Center and Mugiwara visits between Shibuya (Apr 9) and Ikebukuro (Apr 10); ask the kids which to save for Ikebukuro.
- [ ] Kabuki (Apr 8): check the April 2028 program, which act starts ~4–5pm, and how single-act tickets are sold that month (online the day before vs same day). Single-act seats still existed as of Sep 2026.
- [ ] Ueno lodging: re-check when the Apr 2028 calendar opens
- [ ] Meguro River sakura walk: worth a trip across town, or does Ueno Park cover it?
- [ ] Nara extras: Kasuga Taisha and Kofuku-ji, or just Todai-ji + deer + food? (Live guide has Kasuga as optional, Kofuku-ji as a look-from-outside.)
- [ ] Viral food spots (Joshua Weissman Tokyo videos)
- [ ] Themed and collab cafes in Ikebukuro (check close to the trip)
- [ ] Osaka Airbnb (Dotonbori) and budget
- [ ] Flights; confirm NRT vs HND each way (Narita preferred for the Skyliner)
- [ ] Timed tickets: teamLab, Ghibli Museum, sumo
- [ ] Dietary and accessibility needs
- [ ] Passport expirations, all four
- [ ] eSIM comparison; JR Pass vs individual tickets
- [ ] Katsuo-ji: verify hours, bus times, stamp rally
- [ ] Stamp gear: 2 goshuincho, 2 notebooks, coin pouch
- [ ] Live guide Help tab: fill in lodging addresses once booked; re-check embassy and hotline numbers before the trip

## Discrepancies to verify
- **Night count.** Old notes said 5 + 4 + 1 = 10 nights, but the Apr 5 night is on the plane. Beds: Tokyo Apr 6–10 (5), Osaka Apr 11–13 (**3**, not 4), Tokyo Apr 14 (1) = 9 lodging nights. Check before booking Osaka (in Apr 11, out Apr 14). The stale Nov 16 HTML said 10 nights and Osaka 4. The live guide has it right.
- Cost: ~$1,500–$2,000 for 4 nights came from Shibuya-area research. Re-check for Ueno.
- FX: ~158 JPY per USD (fall 2026). Ballpark only.
