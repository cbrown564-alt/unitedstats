import { notebook } from "../lib/notebook";
import { matchHref } from "../lib/publishedHref";

// Read-only editorial queue. A human chooses which findings become EmDash stories.
console.log(JSON.stringify(notebook().map(({games,...rule}) => ({
  ...rule, count: games.length, candidates: games.map(game => ({
    ...game, evidence: matchHref(game.id), earlier: game.previous ? matchHref(game.previous) : undefined,
  })),
})), null, 2));
