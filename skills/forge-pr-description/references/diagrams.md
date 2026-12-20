# Visuals in PR bodies

## Pick the smallest view

A visual replaces the prose or bullets it covers. It never sits beside a paragraph that says the same thing. Pick the smallest view that makes the point, and none when a sentence does: config changes, renames, and mechanical sweeps get none. Visuals live in What changed or How it works, never in the opening.

| The change | The view |
| --- | --- |
| Control flow: a new check, a moved call, a reordered step | A call tree in a `diff` fence, with only the touched branch |
| Files moved, split, or deleted | A shallow file tree in a `diff` fence |
| An algorithm or a decision rule | Pseudocode, under about 10 lines |
| Values: limits, ids, defaults, flags | A before and after table |
| A race, an interleaving, a request flow | A mermaid `sequenceDiagram` |
| State or structure | A mermaid `flowchart` |

Invented call-tree example:

```diff
 handleReply()
   markThreadUnread()
+  incrementChannelUnread()
```

One visual per body is the norm. A second needs a second mechanism.

## Mermaid

GitHub's mermaid parser treats several ordinary characters as grammar, even inside message and edge text. A parse failure replaces the whole diagram with an error box on the PR page, and "looks like valid mermaid" has failed more than once.

### The safe alphabet

Every message, note, edge label, and node label uses only:

- letters and digits
- spaces
- commas
- hyphens
- parentheses

Nothing else. Measured breakers in `sequenceDiagram` message text:

| Character | Breaks because | Instead of | Write |
|---|---|---|---|
| `+` | parsed as activation | lease + ack | lease and ack |
| `;` | statement separator, the rest parses as a new statement | retry; then park | retry, then park |
| a second `:` | the first colon starts the message text | job:id | the job id |

Also outside the alphabet: quotes, backticks, `#`, `<word>` (read as HTML), arrows written inside text, underscores, and dots. Code identifiers rarely survive the alphabet, so reword them as plain words: "duplicate key on the shard-mapping table", not the constraint's snake_case name.

### Before you apply

Re-read every mermaid fence character by character against the alphabet. It takes ten seconds.

### Shapes

- `sequenceDiagram` for races, ordering bugs, and request flows.
- `flowchart` for state and structure. Two labeled subgraphs show a before and after well.
- Under about 15 nodes. Label edges with what happens ("commit lands in a foreign transaction"), not generic verbs ("calls", "uses").

### Example

Before, which fails to parse on GitHub:

```text
Worker->>Queue: lease + ack (job:id)
Queue->>Worker: retry; then park in the dead-letter queue
```

After:

```mermaid
sequenceDiagram
    participant W as Worker
    participant Q as Queue
    W->>Q: lease the job, then ack it by job id
    Q-->>W: lease expired, retry
    Q->>Q: after 5 failed leases, park it in the dead-letter queue
```
