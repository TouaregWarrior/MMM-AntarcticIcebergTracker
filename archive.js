const {parse} = require("./tracker");
const day = 86400000;
const origin = "https://usicecenter.gov";
const stamp = t => new Date(t).toISOString().slice(0,10).replaceAll("-","");
const usDate = t => new Date(t).toLocaleDateString("en-US",{timeZone:"UTC",month:"2-digit",day:"2-digit",year:"numeric"});

function backfill(history,rows){
  const index = new Map(rows.map(r=>[r.id,r]));
  return history.map(([current,previous])=>{
    const candidate = index.get(current.id);
    if(candidate && candidate.date<current.date && (!previous || candidate.date>previous.date))
      return [current,candidate];
    return previous ? [current,previous] : [current];
  });
}

async function previousReport(date,request=fetch){
  const start = date-28*day;
  const query = new URLSearchParams({searchText:"IcebergProducts",searchProduct:"Antarctic Icebergs CSV",
    startDate:usDate(start),endDate:usDate(date-day)});
  async function download(path){
    const res = await request(origin+path,{signal:AbortSignal.timeout(8000)});
    if(!res.ok) throw Error("Archive HTTP "+res.status);
    return res.text();
  }
  const html = await download("/Products/DisplaySearchResults?"+query);
  const links = [...html.matchAll(/href=["'](\/File\/DownloadArchive\?prd=134\d{8})["'][^>]*>\s*AntarcticIcebergs_(\d{8})\.csv/gi)];
  const entry = links.filter(m=>m[2]>=stamp(start) && m[2]<stamp(date))
    .sort((a,b)=>b[2].localeCompare(a[2]))[0];
  if(!entry) throw Error("No prior CSV listed");
  const rows = parse(await download(entry[1]));
  if(!rows.every(r=>r.date<date && stamp(r.date)<=entry[2])) throw Error("Unexpected archive dates");
  return rows;
}
module.exports = {backfill,previousReport};
