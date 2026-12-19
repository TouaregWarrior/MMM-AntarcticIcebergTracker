const fields = line => line.split(",").map(s => s.trim().replace(/^"|"$/g, ""));
function parse(csv) {
  const [header,...lines] = csv.trim().split(/\r?\n/);
  const names = fields(header);
  if (!lines.length) throw Error("Empty report");
  const seen = new Set();
  return lines.map(line => {
    const cells = fields(line);
    const get = key => cells[names.indexOf(key)] || "";
    const num = key => Number(get(key) || NaN);
    const id = get("Iceberg");
    const [m,d,y] = get("Last Update").split("/").map(Number);
    const date = Date.UTC(y,m-1,d);
    const lat = num("Latitude"), lon = num("Longitude"), area = num("Area (sqKM)");
    const length = num("Length (NM)")*1.852, width = num("Width (NM)")*1.852;
    if (!/^[A-D]-?\d+[A-Z]*$/.test(id) || seen.has(id) ||
        !(lat>=-90 && lat<0 && Math.abs(lon)<=180 && area>0 && length>0 && width>0) ||
        ![date,area,length,width].every(Number.isFinite) ||
        new Date(date).toLocaleDateString("en-US",{timeZone:"UTC"}) !== [m,d,y].join("/"))
      throw Error("Invalid USNIC row: "+id);
    seen.add(id);
    return {id,date,lat,lon,area,length,width};
  });
}
function compare(row,old) {
  if (!old || old.id!==row.id || old.date>=row.date) return row;
  const rad = Math.PI/180, a = old.lat*rad, b = row.lat*rad, x = (row.lon-old.lon)*rad;
  const h = Math.sin((b-a)/2)**2 + Math.cos(a)*Math.cos(b)*Math.sin(x/2)**2;
  const distance = 12742*Math.asin(Math.sqrt(Math.min(1,h)));
  const angle = Math.atan2(Math.sin(x)*Math.cos(b),
    Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(x))/rad;
  const direction = distance<0.001 ? "" : ["N","NE","E","SE","S","SW","W","NW"][Math.round((angle+360)/45)%8];
  const days = (row.date-old.date)/86400000;
  return {...row,distance,direction,days,speed:distance/days,delta:row.area-old.area};
}
function merge(rows,history=[]) {
  return rows.map(row => {
    const prior = history.find(pair=>pair[0].id===row.id) || [];
    if (prior[0]?.date>row.date) throw Error("Older report");
    return [row,...prior.filter(p=>p.date<row.date).slice(0,1)];
  });
}
module.exports = {parse,compare,merge};
