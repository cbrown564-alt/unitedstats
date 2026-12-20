/** Reviewed editorial selections. Only shown while the match qualifies for
 * the rule and the underlying score agrees. Ranking of the evidence is untouched.
 */
const features: Record<string,{id:string; score:[number,number]; copy:string}> = {
  equaliser: {
    id:"1999-05-26-bayern-munich-n", score:[2,1],
    copy:"At 90 minutes Bayern were European champions in waiting. At 90+1, Teddy Sheringham had bought United extra time. Two minutes later Ole Gunnar Solskjær made sure they never had to play it.",
  },
  pairs: {
    id:"1995-03-04-ipswich-town-h", score:[9,0],
    copy:"Andy Cole had his hat-trick by the 53rd minute. His fourth came in the 65th. Mark Hughes had squeezed two of his own into the gap.",
  },
  bench: {
    id:"1999-02-06-nottingham-forest-a", score:[8,1],
    copy:"Dwight Yorke and Andy Cole scored twice each at the City Ground. Until the 80th minute, the man who would match their combined tally still hadn’t scored.",
  },
};

export function notebookFeature<T extends {id:string; gf:number; ga:number}>(slug:string,games:T[]) {
  const pick = features[slug];
  const selected = pick && games.find(g => g.id === pick.id && g.gf === pick.score[0] && g.ga === pick.score[1]);
  return selected ? {game:selected, copy:pick.copy} : {game:games[0],copy:null};
}
