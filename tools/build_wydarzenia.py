#!/usr/bin/env python3
"""Generuje statyczną listę wydarzeń (Kronika) i JSON-LD w wydarzenia/index.html
na podstawie data/wydarzenia.json. Uruchamiać po każdej zmianie danych."""
import json, re, html, datetime as dt, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://szkarlatnagwardia.pl"
M_GEN = ["stycznia","lutego","marca","kwietnia","maja","czerwca","lipca","sierpnia","września","października","listopada","grudnia"]
M_SHORT = ["STY","LUT","MAR","KWI","MAJ","CZE","LIP","SIE","WRZ","PAŹ","LIS","GRU"]
STATUS = {"gwardii":"Wydarzenie Gwardii","jedziemy":"Jedziemy","propozycja":"Propozycja wyjazdu","polecamy":"Polecamy"}
e = html.escape

def d(s): return dt.date.fromisoformat(s)
def range_text(ev):
    if ev.get("data_tekst"): return ev["data_tekst"]
    a, b = d(ev["od"]), d(ev["do"])
    if a == b: return f"{a.day} {M_GEN[a.month-1]} {a.year}"
    if a.month == b.month and a.year == b.year: return f"{a.day}–{b.day} {M_GEN[a.month-1]} {a.year}"
    if a.year == b.year: return f"{a.day} {M_GEN[a.month-1]} – {b.day} {M_GEN[b.month-1]} {a.year}"
    return f"{a.day} {M_GEN[a.month-1]} {a.year} – {b.day} {M_GEN[b.month-1]} {b.year}"

def card(ev):
    a = d(ev["od"])
    seal_day = "?" if ev.get("przyblizona") else str(a.day)
    img = ""
    if ev.get("grafika"):
        img = (f'<div class="ev-img"><img src="{e(ev["grafika"])}" alt="{e(ev.get("grafika_alt",ev["nazwa"]))}" '
               f'loading="lazy" decoding="async" width="{(ev.get("grafika_wymiary") or [1200,628])[0] if ev.get("grafika_szeroka") else 640}" height="{(ev.get("grafika_wymiary") or [1200,628])[1] if ev.get("grafika_szeroka") else 400}"></div>')
    meta = [f'<span class="ev-when">{e(range_text(ev))}' + (f', {e(ev["godzina"])}' if ev.get("godzina") else "") + '</span>']
    if ev.get("miejsce"): meta.append(f'<span class="ev-where">{e(ev["miejsce"])}</span>')
    if ev.get("koszt"): meta.append(f'<span class="ev-cost">Koszt: {e(ev["koszt"])}</span>')
    more = ""
    if ev.get("opis_dlugi"):
        paras = "".join(f"<p>{p}</p>" for p in ev["opis_dlugi"])
        more = f'<details class="ev-more"><summary>Czytaj więcej</summary>{paras}</details>'
    link = f'<a class="ev-link" href="{e(ev["link_fb"])}" target="_blank" rel="noopener">Wydarzenie na FB →</a>' if ev.get("link_fb") else ""
    credit = f'<small class="ev-credit">Grafika: {e(ev["grafika_autor"])}</small>' if ev.get("grafika_autor") else ""
    wide = " wide" if ev.get("grafika_szeroka") else ""
    return f'''<article class="ev st-{e(ev["status"])}{wide}" id="{e(ev["id"])}" data-from="{ev["od"]}" data-to="{ev["do"]}" data-name="{e(ev["nazwa"])}" data-text="{e(range_text(ev))}" data-approx="{1 if ev.get("przyblizona") else 0}">
  <div class="ev-seal" aria-hidden="true"><b>{seal_day}</b><span>{M_SHORT[a.month-1]}</span></div>
  <div class="ev-card">
    {img}
    <div class="ev-body">
      <span class="ev-badge">{STATUS.get(ev["status"],"")}</span><span class="ev-count"></span>
      <h3>{e(ev["nazwa"])}</h3>
      <p class="ev-meta">{" · ".join(meta)}</p>
      <p class="ev-desc">{e(ev.get("opis",""))}</p>
      {more}{link}{credit}
      <div class="ev-signups" data-event="{e(ev["id"])}"></div>
    </div>
  </div>
</article>'''

def ld(ev):
    o = {"@context":"https://schema.org","@type":"Event","name":ev["nazwa"],
         "eventStatus":"https://schema.org/EventScheduled",
         "eventAttendanceMode":"https://schema.org/OfflineEventAttendanceMode",
         "organizer":{"@type":"Organization","name":ev.get("organizator","Szkarłatna Gwardia z Carroburga"),"url":SITE+"/"},
         "description":ev.get("opis","")}
    start = ev["od"] + (f"T{ev['godzina']}:00+01:00" if ev.get("godzina") else "")
    o["startDate"] = start
    if ev["do"] != ev["od"]: o["endDate"] = ev["do"]
    o["image"] = [SITE + (ev.get("grafika") or "/assets/img/og.jpg")]
    if ev.get("miejsce"): o["location"] = {"@type":"Place","name":ev["miejsce"]}
    if ev.get("link_fb"): o["url"] = ev["link_fb"]
    return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(",",":")) + "</script>"

def main():
    data = json.loads((ROOT/"data/wydarzenia.json").read_text(encoding="utf-8"))["wydarzenia"]
    data.sort(key=lambda x: (x["od"], x["do"]))
    page = ROOT/"wydarzenia/index.html"
    s = page.read_text(encoding="utf-8")
    s = re.sub(r"<!--LD-START-->.*?<!--LD-END-->", "", s, flags=re.S)
    # usuń stare (ręczne) JSON-LD typu Event
    s = re.sub(r'<script type="application/ld\+json">\{"@context":"https://schema.org","@type":"Event".*?</script>\n?', "", s)
    lds = "<!--LD-START-->\n" + "\n".join(ld(x) for x in data if not x.get("przyblizona")) + "\n<!--LD-END-->\n"
    s = s.replace("</head>", lds + "</head>", 1)
    cards = "\n".join(card(x) for x in data)
    s = re.sub(r"<!--EV-START-->.*?<!--EV-END-->", lambda m: "<!--EV-START-->\n" + cards + "\n<!--EV-END-->", s, flags=re.S)
    page.write_text(s, encoding="utf-8")
    print("OK:", len(data), "wydarzeń")
main()
