# Quote library licence

`library.json` and the `assets/quotes.db` built from it contain quotes from two sources.

## Wikiquote (most quotes)

Text from [Wikiquote](https://en.wikiquote.org), written by its contributors, licensed under the
[Creative Commons Attribution-ShareAlike 3.0](https://creativecommons.org/licenses/by-sa/3.0/) licence.
Each quote is attributed to the author whose Wikiquote page it was taken from (`quotes[n][2]`, with
`sources` index `1`).

Because of the share-alike term, **this data file is distributed under CC BY-SA 3.0**. If you reuse or
adapt it, credit Wikiquote and keep that licence. Quotify's own code, design and brand are not
covered by it.

Sections that Wikiquote marks as disputed, misattributed, attributed-only or unsourced, and
"quotes about" a person, are excluded when the data is built (`scripts/library/wikiquoteParse.mjs`).
Wikiquote itself notes that quotations still under copyright are not covered by its open licence;
the dump is used as published.

## Original Quotify set

2,083 quotes carried over from the collection Quotify first shipped with, which was exported from the
[Quotable](https://github.com/lukePeavey/quotable) API. The Quotable project's code is MIT. The
project does not state a licence for the quote text, so these are kept as previously shipped and
**their licence is unverified**. Remove them (`source` index `0`) if that matters for your use.

## How it is built

```
npm run library:build -- <candidates.jsonl>   # merge sources into data/library/library.json
npm run library:db                            # build assets/quotes.db and src/data/libraryBuild.json
```

See `scripts/library/` for the extraction, filtering and tagging rules. Topic tags on Wikiquote
quotes are assigned by keyword and are not part of Wikiquote.
