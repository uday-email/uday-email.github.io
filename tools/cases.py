import os, html
E=html.escape
CASES=[
 dict(slug="skincare-dtc-revenue-lift", tags="DTC · Skincare · Klaviyo · 6 months · ongoing", head="+312% email-attributed revenue in 6 months", big="+312%", bigl="email-attributed revenue", client="A US-based skincare brand",
  challenge="The brand was sending weekly campaigns but had no automated lifecycle. About 8% of revenue came from email, well below the 25–35% benchmark for skincare DTC. Welcome and abandoned cart flows existed but were never optimised, and there was no segmentation.",
  approach=["Audited deliverability, list health and the Klaviyo account structure","Rebuilt segmentation around RFM and product affinity (cleansers, serums, SPF)","Designed and built 9 core flows, including a 6-step welcome and replenishment by product","Shipped a fresh template system in dark-mode-tested HTML","Set up an A/B testing cadence on subject lines, hero modules and CTA placement"],
  flows=[("Welcome (6 steps)","Brand story → routine quiz → first-purchase nudge"),("Abandoned cart","3 emails + 1 SMS, dynamic product blocks"),("Browse abandonment","Triggered on product page views, suppresses cart abandoners"),("Post-purchase","Routine education → review → cross-sell"),("Replenishment","Per-SKU usage windows, 30/60/90-day variants"),("Win-back","60/90/120-day lapsed segments with declining incentive"),("VIP","Top 10% by lifetime value: early access and perks, no discounts")],
  results=[("Email-attributed revenue","+312%","8% → 33%"),("Average open rate","+25 pts","21% → 46%"),("Click rate","+209%","1.1% → 3.4%"),("Flow revenue share of total","+46 pts","12% → 58%")],
  team=["Uday: strategy and Klaviyo build","Senior copywriter","Email designer (Figma)","Front-end developer (HTML)"]),
 dict(slug="b2b-saas-nurture-hubspot", tags="SaaS · B2B · HubSpot · 4 months", head="MQL → SQL conversion up 2.4× through HubSpot lifecycle workflows", big="2.4×", bigl="MQL → SQL conversion", client="A B2B SaaS in workflow automation",
  challenge="Marketing was generating leads but Sales complained about quality. There was no nurture between trial signup and SDR outreach, and lifecycle stages in HubSpot were inconsistent across the funnel.",
  approach=["Mapped lifecycle stages from Subscriber to Customer, with explicit entry and exit criteria","Built 5 HubSpot workflows: trial onboarding, dormant trial, post-demo, content nurture and re-engagement","Implemented lead scoring tied to product behaviour and firmographics","Designed an editorial-style template system that didn't look like marketing automation"],
  flows=[("Trial onboarding (14 days)","Activation milestones, contextual tips"),("Dormant trial recovery","Reactivates trials with no key action in 5 days"),("Post-demo sequence","Recap, ROI calculator, social proof, soft close"),("Content nurture","Persona-specific drip with topic clusters")],
  results=[("MQL → SQL conversion","2.4×","9% → 22%"),("Trial → paid","+90%","4.1% → 7.8%"),("Sales-accepted leads","+38%",""),("Email open rate","+17 pts","24% → 41%")],
  team=["Uday: HubSpot build and lifecycle map","B2B copywriter","Designer","RevOps consultant"]),
 dict(slug="ecom-fashion-whatsapp-klaviyo", tags="DTC · Fashion · Klaviyo + WhatsApp · 5 months", head="WhatsApp + email lifecycle drove 41% of total revenue", big="41%", bigl="of revenue from owned channels", client="An Indian D2C fashion brand",
  challenge="Heavy reliance on paid ads with weak owned-channel revenue. SMS didn't work for the audience in India, and the brand wasn't using WhatsApp despite a highly engaged customer base on the channel.",
  approach=["Set up the WhatsApp Business API via Gallabox and connected it to Klaviyo with webhooks","Designed a Klaviyo + WhatsApp orchestration: email first, WhatsApp as the urgency and reminder layer","Built abandoned cart, COD confirmation, shipping updates and win-back across both channels","Created a vernacular-friendly template system (English and Hinglish variants)"],
  flows=[("Welcome + WhatsApp opt-in","Email welcome → WhatsApp template invite on day 2"),("Abandoned cart, cross-channel","Email → WhatsApp reminder at hour 6 → WhatsApp offer at 24h"),("COD confirmation","WhatsApp first to reduce RTO, with email backup"),("Replenishment","Seasonal and size-aware reorder nudges"),("Win-back","WhatsApp wins back faster than email for this audience")],
  results=[("Owned-channel revenue share","+30 pts","11% → 41%"),("Cart recovery rate","+195%","6.4% → 18.9%"),("RTO on COD orders","−11 pts","27% → 16%"),("WhatsApp click rate","new channel","32%")],
  team=["Uday: orchestration and build","Bilingual copywriter","Designer","WhatsApp API integrator"]),
]
HEAD='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="https://uday.email{path}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="https://uday.email/assets/og.jpg">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;0,7..72,600;1,7..72,400&family=Caveat:wght@500;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=3"><link rel="stylesheet" href="/assets/case.css?v=3"></head><body>
<header class="nav scrolled"><a class="sig" href="/" aria-label="Uday Gurram, home"><span class="sig-name">Uday</span><span class="sig-tag">email design &amp; lifecycle marketing</span></a>
<nav class="links" aria-label="Sections"><a href="/#concepts">Concepts</a><a href="/#flows">Flows</a><a href="/case-studies/">Case studies</a><a href="/#how">How we work</a></nav>
<a class="btn btn-ink btn-sm" href="/#write">Get a free concept</a></header><main class="case wrap">'''
FOOT='''</main><footer class="foot wrap"><div><span class="sig-name">Uday</span><p>Uday Gurram · email designer &amp; lifecycle marketer</p></div>
<div class="foot-links"><a href="mailto:hello@uday.email">hello@uday.email</a><a href="/case-studies/">Case studies</a><a href="https://www.linkedin.com/in/uday-gurram/" target="_blank" rel="noopener">LinkedIn</a></div></footer></body></html>'''
def page(c):
    o=[HEAD.format(title=E(c['head'])+' · Case study · Uday Gurram',desc=E(c['challenge'][:155]),path=f"/case-studies/{c['slug']}/")]
    o.append(f'<p class="back"><a href="/case-studies/">← All case studies</a></p><p class="mono">{E(c["tags"])}</p><h1>{E(c["head"])}</h1><p class="client hand">{E(c["client"])}, name withheld</p>')
    o.append(f'<div class="case-grid"><section><h2>The challenge</h2><p>{E(c["challenge"])}</p><h2>What we did</h2><ul class="approach">'+''.join(f'<li>{E(a)}</li>' for a in c['approach'])+'</ul></section>')
    o.append(f'<aside class="bigstat"><span>{E(c["big"])}</span><p>{E(c["bigl"])}</p></aside></div>')
    o.append('<h2>Flows shipped</h2><div class="flows-list">'+''.join(f'<div><b>{E(n)}</b><p>{E(d)}</p></div>' for n,d in c['flows'])+'</div>')
    o.append('<h2>Results</h2><table class="results"><thead><tr><th scope="col">Metric</th><th scope="col">Change</th><th scope="col">Before → after</th></tr></thead><tbody>'+''.join(f'<tr><th scope="row">{E(a)}</th><td>{E(b)}</td><td>{E(d) if d else "–"}</td></tr>' for a,b,d in c['results'])+'</tbody></table>')
    o.append('<h2>Who shipped it</h2><ul class="team">'+''.join(f'<li>{E(t)}</li>' for t in c['team'])+'</ul>')
    o.append('<div class="case-cta"><h2>Want results like this for your brand?</h2><p>Tell me about your brand and I\'ll send a lifecycle plan with a design concept, free.</p><a class="btn btn-blue" href="/#write">Get a free plan + concept</a></div>')
    o.append(FOOT); return '\n'.join(o)
os.makedirs('build/case-studies',exist_ok=True)
for c in CASES:
    os.makedirs(f"build/case-studies/{c['slug']}",exist_ok=True)
    open(f"build/case-studies/{c['slug']}/index.html",'w').write(page(c))
idx=[HEAD.format(title='Case studies · Uday Gurram',desc='Three anonymised lifecycle engagements in Klaviyo, HubSpot and WhatsApp: the situation, what we built, and the before and after numbers.',path='/case-studies/')]
idx.append('<h1>Names withheld. Numbers not.</h1><p class="lead">I can\'t screenshot client accounts, so each write-up rebuilds the work instead: the situation, the flows we shipped, and the before and after figures from the email platform.</p><div class="case-cards">')
for c in CASES:
    idx.append(f'<a class="case-card" href="/case-studies/{c["slug"]}/"><span class="cc-big">{E(c["big"])}</span><span class="cc-l">{E(c["bigl"])}</span><b>{E(c["head"])}</b><span class="mono">{E(c["client"])} · {E(c["tags"])}</span><span class="textlink">Read the write-up</span></a>')
idx.append('</div>'); idx.append(FOOT)
open('build/case-studies/index.html','w').write('\n'.join(idx))
# redirect stubs for old uday.email pages
R={'contact':'/#write','book':'/#write','services':'/#how','process':'/#how','about':'/#how','pricing':'/#write'}
for k,v in R.items():
    os.makedirs(f'build/{k}',exist_ok=True)
    open(f'build/{k}/index.html','w').write(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved · Uday Gurram</title><meta name="robots" content="noindex"><link rel="canonical" href="https://uday.email{v}"><meta http-equiv="refresh" content="0; url={v}"><script>location.replace("{v}")</script></head><body><p><a href="{v}">This page has moved. Continue.</a></p></body></html>')
print('ok')
