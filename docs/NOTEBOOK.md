# The United notebook

The notebook at /notebook publishes ten reproducible match selections. Each rule in lib/notebook.ts has an ID, a question, its method and a SQLite query. The page is prerendered from the same database as the match sheets. It needs no new publishing credentials or database migration.

## Review new findings

Run the following after refreshing canonical data.

```sh
npm run build:db
npx tsx scripts/notebook-review.ts > /tmp/red-thread-notebook.json
npx tsx --test tests/notebook.test.ts
```

The JSON contains the complete ranked candidates with their dates, scores, evidence links and, for paired comparisons, earlier matches. Compare successive exports by rule slug and fixture ID. The first example in the public chapter can be an editorial selection. The evidence always retains query order.

Before developing a candidate into an EmDash story, open the two match sheets when applicable. Check competition, season, venue, goal credits, substitution status and clock against the listed sources. Check for other equal ranks. Preserve any limits on source coverage in the headline and lead. A last recorded match can reflect incomplete sheets. A scoring pair may have played at different moments. A different result cannot establish an alternative league table.

## Add a chapter

Use a query returning fixture ID as id, a human-readable detail, numeric weight (larger ranks first), and optional previous fixture ID. The shared sorter breaks ties by date, ID and detail. Only one result per fixture is displayed. Keep the rule specific enough that supporters can inspect the evidence. Add a known positive and a near miss to the tests. Reviewed leads in lib/notebookFeatures.ts must refer to a qualifying match and score. Detailed prose needs a matching goal-event regression test.

Publish long-form writing through the existing editorial process. The review command only reads the archive and prints JSON. It cannot create or publish drafts.
