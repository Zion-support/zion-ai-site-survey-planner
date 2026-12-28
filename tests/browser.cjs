const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const data=require('../scripts/locales.json');
const base='https://ziontechgroup.com/zion-ai-site-survey-planner/';
const network='https://ziontechgroup.com/zion-app-network/';
const suffix=x=>x.route?'index-'+x.route+'.html':'';
const files=Object.fromEntries(Object.values(data).map(l=>{const name=suffix(l)||'index.html';return [name,fs.readFileSync(path.join(__dirname,'..',name),'utf8')];}));
const expectedPlans={
 en:{href:'https://ziontechgroup.com/en/plans/',label:'See Plans',lang:'en',hreflang:null},
 'pt-BR':{href:'https://ziontechgroup.com/plans/',label:'Ver planos',lang:'pt-BR',hreflang:'pt-BR'},
 es:{href:'https://ziontechgroup.com/en/plans/',label:'Ver planes (en inglés)',lang:'en',hreflang:null},
 fr:{href:'https://ziontechgroup.com/en/plans/',label:'Voir les offres (en anglais)',lang:'en',hreflang:null},
 de:{href:'https://ziontechgroup.com/en/plans/',label:'Tarife ansehen (auf Englisch)',lang:'en',hreflang:null},
};
function checkPlansStatic(){
 assert.deepEqual(Object.keys(expectedPlans).sort(),Object.keys(data).sort());
 for(const [lang,l] of Object.entries(data)){
  const expected=expectedPlans[lang];
  const anchors=[...files[suffix(l)||'index.html'].matchAll(/<a class="cta alt"([^>]*)>([^<]*)<\/a>/g)];
  assert.equal(anchors.length,1,lang);
  const [,attrs,label]=anchors[0];
  assert.equal(attrs.match(/\bhref="([^"]*)"/)?.[1],expected.href,lang);
  assert.equal(attrs.match(/\bhreflang="([^"]*)"/)?.[1]||null,expected.hreflang,lang);
  assert.equal(label,expected.label,lang);
  console.log(lang+': exact Plans route, label and language metadata OK');
 }
}
checkPlansStatic();
const warrantyContracts={
  "en": {
    "href": "https://ziontechgroup.com/warranty-lens/#warranty-example",
    "label": "Fictional warranty example: review incomplete evidence before assuming coverage"
  },
  "pt-BR": {
    "href": "https://ziontechgroup.com/warranty-lens/index-pt-br.html#warranty-example",
    "label": "Exemplo fictício de garantia: revise as evidências incompletas antes de presumir a cobertura"
  },
  "es": {
    "href": "https://ziontechgroup.com/warranty-lens/index-es.html#warranty-example",
    "label": "Ejemplo ficticio de garantía: revise las evidencias incompletas antes de dar por confirmada la cobertura"
  },
  "fr": {
    "href": "https://ziontechgroup.com/warranty-lens/index-fr.html#warranty-example",
    "label": "Exemple fictif de garantie : examiner les justificatifs incomplets avant de supposer la couverture"
  },
  "de": {
    "href": "https://ziontechgroup.com/warranty-lens/index-de.html#warranty-example",
    "label": "Fiktives Garantiebeispiel: unvollständige Nachweise prüfen, bevor eine Deckung angenommen wird"
  }
};
function checkWarrantyStatic(){
 assert.deepEqual(Object.keys(warrantyContracts).sort(),Object.keys(data).sort());
 for(const [lang,l] of Object.entries(data)){
  const w=warrantyContracts[lang], html=files[suffix(l)||'index.html'];
  const section=html.match(/<section class="checklist"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section,lang);
  const anchors=[...section.matchAll(/<a\b[^>]*>[^<]*<\/a>/g)].map(x=>x[0]);
  assert.equal(anchors.length,7,lang);
  assert.match(anchors.at(-1),/\bid="rack-access-example"/);
  assert.match(anchors.at(-3),/\bid="serial-mismatch-example"/);
  assert.equal(anchors.at(-2),'<a id="warranty-evidence-example" href="'+w.href+'" hreflang="'+lang+'">'+w.label+'</a>',lang);
  assert.equal((html.match(/\bid="warranty-evidence-example"/g)||[]).length,1,lang);
  console.log(lang+': exact native warranty evidence link and checklist order OK');
 }
}
checkWarrantyStatic();
const partsContracts={"en":{"label":"Spare Parts Matcher: manual verification guide","description":"Review part identity and written supplier evidence. The guide does not confirm compatibility or live stock."},"pt-BR":{"label":"Comparador de peças: guia de verificação manual","description":"Revise a identificação da peça e as evidências escritas do fornecedor. O guia não confirma compatibilidade nem estoque em tempo real."},"es":{"label":"Comparador de repuestos: guía de verificación manual","description":"Revisa la identificación de la pieza y la evidencia escrita del proveedor. La guía no confirma compatibilidad ni existencias en tiempo real."},"fr":{"label":"Comparateur de pièces : guide de vérification manuelle","description":"Vérifiez l’identification de la pièce et les justificatifs écrits du fournisseur. Le guide ne confirme ni la compatibilité ni les stocks en temps réel."},"de":{"label":"Ersatzteilvergleich: Leitfaden zur manuellen Prüfung","description":"Prüfen Sie die Teileidentifikation und schriftliche Lieferantennachweise. Der Leitfaden bestätigt weder Kompatibilität noch Live-Bestände."}};
const partsURL=l=>'https://ziontechgroup.com/zion-ai-spare-parts-matcher/'+suffix(l)+'#guide';
function checkPartsStatic(pages=files){
 for(const [lang,l] of Object.entries(data)){
  const html=pages[suffix(l)||'index.html'];
  const net=html.match(/<section class="net"[\s\S]*?<\/section>/)[0];
  const card=net.match(/<div class="card"><h3><a id="spare-verification-link" href="([^"]+)" hreflang="([^"]+)">([^<]+)<\/a><\/h3><p>([^<]+)<\/p><\/div>/);
  assert.ok(card,lang);
  assert.deepEqual(card.slice(1),[partsURL(l),lang,partsContracts[lang].label,partsContracts[lang].description],lang);
  assert.equal((html.match(/id="spare-verification-link"/g)||[]).length,1,lang);
  assert.equal([...net.matchAll(/<div class="card">/g)].length,6,lang);
 }
 console.log('Five native spare verification cards, six original card positions preserved');
}
checkPartsStatic();
const wrongOverview=files['index-pt-br.html'].replace('https://ziontechgroup.com/zion-ai-spare-parts-matcher/index-pt-br.html#guide','https://ziontechgroup.com/pt/zion-ai-spare-parts-matcher/');
assert.notEqual(wrongOverview,files['index-pt-br.html']);
assert.throws(()=>checkPartsStatic({...files,'index-pt-br.html':wrongOverview}));
const unsupportedClaim=files['index.html'].replace(partsContracts.en.description,'Part-number compatibility and availability intelligence.');
assert.notEqual(unsupportedClaim,files['index.html']);
assert.throws(()=>checkPartsStatic({...files,'index.html':unsupportedClaim}));
console.log('Two negative parts-link/capability mutations rejected');
const slaContracts={
  "en": {
    "href": "https://ziontechgroup.com/sla-risk-forecaster/#workload-calculator",
    "label": "SLA Risk Forecaster: illustrative workload check",
    "description": "Compare estimated ticket hours with one eight-hour shift per technician. A local planning heuristic, not live monitoring, an alert or a credit calculation."
  },
  "pt-BR": {
    "href": "https://ziontechgroup.com/sla-risk-forecaster/index-pt-br.html#workload-calculator",
    "label": "Indicador de risco de SLA: verificação ilustrativa de carga de trabalho",
    "description": "Compare as horas estimadas dos chamados com um turno de oito horas por técnico. É uma estimativa local de planejamento, não monitoramento em tempo real, alerta nem cálculo de créditos."
  },
  "es": {
    "href": "https://ziontechgroup.com/sla-risk-forecaster/index-es.html#workload-calculator",
    "label": "Indicador de riesgo de SLA: comprobación ilustrativa de la carga de trabajo",
    "description": "Compare las horas estimadas de las incidencias con un turno de ocho horas por técnico. Es una heurística local de planificación, no monitorización en tiempo real, alerta ni cálculo de créditos."
  },
  "fr": {
    "href": "https://ziontechgroup.com/sla-risk-forecaster/index-fr.html#workload-calculator",
    "label": "Indicateur de risque SLA : estimation illustrative de la charge de travail",
    "description": "Comparez les heures estimées pour les tickets à une journée de huit heures par technicien. Il s’agit d’une aide locale à la planification, et non d’un suivi en temps réel, d’une alerte ou d’un calcul d’avoirs."
  },
  "de": {
    "href": "https://ziontechgroup.com/sla-risk-forecaster/index-de.html#workload-calculator",
    "label": "SLA-Risikoindikator: beispielhafter Auslastungscheck",
    "description": "Vergleichen Sie die geschätzten Ticketstunden mit einer Acht-Stunden-Schicht je Fachkraft. Dies ist eine lokale Planungshilfe, keine Live-Überwachung, Warnung oder Gutschriftberechnung."
  }
};
function checkSlaStatic(pages=files){
 for(const [lang,l] of Object.entries(data)){
  const html=pages[suffix(l)||'index.html'], v=slaContracts[lang];
  const net=html.match(/<section class="net"[\s\S]*?<\/section>/)[0];
  const cards=[...net.matchAll(/<div class="card">[\s\S]*?<\/div>/g)].map(x=>x[0]);
  assert.equal(cards.length,6,lang);
  assert.equal(cards[2],'<div class="card"><h3><a id="sla-workload-link" href="'+v.href+'" hreflang="'+lang+'">'+v.label+'</a></h3><p>'+v.description+'</p></div>',lang);
  assert.equal((html.match(/\bid="sla-workload-link"/g)||[]).length,1,lang);
  assert.ok(!net.includes('zion-ai-sla-breach-sentinel'),lang);
 }
}
checkSlaStatic();
const wrongSla=files['index-fr.html'].replace(slaContracts.fr.href,slaContracts.en.href);
assert.notEqual(wrongSla,files['index-fr.html']);
assert.throws(()=>checkSlaStatic({...files,'index-fr.html':wrongSla}));
const oldSlaClaim=files['index.html'].replace(slaContracts.en.description,'SLA monitoring, breach early-warning and credit calculation.');
assert.notEqual(oldSlaClaim,files['index.html']);
assert.throws(()=>checkSlaStatic({...files,'index.html':oldSlaClaim}));
console.log('Five native SLA workload cards, stale URL and claim mutations rejected');
const dispatchContracts={
  "en": {
    "href": "https://ziontechgroup.com/smart-dispatch-optimizer/#dispatch-example",
    "label": "Field visit planning: manual qualification review",
    "description": "Compare documented certification and written availability for a proposed visit. A read-only guide, not automatic routing, booking or dispatch."
  },
  "pt-BR": {
    "href": "https://ziontechgroup.com/smart-dispatch-optimizer/index-pt-br.html#dispatch-example",
    "label": "Planejamento da visita: revisão manual da qualificação",
    "description": "Compare a certificação documentada e a disponibilidade por escrito para uma visita proposta. Guia de consulta, sem roteamento automático, reserva ou envio de técnicos."
  },
  "es": {
    "href": "https://ziontechgroup.com/smart-dispatch-optimizer/index-es.html#dispatch-example",
    "label": "Planificación de la visita: revisión manual de cualificaciones",
    "description": "Compare la certificación documentada y la disponibilidad por escrito para una visita propuesta. Guía de solo lectura, sin rutas automáticas, reservas ni envío de técnicos."
  },
  "fr": {
    "href": "https://ziontechgroup.com/smart-dispatch-optimizer/index-fr.html#dispatch-example",
    "label": "Planification de l’intervention : vérification manuelle des qualifications",
    "description": "Comparez la certification documentée et la disponibilité confirmée par écrit pour une intervention proposée. Guide en lecture seule, sans itinéraire automatique, réservation ni envoi de techniciens."
  },
  "de": {
    "href": "https://ziontechgroup.com/smart-dispatch-optimizer/index-de.html#dispatch-example",
    "label": "Einsatzplanung: manuelle Prüfung der Qualifikation",
    "description": "Vergleichen Sie dokumentierte Zertifizierung und schriftlich bestätigte Verfügbarkeit für einen geplanten Einsatz. Ein Leitfaden zum Lesen, ohne automatische Routenplanung, Buchung oder Entsendung."
  }
};
function checkDispatchStatic(pages=files){
 for(const [lang,l] of Object.entries(data)){
  const html=pages[suffix(l)||'index.html'], v=dispatchContracts[lang];
  const net=html.match(/<section class="net"[\s\S]*?<\/section>/)[0];
  const cards=[...net.matchAll(/<div class="card">[\s\S]*?<\/div>/g)].map(x=>x[0]);
  assert.equal(cards.length,6,lang);
  assert.equal(cards[1],'<div class="card"><h3><a id="dispatch-guide-link" href="'+v.href+'" hreflang="'+lang+'">'+v.label+'</a></h3><p>'+v.description+'</p></div>',lang);
  assert.equal((html.match(/\bid="dispatch-guide-link"/g)||[]).length,1,lang);
  assert.ok(!net.includes('zion-ai-field-dispatch/'),lang);
 }
}
checkDispatchStatic();
const rackContracts={
  "en": [
    "The authorized site contact has confirmed access to the specific rack or equipment, any required escort, the visit window and its time zone in writing.",
    "Fictional example: remote support confirms the server responds and building entry is confirmed, but access to the specific rack is not authorized. Leave the access check unchecked; record the owner and next update time. Marking a box does not authorize a visit or replace written client acceptance, the matching purchase order or Zion’s separate release.",
    "Fictional rack access evidence: distinguish building entry from rack authorization"
  ],
  "pt-BR": [
    "O contato autorizado do local confirmou por escrito o acesso ao rack ou equipamento específico, eventual acompanhante, a janela da visita e o fuso horário.",
    "Exemplo fictício: o suporte remoto confirma que o servidor responde e a entrada no prédio está confirmada, mas o acesso ao rack específico não foi autorizado. Deixe o item de acesso desmarcado; registre o responsável e o horário da próxima atualização. Marcar uma caixa não autoriza a visita nem substitui o aceite escrito do cliente, o pedido de compra correspondente ou a liberação separada da Zion.",
    "Exemplo fictício: diferencie a entrada no prédio da autorização para o rack"
  ],
  "es": [
    "El contacto autorizado del sitio confirmó por escrito el acceso al rack o equipo específico, el acompañamiento necesario, la ventana de visita y su zona horaria.",
    "Ejemplo ficticio: el soporte remoto confirma que el servidor responde y la entrada al edificio está confirmada, pero no se ha autorizado el acceso al rack concreto. Deje sin marcar el punto de acceso; anote el responsable y la hora de la próxima actualización. Marcar una casilla no autoriza la visita ni sustituye la aceptación escrita del cliente, la orden de compra correspondiente o la autorización independiente de Zion.",
    "Ejemplo ficticio: distinga la entrada al edificio de la autorización para el rack"
  ],
  "fr": [
    "Le contact habilité du site a confirmé par écrit l’accès à la baie ou au matériel concerné, l’éventuel accompagnement, le créneau d’intervention et son fuseau horaire.",
    "Exemple fictif : l’assistance à distance confirme que le serveur répond et l’entrée dans le bâtiment est confirmée, mais l’accès à la baie concernée n’est pas autorisé. Laissez la case d’accès décochée ; consignez le responsable et l’heure de la prochaine mise à jour. Cocher une case ne vaut pas autorisation et ne remplace ni l’accord écrit du client, ni le bon de commande correspondant, ni l’autorisation distincte de Zion.",
    "Exemple fictif : distinguer l’entrée dans le bâtiment de l’autorisation d’accès à la baie"
  ],
  "de": [
    "Die zuständige Ansprechperson am Standort hat den Zugang zum konkreten Rack oder Gerät, eine etwaig erforderliche Begleitung, das Einsatzfenster und dessen Zeitzone schriftlich bestätigt.",
    "Fiktives Beispiel: Der Fernsupport bestätigt, dass der Server antwortet, und der Gebäudezutritt ist bestätigt, der Zugang zum konkreten Rack ist jedoch nicht freigegeben. Lassen Sie das Zugangsfeld unmarkiert; halten Sie die zuständige Person und den Zeitpunkt der nächsten Rückmeldung fest. Das Ankreuzen ist keine Genehmigung und ersetzt weder die schriftliche Zustimmung des Kunden noch die zugehörige Bestellung oder die separate Freigabe durch Zion.",
    "Fiktives Beispiel: Gebäudezutritt und Rackfreigabe unterscheiden"
  ]
};
function checkRack(pages=files){
 for(const [lang,l] of Object.entries(data)){
  const html=pages[suffix(l)||'index.html'], contract=rackContracts[lang];
  const textEsc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const href=network+'field-visit-handoff-2026'+(l.route?'-'+l.route:'')+'.html#rack-access-evidence';
  assert.ok(html.includes('<label><input type="checkbox">'+textEsc(contract[0])+'</label>'),lang);
  assert.ok(html.includes('<p id="rack-access-note">'+textEsc(contract[1])+'</p>'),lang);
  assert.ok(html.includes('<a id="rack-access-example" href="'+href+'" hreflang="'+lang+'" aria-describedby="rack-access-note">'+textEsc(contract[2])+'</a>'),lang);
 }
}
checkRack();
assert.throws(()=>checkRack({...files,'index.html':files['index.html'].replace('specific rack or equipment','building')}));
assert.throws(()=>checkRack({...files,'index-fr.html':files['index-fr.html'].replace('field-visit-handoff-2026-fr.html#rack-access-evidence','field-visit-handoff-2026.html#rack-access-evidence')}));
assert.throws(()=>checkRack({...files,'index.html':files['index.html'].replace('id="rack-access-note"','id="removed-note"')}));
console.log('Five localized access contracts; three unsafe mutations rejected');
const wrongDispatch=files['index-fr.html'].replace(dispatchContracts.fr.href,dispatchContracts.en.href);
assert.notEqual(wrongDispatch,files['index-fr.html']);
assert.throws(()=>checkDispatchStatic({...files,'index-fr.html':wrongDispatch}));
const oldDispatchClaim=files['index.html'].replace(dispatchContracts.en.description,'AI planner for field-engineer dispatch: skills, SLA windows, routing.');
assert.notEqual(oldDispatchClaim,files['index.html']);
assert.throws(()=>checkDispatchStatic({...files,'index.html':oldDispatchClaim}));
console.log('Five native dispatch-guide cards, stale URL and claim mutations rejected');
async function check(){
 const {chromium}=require('playwright');
 const browser=await chromium.launch();
 try{
  for(const width of [390,1366]) for(const [lang,l] of Object.entries(data)){
   const guide=network+'app-network-operations-evidence-checklist-2026'+(l.route?'-'+l.route:'')+'.html#before-work';
   const discoveryPaths={en:'/en/discovery/','pt-BR':'/discovery/',es:'/es/discovery/',fr:'/fr/discovery/',de:'/de/discovery/'};
   assert.deepEqual(Object.keys(discoveryPaths).sort(),Object.keys(data).sort());
   const discovery='https://ziontechgroup.com'+discoveryPaths[lang];
   const evidence='https://ziontechgroup.com/'+(lang==='en'?'':l.directory+'/')+'apps/field-service-evidence-guide.html';
   const report=network+'field-service-completion-pack-2026'+(l.route?'-'+l.route:'')+'.html#representative-test';
   const serial=network+'field-visit-handoff-2026'+(l.route?'-'+l.route:'')+'.html#replacement-serial-mismatch';
   const rack=serial.replace('#replacement-serial-mismatch','#rack-access-evidence');
   const directory=network+'directory-'+l.directory+'.html';
   const url=base+suffix(l);
   const plans=expectedPlans[lang];
   const warranty=warrantyContracts[lang], warrantyDoc=warranty.href.split('#')[0];
   const sla=slaContracts[lang], slaDoc=sla.href.split('#')[0], slaVisits=[];
   const dispatch=dispatchContracts[lang], dispatchDoc=dispatch.href.split('#')[0], dispatchVisits=[];
   const page=await browser.newPage({viewport:{width,height:768}});
   await page.route('**/*',r=>{
    const u=r.request().url();
    if(u.startsWith(base)){
     const file=files[u.slice(base.length)||'index.html'];
     if(file)return r.fulfill({contentType:'text/html; charset=utf-8',body:file});
    }
    if(u===dispatchDoc&&r.request().method()==='GET'){
     dispatchVisits.push(['GET',u]);
     return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+u+'"></head><main><h2 id="dispatch-example" tabindex="-1">Fictional qualification and availability fixture</h2><p>Proximity is not qualification; no booking or dispatch.</p><a id="replacement-visit-link" href="'+url+'#visit-checklist" hreflang="'+lang+'">Review replacement visit checklist</a></main></html>'});
    }
    if(u===slaDoc&&r.request().method()==='GET'){
     slaVisits.push(['GET',u]);
     return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+u+'"></head><main><h2 id="workload-calculator" tabindex="-1">Illustrative workload fixture</h2><input id="o" type="number" value="45"><input id="t" type="number" value="6"><input id="r" type="number" value="5"><button id="forecast" type="button">Forecast</button><div id="out" role="status"></div></main></html>'});
    }
    if(u===partsURL(l).split('#')[0])return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+u+'"></head><main id="guide" tabindex="-1"><h1>Read-only spare verification fixture</h1></main></html>'});
    if(u===warrantyDoc)return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+warrantyDoc+'"></head><main><h2 id="warranty-example" tabindex="-1">Warranty evidence fixture</h2></main></html>'});
    if(u===plans.href)return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+plans.lang+'"><link rel="canonical" href="'+plans.href+'"><main><h1>Plans fixture</h1></main></html>'});
    if(u===serial.split('#')[0])return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><section id="replacement-serial-mismatch" tabindex="-1"><h1>Serial mismatch fixture</h1></section><section id="rack-access-evidence" tabindex="-1"><h2>Rack access fixture</h2><p>Remote check and building entry do not authorize rack access.</p></section></main></html>'});
    if(u===report.split('#')[0])return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><section id="representative-test" tabindex="-1"><h1>Report fixture</h1></section></main></html>'});
    if(u===guide.split('#')[0]||u===directory||u===evidence||u===discovery)return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><h1 id="before-work">Local fixture</h1></main></html>'});
    return r.abort();
   });
   assert.equal((await page.goto(url+'#visit-checklist')).status(),200);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('header .sub').innerText(),l.copy.intro);
   assert.equal(await page.locator('meta[name=description]').getAttribute('content'),l.copy.intro);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),url);
   assert.equal(await page.locator('nav [aria-current=page]').getAttribute('hreflang'),lang);
   const slaLink=page.locator('#sla-workload-link');
   assert.equal(await slaLink.count(),1);
   assert.equal(await slaLink.getAttribute('href'),sla.href);
   assert.equal(await slaLink.getAttribute('hreflang'),lang);
   assert.equal(await slaLink.innerText(),sla.label);
   assert.equal(await page.locator('.net .card').nth(2).locator('p').innerText(),sla.description);
   assert.equal(await page.locator('.net .card').nth(2).locator('a').getAttribute('id'),'sla-workload-link');
   const parts=page.locator('#spare-verification-link');
   assert.equal(await parts.count(),1);
   assert.equal(await parts.getAttribute('href'),partsURL(l));
   assert.equal(await parts.getAttribute('hreflang'),lang);
   assert.equal(await parts.innerText(),partsContracts[lang].label);
   assert.equal(await page.locator('.net .card').nth(3).locator('p').innerText(),partsContracts[lang].description);
   assert.equal(await page.locator('.net .card').nth(3).locator('a').getAttribute('id'),'spare-verification-link');
   assert.equal(await page.locator('.net a[href="https://ziontechgroup.com/zion-ai-field-dispatch/"]').count(),0);
   assert.equal(await page.locator('.net a[href*="smart-dispatch-optimizer"]').count(),1);
   const dispatchLink=page.locator('#dispatch-guide-link');
   assert.equal(await dispatchLink.getAttribute('href'),dispatch.href);
   assert.equal(await dispatchLink.getAttribute('hreflang'),lang);
   assert.equal(await dispatchLink.innerText(),dispatch.label);
   assert.equal(await page.locator('.net .card').nth(1).locator('p').innerText(),dispatch.description);
   assert.equal(await page.locator('.net .card').nth(1).locator('a').getAttribute('id'),'dispatch-guide-link');
   const labels=await page.locator('.checklist label').allTextContents();
   assert.deepEqual(labels,Array.from({length:8},(_,i)=>l.copy['c'+(i+1)]));
   assert.deepEqual(await page.locator('fieldset legend').allTextContents(),[l.copy.group1,l.copy.group2,l.copy.group3]);
   assert.equal(await page.locator('form, script, textarea, select, input:not([type=checkbox])').count(),0);
   assert.equal(await page.evaluate(()=> document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
   const ctas=['header .cta:first-of-type','.net .card:last-of-type h3 a','footer a:last-of-type'];
   assert.equal(await page.locator('a[href="'+discovery+'"]').count(),3);
   for(const selector of ctas){
    const link=page.locator(selector);
    assert.equal(await link.getAttribute('href'),discovery);
    assert.equal(await link.innerText(),selector.startsWith('header')?l.copy.discovery:l.copy.discoveryFull);
    assert.equal(await link.getAttribute('hreflang'),lang==='pt-BR'?null:lang);
   }
   const plansLink=page.locator('header .cta.alt');
   assert.equal(await plansLink.getAttribute('href'),plans.href);
   assert.equal(await plansLink.innerText(),plans.label);
   assert.equal(await plansLink.getAttribute('hreflang'),plans.hreflang);
   await page.waitForFunction(()=>document.activeElement?.id==='visit-checklist',undefined,{timeout:5000});
   for(const [i,box] of (await page.getByRole('checkbox').all()).entries()){
    assert.equal(await box.isChecked(),false);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('input:focus').count(),1);
    assert.equal(await page.locator('input:focus').evaluate(e=>[...e.ownerDocument.querySelectorAll('input')].indexOf(e)),i);
    await page.keyboard.press('Space');
    assert.equal(await box.isChecked(),true);
    await page.keyboard.press('Space');
    assert.equal(await box.isChecked(),false);
   }
   await page.emulateMedia({media:'print'});
   assert.equal(await page.locator('.languages').isVisible(),false);
   assert.equal(await page.locator('.checklist').isVisible(),true);
   await page.emulateMedia({media:'screen'});
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('href'),guide);
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('href'),directory);
   const evidenceLink = page.locator('a[href="'+evidence+'"]');
   assert.equal(await evidenceLink.count(),1);
   assert.equal(await evidenceLink.innerText(),l.copy.oldGuide);
   assert.equal(await evidenceLink.getAttribute('hreflang'),lang);
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('href'),evidence);
   const reportLink=page.locator('#report-example');
   assert.equal(await reportLink.innerText(),l.copy.reportExample);
   assert.equal(await reportLink.getAttribute('hreflang'),lang);
   assert.deepEqual(await page.locator('.checklist a').evaluateAll(links=>links.map(a=>a.href)),[guide,directory,evidence,report,serial,warranty.href,rack]);
   await page.keyboard.press('Tab');
   assert.equal(await page.locator('#report-example:focus').count(),1);
   await page.keyboard.press('Shift+Tab');
   assert.equal(await page.locator(':focus').getAttribute('href'),evidence);
   await page.keyboard.press('Shift+Tab');
   assert.equal(await page.locator(':focus').getAttribute('href'),directory);
   await Promise.all([page.waitForURL(directory),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goBack();
   await page.locator('#localized-evidence').press('Enter');
   await page.waitForURL(guide);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goBack();
   await evidenceLink.press('Enter');
   await page.waitForURL(evidence);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goBack();
   await evidenceLink.press('Tab');
   assert.equal(await page.locator('#report-example:focus').count(),1);
   await Promise.all([page.waitForURL(report),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='representative-test',undefined,{timeout:5000});
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goBack();
   await reportLink.press('Tab');
   const serialLink=page.locator('#serial-mismatch-example:focus');
   assert.equal(await serialLink.getAttribute('href'),serial);
   assert.equal(await serialLink.getAttribute('hreflang'),lang);
   assert.equal(await serialLink.innerText(),l.copy.serialExample);
   await Promise.all([page.waitForURL(serial),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='replacement-serial-mismatch',undefined,{timeout:5000});
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   console.log(lang+' '+width+'px: same-language serial mismatch example and native section focus passed');
   await page.goBack();
   await page.locator('#serial-mismatch-example').press('Tab');
   const warrantyLink=page.locator('#warranty-evidence-example:focus');
   assert.equal(await warrantyLink.count(),1);
   assert.equal(await warrantyLink.getAttribute('href'),warranty.href);
   assert.equal(await warrantyLink.getAttribute('hreflang'),lang);
   assert.equal(await warrantyLink.innerText(),warranty.label);
   await Promise.all([page.waitForURL(warranty.href),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='warranty-example',undefined,{timeout:5000});
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),warrantyDoc);
   console.log(lang+' '+width+'px: same-language warranty evidence Tab/Enter and native section focus fixture OK');
   await page.goBack();
   await page.locator('#warranty-evidence-example').press('Tab');
   const rackLink=page.locator('#rack-access-example:focus');
   assert.equal(await rackLink.count(),1);
   assert.equal(await rackLink.getAttribute('href'),rack);
   assert.equal(await rackLink.getAttribute('hreflang'),lang);
   assert.equal(await rackLink.getAttribute('aria-describedby'),'rack-access-note');
   assert.equal(await page.locator('#rack-access-note').innerText(),rackContracts[lang][1]);
   assert.equal(await rackLink.innerText(),rackContracts[lang][2]);
   assert.equal(await rackLink.evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
   await Promise.all([page.waitForURL(rack),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='rack-access-evidence');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('#rack-access-evidence input,#rack-access-evidence button,#rack-access-evidence form').count(),0);
   await page.goBack();
   assert.equal(await page.locator('input:checked').count(),0);
   assert.equal(await page.locator('input[type=checkbox]').count(),8);
   console.log(lang+' '+width+'px: rack authorization evidence keyboard/Back, eight untouched checks');
   for(const [locale,v] of Object.entries(data)){
    assert.equal(await page.locator('nav [hreflang="'+locale+'"]').evaluate(e=>e.href),base+suffix(v));
    assert.equal(await page.locator('link[rel=alternate][hreflang="'+locale+'"]').getAttribute('href'),base+suffix(v));
   }
   for(const selector of ctas){
    await Promise.all([page.waitForURL(discovery),page.locator(selector).press('Enter')]);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    await page.goBack();
   }
   await page.locator('header .cta:first-of-type').focus();
   await page.keyboard.press('Tab');
   assert.equal(await plansLink.evaluate(e=>e===document.activeElement),true);
   await Promise.all([page.waitForURL(plans.href),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),plans.lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),plans.href);
   await page.goBack();
   console.log(lang+' '+width+'px: Plans Tab/Enter and destination language fixture OK');
   await page.goto(url+'#visit-checklist');
   await page.waitForFunction(()=>document.activeElement?.id==='visit-checklist');
   for(let i=0;i<8;i++){
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('input:focus').evaluate(e=>[...document.querySelectorAll('input')].indexOf(e)),i);
   }
   const priorLinks=[guide,directory,evidence,report,serial,warranty.href,rack,'https://ziontechgroup.com/',dispatch.href,sla.href];
   for(const target of priorLinks){
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('href'),target);
   }
   await page.keyboard.press('Tab');
   assert.equal(await page.locator('#spare-verification-link:focus').count(),1);
   assert.equal(await page.locator('#spare-verification-link:focus').evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
   await Promise.all([page.waitForURL(partsURL(l)),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='guide');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),partsURL(l).split('#')[0]);
   assert.equal(await page.locator('form,input,select,textarea,script').count(),0);
   await page.goBack();
   assert.equal(page.url(),url+'#visit-checklist');
   assert.deepEqual(await page.locator('.checklist label').allTextContents(),labels);
   assert.equal(await page.locator('input:checked').count(),0);
   console.log(lang+' '+width+'px: native spare verification keyboard and Back, eight untouched checks');
   await page.locator('.net .card').nth(1).locator('a').press('Tab');
   assert.equal(await page.locator('#sla-workload-link:focus').count(),1);
   assert.equal(await slaLink.evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
   await Promise.all([page.waitForURL(sla.href),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='workload-calculator');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),slaDoc);
   assert.deepEqual(await Promise.all(['o','t','r'].map(id=>page.locator('#'+id).inputValue())),['45','6','5']);
   assert.equal(await page.locator('#out').innerText(),'');
   assert.equal(await page.locator('form').count(),0);
   assert.deepEqual(slaVisits,[['GET',slaDoc]]);
   await page.goBack();
   assert.equal(page.url(),url+'#visit-checklist');
   assert.deepEqual(await page.locator('.checklist label').allTextContents(),labels);
   assert.equal(await page.locator('input:checked').count(),0);
   assert.equal(await page.locator('.net .card').count(),6);
   console.log(lang+' '+width+'px: native SLA workload keyboard/Back, blank result and eight untouched checks');
   await page.locator('.net .card').first().locator('a').press('Tab');
   assert.equal(await page.locator('#dispatch-guide-link:focus').count(),1);
   assert.equal(await dispatchLink.evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
   await Promise.all([page.waitForURL(dispatch.href),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='dispatch-example');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),dispatchDoc);
   assert.equal(await page.locator('form,input,button,select,textarea,script').count(),0);
   assert.equal(await page.locator('#replacement-visit-link').getAttribute('href'),url+'#visit-checklist');
   assert.equal(await page.locator('#replacement-visit-link').getAttribute('hreflang'),lang);
   assert.deepEqual(dispatchVisits,[['GET',dispatchDoc]]);
   await page.goBack();
   assert.equal(page.url(),url+'#visit-checklist');
   assert.deepEqual(await page.locator('.checklist label').allTextContents(),labels);
   assert.equal(await page.locator('input:checked').count(),0);
   assert.equal(await page.locator('.net .card').count(),6);
   console.log(lang+' '+width+'px: native dispatch qualification guide and reciprocal link, eight untouched checks');
   console.log(lang+' '+width+'px: 8 native toggles, preserved CTAs, print view, field links, focused local report example and 3 Discovery CTAs OK');
   await page.close();
  }
 }finally{await browser.close();}
}
if(!process.argv.includes('--static-only'))check().catch(e=>{console.error(e);process.exitCode=1;});
