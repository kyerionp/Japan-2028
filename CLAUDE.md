# Japan 2028 — start here

Family trip, April 5–15, 2028. Four travelers (two parents, kids 11 and 13). Tokyo, Osaka, Nara day trip. Sakura season.

This file is a map. It points to facts and never copies them. Read only what the task needs.

## Who I'm working for
Kye, a dad who is learning to get the most out of Claude. Often uses voice-to-text, so read for meaning, not literal wording.

## How to work with me
- Direct answer first, then reasoning. One strong recommendation, not three options.
- Short, plain, conversational. No buzzwords or AI-sounding phrases. Every paragraph earns its place.
- Plan before anything with 3+ steps, and wait for my OK.
- Treat any named restaurant as a lead to verify (open now? hours?), not a plan.
- When something works, offer to turn it into a skill.

## Rules for this repo
1. **Each fact lives in ONE file.** Other files point to it. When something changes, update that file and nothing else.
2. **`decisions.md` wins.** Read it first. It lists what's decided, what's superseded, open items, and discrepancies to verify. Log every new decision there, with the date.
3. When a decision changes the plan, update `decisions.md` first, then the file that holds the detail (usually `itinerary.md`), then check the live guidebook.

## Files
| File | What's in it | Read when |
|---|---|---|
| `decisions.md` | Decided, superseded, open, discrepancies | Always first |
| `itinerary.md` | Day-by-day plan, Apr 5–15, plus the kids' stamp quest | Planning or changing a day |
| `logistics.md` | Flights, trains, IC cards, eSIM, booking watch-list, money | Booking or travel mechanics |
| `neighborhoods-tokyo.md` | Landmarks, flows, tips per Tokyo area | Swapping plans, filling a gap, building the guide |
| `neighborhoods-osaka-kyoto.md` | Same, for Osaka and Nara | Same |
| `outputs/guidebook-link.md` | Link to the live guidebook artifact | Before reading, editing, or rebuilding the guide |
| `guide/` | Guide 2.0 source (data, code, styles) and its build script | Changing the guide 2.0 |

## The guidebook
The live published artifact is the only current version. `outputs/guidebook-link.md` has the link. There is no built HTML copy in this repo on purpose.

Guide 2.0 is built from source in `guide/` (`guide/README.md` says how). Edit the source, rebuild, then republish. Trip facts still live in the files above; `guide/src/data.json` holds only what the guide shows (day cards, swaps, Near me spots, Recharge stops).
