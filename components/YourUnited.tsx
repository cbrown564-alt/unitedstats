"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { ShareCite } from "./ShareCite";
import { fmtDate, fmtNum } from "@/lib/format";
import { recordHref } from "@/lib/recordHref";
import { validChoices, type Game, type SupporterYear } from "@/lib/supporterYears";
import { trackProductEvent } from "@/lib/analytics";

const preference = "red-thread:first-season";
function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener("hashchange", update);
    window.removeEventListener("storage", update);
  };
}
function readChoice() {
  if (location.hash.startsWith("#since=")) return location.hash;
  try { return "#since=" + (localStorage.getItem(preference) ?? ""); }
  catch { return ""; }
}
function fragment(first:string, other:string) {
  return "#since=" + first + (other ? "&compare=" + other : "");
}

function Memory({label,game}:{label:string;game:Game}) {
  return <Link className="focus-ring block border-t border-line py-3 hover:text-gold" href={recordHref("match",game.id)}>
    <span className="block text-sm text-ink-dim">{label} · {fmtDate(game.date)}</span>
    <span className="font-semibold">United {game.gf}–{game.ga} {game.opponent_name} →</span>
  </Link>;
}

function Portrait({year:y}:{year:SupporterYear}) {
  const totals = [["Games",y.played],["Wins",y.wins],["Draws",y.draws],["Losses",y.losses],["Goals for",y.scored],["Goals against",y.conceded]];
  return <article className="min-w-0 space-y-5 rounded-xl border border-line bg-panel p-5 sm:p-7">
    <header><div className="text-sm uppercase tracking-widest text-gold">United since</div>
      <h2 className="display text-4xl">{y.season}</h2>
      <p className="mt-3 text-xl">{y.trophies === 1 ? "One honour" : y.trophies + " honours"} · {Math.round(100*y.wins/y.played)}% won</p>
    </header>
    <div className="flex h-2 overflow-hidden rounded-full" aria-hidden>
      {[[y.wins,"var(--color-win)"],[y.draws,"var(--color-gold)"],[y.losses,"var(--color-loss)"]].map(([n,color])=>
        <span key={color} style={{width: 100*Number(n)/y.played + "%", backgroundColor:String(color)}} />)}
    </div>
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">{totals.map(([label,n])=><div key={label}>
      <dt className="text-sm text-ink-dim">{label}</dt><dd className="stat-num text-xl">{fmtNum(Number(n))}</dd>
    </div>)}</dl>
    <dl className="space-y-3">
      {([["Most recorded goals",y.scorers,"player"],["Most games as manager",y.managers,"manager"],["Most games scoring together",y.pairs,"pair"]] as const).map(([label,rows,kind])=>
        <div key={label}><dt className="text-sm text-ink-dim">{label}</dt>
          <dd>{rows.length ? rows.slice(0,3).map(r=><span className="block" key={r.id}>
            {kind==="pair" ? r.name : <Link className="underline" href={"/"+kind+"/"+r.id}>{r.name}</Link>} · {r.n}
          </span>) : "No recorded result"}{rows.length>3 && <span> and {rows.length-3} more tied</span>}</dd>
        </div>)}
    </dl>
    <p className="text-sm text-ink-dim">{fmtNum(y.identified)} of {fmtNum(y.scored)} goals credited to named United players. Own goals and missing credits are excluded from player totals.</p>
    <div>
      {y.peak>0 && <p className="mb-4 text-sm text-ink-dim">
        Most honours in a season · {y.peak}
        {y.peaks.map(season=><Link key={season} href={"/matches?season="+season} className="ml-3 inline-block text-gold underline">{season}</Link>)}
      </p>}
      <Memory label="First fixture" game={y.first}/>
      {y.win && <Memory label="Biggest win" game={y.win}/>}
      {y.loss && <Memory label="Heaviest defeat" game={y.loss}/>}
      {y.comeback && <Memory label={`From ${y.comeback.ht_gf}–${y.comeback.ht_ga} at the break`} game={y.comeback}/>}
      <p className="text-sm text-ink-dim">Half-time scores recorded or reconstructed from complete timings for {fmtNum(y.knownBreaks)} games. The comeback uses the largest recorded half-time deficit overturned.</p>
    </div>
    {!!y.remaining.length && <details>
      <summary className="cursor-pointer py-2">Who lasted longest from {y.season}?</summary>
      <p className="text-sm text-ink-dim">Latest recorded appearance by anyone from that season · {fmtDate(y.remaining[0].date)}</p>
      {y.remaining.map(p=><Link className="block py-1 underline" key={p.id} href={"/player/"+p.id}>{p.name}</Link>)}
    </details>}
    <Link className="block text-devil-bright" href={"/matches?season="+y.season}>Revisit the first season →</Link>
  </article>;
}

export function YourUnited({years,through}:{years:SupporterYear[];through:string}) {
  const [anniversary,setAnniversary]=useState("");
  const raw=useSyncExternalStore(subscribe,readChoice,()=>"");
  const {first,other}=validChoices(years.map(y=>y.season),raw);
  const primary=years.find(y=>y.season===first);
  const second=years.find(y=>y.season===other);
  function choose(a:string,b:string,remember:boolean) {
    if (remember) {
      try { if (a) localStorage.setItem(preference,a); else localStorage.removeItem(preference); }
      catch { /* Link sharing works without browser storage. */ }
    }
    window.location.hash=fragment(a,b);
    if (a) trackProductEvent("supporter_summary",{ comparison:!!b });
  }
  const earliest=primary && second ? (primary.played>second.played ? primary : second) : primary;
  const timeline=earliest ? years.filter(y=>y.season>=earliest.season).map((y,i)=>({
    season:y.season,
    won:y.wins-(years[i-1]?.wins ?? 0),
    played:y.played-(years[i-1]?.played ?? 0),
    honours:y.trophies-(years[i-1]?.trophies ?? 0),
    shared:!!second && !!primary && y.played<=Math.min(primary.played,second.played),
  })).reverse() : [];
  const select="mt-2 block min-h-12 w-full rounded-lg border border-line bg-panel px-3 text-base text-ink";
  return <article className="mx-auto max-w-5xl space-y-7">
    <header className="space-y-3">
      <p className="text-sm uppercase tracking-widest text-gold">Through {fmtDate(through)}</p>
      <h1 className="display text-5xl">Your United</h1>
      <p className="text-xl">Which season made you a Red?</p>
      <p className="text-sm text-ink-dim">Start with your first season. Add another supporter’s to see how much history you share. We remember your choice on this device. Shared links contain only the seasons.</p>
    </header>
    <div className="grid gap-4 sm:grid-cols-2 print:hidden">
      <label>Your first season<select className={select} value={first} onChange={e=>choose(e.target.value,other===e.target.value||!e.target.value?"":other,true)}>
        <option value="">Choose a season</option>{years.map(y=><option key={y.season}>{y.season}</option>)}
      </select></label>
      <label>Compare with<select disabled={!first} className={select} value={other} onChange={e=>choose(first,e.target.value,false)}>
        <option value="">Just my years</option>{years.filter(y=>y.season!==first).map(y=><option key={y.season}>{y.season}</option>)}
      </select></label>
    </div>
    {primary && <>
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <button className="min-h-11 underline" type="button" onClick={()=>choose("","",true)}>Forget my season</button>
        <button className="min-h-11 underline" type="button" onClick={()=>window.print()}>Print or save PDF</button>
        <ShareCite key={first+other} path={"/your-united"+fragment(first,other)} title="Your United"/>
      </div>
      <p className="text-lg" role="status">{second
        ? fmtNum(Math.min(primary.played,second.played))+" games in common. The earlier supporter has another "+fmtNum(Math.abs(primary.played-second.played))+" in their record."
        : "Your record begins on "+fmtDate(primary.first.date)+" against "+primary.first.opponent_name+"."}</p>
      <section aria-label="Season timeline" className="space-y-2">
        <h2 className="text-lg font-semibold">Season by season</h2>
        <p className="text-sm text-ink-dim">Bar height shows win rate. Gold marks a season with honours. {second && "The red line marks your shared years."} Pick a season to open its matches.</p>
        <div className="flex gap-1 overflow-x-auto pb-2">
          {timeline.map(s=><Link key={s.season} href={"/matches?season="+s.season}
            aria-label={s.season+" · "+s.won+" wins in "+s.played+" games · "+s.honours+" honours"+(s.shared?" · shared":"")}
            className={"focus-ring flex min-h-32 min-w-12 max-w-20 flex-1 flex-col items-center justify-end gap-1 border-b-2 pb-1 text-xs hover:bg-panel "+(s.shared?"border-devil":"border-line")}>
            <span className="stat-num">{Math.round(100*s.won/s.played)}%</span>
            <span className={"w-5 rounded-t "+(s.honours?"bg-gold":"bg-ink-dim")} style={{height:Math.max(2,80*s.won/s.played)}}/>
            <span className="stat-num">{s.season.slice(0,4)}</span>
          </Link>)}
        </div>
      </section>
      <div className={second?"grid gap-5 md:grid-cols-2":"mx-auto max-w-xl"}><Portrait year={primary}/>{second && <Portrait year={second}/>}</div>
      <p className="text-sm text-ink-dim">From the start of each selected season through the latest result. Honours include top-flight titles, cups and shared Shields. Shootouts use the score before penalties. Pairs count games when both scored. Equal margins show the most recent game. <Link className="underline" href="/data">Data coverage</Link></p>
    </>}
    <section className="space-y-4 border-t border-line pt-6 print:hidden">
      <h2 className="display text-2xl">A date you remember</h2>
      <p className="text-ink-dim">Pick a birthday or the date of a first match. Only the day and month are used to open the calendar.</p>
      <label className="block max-w-xs">Date<input type="date" className={select} value={anniversary} onChange={e=>setAnniversary(e.target.value)}/></label>
      <Link href={anniversary ? "/on-this-day/"+anniversary.slice(-5) : "/on-this-day"} className="inline-block py-3 text-devil-bright">
        {anniversary ? "Explore " + fmtDate(anniversary).replace(/ [0-9]+$/, "") : "Explore today in United history"} →
      </Link>
    </section>
  </article>;
}
