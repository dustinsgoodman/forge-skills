### Prototype

**You own the design decision, not the code. The prototype is a throwaway instrument. The real build follows Feature.**

The one playbook where the Laziness Protocol's "smallest change" and the verification bar invert. Speed over polish, no planning, no risk gate, because nothing ships. The rigor is in picking the right design cheaply. Propose variations the user didn't ask for, throw an approach away and try another.

1. If there is a task, read it per `../references/task.md` and confirm intake moved it to the Investigating stage. If it did not, run Move the status there.
2. Scope the decision the prototype exists to make: which layout, which interaction, which density, or for an empirical fork which behavior, timing, or approach. No decision means no prototype. Route to Feature.
3. Gather references when the design space is open: prior art in the repo's design system and the product's other screens, then let the user pick directions before building. Skip when the direction is set.
4. Build throwaway in a scratch dir outside the repo (`/tmp/forge-proto-<slug>`), or on a scratch branch that never gets a PR. For a visual decision, vanilla HTML, CSS, and JS or the lightest stack that renders the idea. For a behavioral or timing decision, the smallest script that exercises the question. No production framework, no tests, no abstractions.
5. When comparing alternatives, build them behind one switcher (buttons or a keypress), each variant labeled. This is Exhaust the Design Space made cheap.
6. Observe the thing you are deciding. For a visual decision, screenshot each variant in a real browser and drive the interaction. For a behavioral or timing decision, log the timing, print the output, or watch the render. The observation is the test here.
7. Present alternatives, tradeoffs, and a recommendation. If there is a task, post the recommendation as a decision comment with the screenshots. Hand the chosen direction to Feature (or `forge-architect` for the shape).

**Reply:** the variants explored, the evidence (screenshots for a visual decision, the observed output or timing for a behavioral one), tradeoffs, your recommendation, and the scratch path. Say plainly that the prototype is throwaway.
