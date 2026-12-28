import { readFileSync, writeFileSync } from 'node:fs';
const src = new URL('./',import.meta.url);
const data = JSON.parse(readFileSync(new URL('locales.json',src),'utf8'));
const template = readFileSync(new URL('template.html',src),'utf8');
const base = 'https://ziontechgroup.com/zion-ai-site-survey-planner/';
const network = 'https://ziontechgroup.com/zion-app-network/';
const discoveryPaths = {en:'/en/discovery/','pt-BR':'/discovery/',es:'/es/discovery/',fr:'/fr/discovery/',de:'/de/discovery/'};
const route = x => x.route ? 'index-'+x.route+'.html' : '';
const esc = s => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const [lang,l] of Object.entries(data)) {
 const seo = ['<link rel="canonical" href="'+base+route(l)+'">',...Object.entries(data).map(([k,v])=>'<link rel="alternate" hreflang="'+k+'" href="'+base+route(v)+'">'),'<link rel="alternate" hreflang="x-default" href="'+base+'">'].join('\n');
 const nav = '<nav class="languages" aria-label="'+esc(l.nav)+'">'+Object.entries(data).map(([k,v])=>'<a href="./'+route(v)+'" lang="'+k+'" hreflang="'+k+'"'+(k===lang?' aria-current="page"':'')+'>'+esc(v.language)+'</a>').join('')+'</nav>';
 if(!Object.hasOwn(discoveryPaths,lang)) throw Error('No localized Discovery route configured for '+lang);
 const discoveryAttr = 'href="https://ziontechgroup.com'+discoveryPaths[lang]+'"'+(lang==='pt-BR'?'':' hreflang="'+lang+'"');
 const plansAttr = lang==='pt-BR'?'href="https://ziontechgroup.com/plans/" hreflang="pt-BR"':'href="https://ziontechgroup.com/en/plans/"';
 const values = {PLANS_ATTR:plansAttr,DISCOVERY_ATTR:discoveryAttr,DISPATCH_ATTR:'id="dispatch-guide-link" href="https://ziontechgroup.com/smart-dispatch-optimizer/'+route(l)+'#dispatch-example" hreflang="'+lang+'"',DISPATCH_LABEL:esc(l.overviews.dispatch),SLA_ATTR:'id="sla-workload-link" href="https://ziontechgroup.com/sla-risk-forecaster/'+route(l)+'#workload-calculator" hreflang="'+lang+'"',PARTS_ATTR:'id="spare-verification-link" href="https://ziontechgroup.com/zion-ai-spare-parts-matcher/'+route(l)+'#guide" hreflang="'+lang+'"',SLA_LABEL:esc(l.overviews.sla),PARTS_LABEL:esc(l.overviews.parts),...Object.fromEntries(Object.entries(l.copy).map(([k,v])=>[k,esc(v)])),LANG:lang,FIELD_GUIDE:'https://ziontechgroup.com/'+(lang==='en'?'':l.directory+'/')+'apps/field-service-evidence-guide.html',SEO:seo,NAV:nav,GUIDE:network+'app-network-operations-evidence-checklist-2026'+(l.route?'-'+l.route:'')+'.html#before-work',REPORT_EXAMPLE:network+'field-service-completion-pack-2026'+(l.route?'-'+l.route:'')+'.html#representative-test',WARRANTY_EXAMPLE:'https://ziontechgroup.com/warranty-lens/'+route(l)+'#warranty-example',SERIAL_EXAMPLE:network+'field-visit-handoff-2026'+(l.route?'-'+l.route:'')+'.html#replacement-serial-mismatch',RACK_EXAMPLE:network+'field-visit-handoff-2026'+(l.route?'-'+l.route:'')+'.html#rack-access-evidence',DIRECTORY:network+'directory-'+l.directory+'.html'};
 const html = template.replace(/{{(\w+)}}/g,(_,key)=> {
  if(!Object.hasOwn(values,key)) throw Error('Unknown template key '+key);
  return values[key];
 });
 const file = new URL('../'+(route(l)||'index.html'),src);
 if(process.argv.includes('--check')){
  if(readFileSync(file,'utf8')!==html)throw Error('Generated HTML is stale: '+file.pathname);
 }else writeFileSync(file,html);
}
