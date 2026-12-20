export type Game = { id:string; date:string; season:string; opponent_name:string; gf:number; ga:number; manager_id:string|null; manager_name:string|null; ht_gf:number|null; ht_ga:number|null };
type Named = { match_id:string; player_id:string; name:string };
type Rank = {id:string; name:string; n:number};
function count(map:Map<string,Rank>,id:string,name:string) {
  map.set(id, {id, name, n:(map.get(id)?.n ?? 0)+1});
}
function leaders(map:Map<string,Rank>) {
  const ranked = [...map.values()].sort((a,b) => b.n-a.n || a.name.localeCompare(b.name));
  return ranked.filter(value => value.n === ranked[0]?.n);
}

export function supporterYears(games:Game[], goals:Named[], appearances:Named[], honours:{season:string;count:number}[]) {
  const ordered = [...games].sort((a,b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  const byMatch = new Map<string,Named[]>();
  for (const goal of goals) {
    const list = byMatch.get(goal.match_id) ?? [];
    list.push(goal);
    byMatch.set(goal.match_id,list);
  }
  const byId = new Map(ordered.map(g=>[g.id,g]));
  const squad = new Map<string,Set<string>>();
  const latest = new Map<string,{player:Named;date:string}>();
  for (const player of appearances) {
    const m=byId.get(player.match_id);
    if (!m) continue;
    const ids=squad.get(m.season) ?? new Set<string>();
    ids.add(player.player_id);
    squad.set(m.season,ids);
    if ((latest.get(player.player_id)?.date ?? "")<m.date) latest.set(player.player_id,{player,date:m.date});
  }
  const managers=new Map<string,Rank>(), players=new Map<string,Rank>(), pairs=new Map<string,Rank>();
  const years = [];
  let peak=0;
  const peaks:string[]=[];
  let wins=0,draws=0,scored=0,conceded=0,identified=0,trophies=0,knownBreaks=0;
  let win:Game|null=null,loss:Game|null=null,comeback:Game|null=null;
  const medals=new Map(honours.map(h=>[h.season,h.count]));
  for (let i=ordered.length-1;i>=0;i--) {
    const g=ordered[i];
    if (g.manager_id && g.manager_name) count(managers,g.manager_id,g.manager_name);
    const scorers=byMatch.get(g.id) ?? [];
    for (const s of scorers) count(players,s.player_id,s.name);
    identified+=scorers.length;
    const unique=[...new Map(scorers.map(p=>[p.player_id,p])).values()].sort((a,b)=>a.player_id.localeCompare(b.player_id));
    for (const [j,a] of unique.entries()) for (const b of unique.slice(j+1)) {
      count(pairs,a.player_id+"|"+b.player_id,a.name+" and "+b.name);
    }
    scored+=g.gf;
    conceded+=g.ga;
    if (g.ht_gf!=null && g.ht_ga!=null) knownBreaks++;
    if (g.gf>g.ga) {
      wins++;
      if (!win || g.gf-g.ga>win.gf-win.ga) win=g;
      if (g.ht_gf!=null && g.ht_ga!=null && g.ht_ga>g.ht_gf &&
        (!comeback || g.ht_ga-g.ht_gf>comeback.ht_ga!-comeback.ht_gf!)) comeback=g;
    } else if (g.gf===g.ga) draws++;
    else if (!loss || g.ga-g.gf>loss.ga-loss.gf) loss=g;
    if (ordered[i-1]?.season===g.season) continue;
    const haul=medals.get(g.season) ?? 0;
    trophies+=haul;
    if (haul>peak) {
      peak=haul;
      peaks.length=0;
    }
    if (haul && haul===peak) peaks.push(g.season);
    const played=ordered.length-i;
    const last=[...(squad.get(g.season) ?? [])].map(id=>latest.get(id)!).sort((a,b)=>b.date.localeCompare(a.date));
    years.push({
      season:g.season, first:g, peak, peaks:[...peaks], played,wins,draws,losses:played-wins-draws, scored,conceded,identified,trophies,knownBreaks,
      managers:leaders(managers), scorers:leaders(players), pairs:leaders(pairs), win,loss,comeback,
      remaining:last.filter(p=>p.date===last[0].date).map(p=>({id:p.player.player_id,name:p.player.name,date:p.date})),
    });
  }
  return years;
}
export type SupporterYear = ReturnType<typeof supporterYears>[number];

export function validChoices(seasons:string[],raw:string) {
  const params = new URLSearchParams(raw.replace(/^#/, ""));
  const first = params.get("since") ?? "";
  const other = params.get("compare") ?? "";
  return {first:seasons.includes(first)?first:"",other:seasons.includes(first)&&seasons.includes(other)&&first!==other?other:""};
}
