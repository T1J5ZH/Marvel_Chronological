import json,os,datetime,urllib.request,urllib.parse
BASE="2026-12-23"  # csak az ennél újabb megjelenések kerülnek automatikusan a listára
TODAY=datetime.date.today().isoformat()
KEY=os.environ["TMDB_KEY"]
def api(path,**q):
    q.update(api_key=KEY,language="en-US")
    with urllib.request.urlopen(f"https://api.themoviedb.org/3/{path}?{urllib.parse.urlencode(q)}",timeout=30) as r:
        return json.load(r)
def discover(kind,**q):
    page=1
    while True:
        d=api("discover/"+kind,with_keywords=180547,without_genres=99,page=page,**q)
        yield from d["results"]
        if page>=d["total_pages"]: return
        page+=1
L=json.load(open("list.json",encoding="utf-8"))
ids={x[3]:x for x in L if len(x)>3}
titles={x[0].lower() for x in L}
new=[]
def add(i,title,date,eps):
    if i in ids: ids[i][2]=eps
    elif title.lower() not in titles: new.append((date,[title,int(date[:4]),eps,i]))
for m in discover("movie",**{"primary_release_date.gte":BASE,"primary_release_date.lte":TODAY}):
    if m.get("release_date","")>BASE: add(f"m{m['id']}",m["title"],m["release_date"],0)
for t in discover("tv"):
    d=api(f"tv/{t['id']}")
    for s in d["seasons"]:
        date,n=s.get("air_date") or "",s["season_number"]
        if n>0 and BASE<date<=TODAY and s["episode_count"]:
            add(f"t{t['id']}s{n}",f"{d['name']} – {n}. évad",date,s["episode_count"])
L+=[entry for date,entry in sorted(new)]
json.dump(L,open("list.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
