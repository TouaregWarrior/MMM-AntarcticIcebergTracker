const fs = require("node:fs");
const path = require("node:path");
const {parse,compare,merge} = require("./tracker");
const {backfill,previousReport} = require("./archive");
const cache = path.join(__dirname,".history.json");
module.exports = require("node_helper").create({
  start() {
    const bundled = date => parse(fs.readFileSync(path.join(__dirname,date+".csv"),"utf8"));
    const latest = bundled("2026-12-18");
    try {
      const source = fs.existsSync(cache) ? cache : path.join(__dirname,"..","MMM-IcebergTracker",".history.json");
      this.history = JSON.parse(fs.readFileSync(source,"utf8"));
      if (!this.history?.[0]?.[0]?.id) throw Error();
    } catch {
      this.history = merge(latest);
    }
    this.history = backfill(backfill(this.history,bundled("2026-12-11")),latest);
    this.archiveDate = latest[0].date;
  },
  async socketNotificationReceived(name) {
    if (name!=="ICE_REQUEST" || this.busy) return;
    this.busy = true;
    let warning = "";
    try {
      const res = await fetch("https://usicecenter.gov/File/DownloadCurrent?pId=134",
        {signal: AbortSignal.timeout(20000)});
      if (!res.ok) throw Error("HTTP "+res.status);
      this.history = merge(parse(await res.text()),this.history);
      this.checked = Date.now();
      const date = Math.max(...this.history.map(([row])=>row.date));
      if(date>this.archiveDate){
        try {
          this.history = backfill(this.history,await previousReport(date));
          this.archiveDate = date;
        } catch(err) {
          console.warn("[MMM-AntarcticIcebergTracker] Using local history:",err.message);
        }
      }
      try {
        fs.writeFileSync(cache+".tmp",JSON.stringify(this.history));
        fs.renameSync(cache+".tmp",cache);
      } catch { warning = "History in memory only"; }
    } catch (err) {
      console.warn("[MMM-AntarcticIcebergTracker]",err.message);
      warning = "Offline · saved report";
    } finally { this.busy = false; }
    this.sendSocketNotification("ICE_REPORT",{checked:this.checked,warning,
      rows:this.history.map(pair=>compare(...pair))});
  }
});
