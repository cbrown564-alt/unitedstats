import test from "node:test";
import assert from "node:assert/strict";
import { supporterYears, validChoices } from "../lib/supporterYears";

const fixtures = ["1998-99","1999-00","1999-00"].map((season,i)=>({
  season,id:String(i),date:["1998-09-01","1999-09-01","2000-04-01"][i],gf:[0,3,2][i],ga:[1,2,2][i],
  manager_id:"alex",manager_name:"Alex",opponent_name:"Town",ht_gf:0,ht_ga:i===1?2:null,
}));
const a={match_id:"1",player_id:"a",name:"A"}, b={match_id:"1",player_id:"b",name:"B"};
test("season windows include draws, ties and one shared game per scoring pair",()=>{
  const [recent,all]=supporterYears(fixtures,[a,a,b],[{...a,match_id:"0"},a,b],[{season:"1998-99",count:3}]);
  assert.equal(all.played,3);
  assert.equal(recent.played,2);
  assert.equal(all.losses,1);
  assert.equal(recent.loss,null);
  assert.equal(all.comeback?.id,"1");
  assert.equal(all.pairs[0].n,1);
  assert.equal(all.scorers[0].n,2);
  assert.equal(all.remaining[0].id,"a");
  assert.equal(all.trophies,3);
  assert.equal(recent.trophies,0);
  assert.deepEqual(supporterYears([],[],[],[]),[]);
});
test("only supported, distinct seasons are accepted in shared links",()=>{
  const years=["1998-99","1999-00"];
  assert.deepEqual(validChoices(years,"#since=1998-99&compare=1999-00"),{first:"1998-99",other:"1999-00"});
  assert.deepEqual(validChoices(years,"#since=1998-99&compare=1998-99"),{first:"1998-99",other:""});
  assert.deepEqual(validChoices(years,"#since=invalid&compare=1999-00"),{first:"",other:""});
});

test("ties, turnover and missing credits stay explicit",()=>{
  const [recent,all]=supporterYears(fixtures,[a,b],[{...a,match_id:"0"},a,b],
    [{season:"1998-99",count:2},{season:"1999-00",count:2}]);
  assert.equal(all.scorers.length,2);
  assert.equal(all.identified,2);
  assert.equal(all.scored,5);
  assert.equal(all.remaining[0].name,"A");
  assert.equal(recent.remaining.length,2);
  assert.deepEqual(recent.peaks,["1999-00"]);
  assert.deepEqual(all.peaks,["1999-00","1998-99"]);
  assert.equal(all.trophies,4);
});
