import json, subprocess, sys, os
out = sys.argv[1]
apps = {"hevy":1458862350,"strong":464254577,"fitbod":1041517543,"alpha":1462277793,"stronglifts":488580022,"jefit":449810000,"boostcamp":1529354455,"planetfitness":399857015,"ntc":301521403,"mfworkouts":6737156524,"gentler":1576857102,"ladder":1502936453,"future":1288178982,"applefitness":1208224953,"caliber":1482405410,"centr":1382530817,"liftosaur":1661880849,"drmuscle":1073943857,"gravl":6450921637,"sweat":1049234587,"betterme":1264546236,"gymverse":1048454034}
countries = ["us","gb","au","ca","nz","ie","in","za","sg","se"]
for name, aid in apps.items():
    rows=[]; seen=set()
    for c in countries:
        for sort in ["mostRecent","mostHelpful"]:
            url=f"https://itunes.apple.com/{c}/rss/customerreviews/id={aid}/sortBy={sort}/json"
            try:
                raw=subprocess.run(["curl","-sL","--max-time","20",url],capture_output=True).stdout
                entries=json.loads(raw).get("feed",{}).get("entry",[])
            except Exception:
                continue
            if isinstance(entries,dict): entries=[entries]
            for e in entries:
                if "im:rating" not in e: continue
                rid=e["id"]["label"]
                if rid in seen: continue
                seen.add(rid)
                rows.append({"country":c,"sort":sort,"rating":int(e["im:rating"]["label"]),"title":e["title"]["label"],"text":e["content"]["label"],"version":e.get("im:version",{}).get("label"),"date":(e.get("updated",{}).get("label") or "")[:10]})
    json.dump(rows, open(os.path.join(out,name+".json"),"w"))
    low=[r for r in rows if r["rating"]<=3]
    print(name, len(rows), "low:", len(low), "date range:", min(r["date"] for r in rows) if rows else "-", max(r["date"] for r in rows) if rows else "-", flush=True)
