const test = require("node:test"), assert = require("node:assert/strict");
const {parse,merge,compare} = require("./tracker");
const csv = require("fs").readFileSync(__dirname+"/2026-12-18.csv","utf8");
const rows = parse(csv);
test("USNIC CSV",()=>{
  assert.equal(rows.length,30);
  assert.equal(rows[0].length,16*1.852);
  assert.equal(Math.max(...rows.map(r=>r.area)),3037.47);
  assert.throws(()=>parse("<html>"));
  assert.throws(()=>parse(csv.replace("12/18","02/31")));
});
test("repeat polls, new IDs and drift across date line",()=>{
  const old = {...rows[0],lon:179,lat:-60};
  const next = {...old,date:old.date+7*86400000,lon:-179,area:old.area-10};
  const h = merge([next],merge([old]));
  assert.deepEqual(merge([next],h),h);
  assert.throws(()=>merge([old],h));
  assert.equal(compare(rows[1],old).speed,undefined);
  const r = compare(...h[0]);
  assert.equal(r.direction,"E");
  assert.equal(r.delta,-10);
  assert.ok(Math.abs(r.speed-15.88)<0.02);
});
const {backfill,previousReport} = require("./archive");
const priorCsv = require("fs").readFileSync(__dirname+"/2026-12-11.csv","utf8");
test("upgrade and restart retain prior report, including stationary icebergs",()=>{
  const h = backfill(merge(rows),parse(priorCsv));
  assert.deepEqual(merge(rows,h),h);
  assert.ok(h.every(pair=>compare(...pair).days===7));
  assert.equal(compare(...h.find(([r])=>r.id==="C21B")).distance,0);
  assert.ok(compare(...h[0]).distance>70);
  assert.deepEqual(backfill(h,parse(priorCsv)),h);
  const recent = {...rows[0],date:rows[0].date-86400000};
  assert.equal(backfill([[rows[0],recent]],parse(priorCsv))[0][1],recent);
});
test("archive selects closest earlier report and rejects wrong dates",async()=>{
  const html = ["20261204","20261218","20261211"].map(date=>
    '<a href="/File/DownloadArchive?prd=13412'+date.slice(-2)+'2026">AntarcticIcebergs_'+date+'.csv</a>').join("");
  const mock = body => async url=>{
    if(url.includes("DisplaySearchResults")) return new Response(html);
    assert.ok(url.endsWith("13412112026"));
    return new Response(body);
  };
  assert.equal((await previousReport(rows[0].date,mock(priorCsv))).length,31);
  await assert.rejects(previousReport(rows[0].date,mock(csv)));
});
