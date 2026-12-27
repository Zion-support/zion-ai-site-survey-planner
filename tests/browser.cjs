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
   const directory=network+'directory-'+l.directory+'.html';
   const url=base+suffix(l);
   const plans=expectedPlans[lang];
   const page=await browser.newPage({viewport:{width,height:768}});
   await page.route('**/*',r=>{
    const u=r.request().url();
    if(u.startsWith(base)){
     const file=files[u.slice(base.length)||'index.html'];
     if(file)return r.fulfill({contentType:'text/html; charset=utf-8',body:file});
    }
    if(u===plans.href)return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+plans.lang+'"><link rel="canonical" href="'+plans.href+'"><main><h1>Plans fixture</h1></main></html>'});
    if(u===serial.split('#')[0])return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><section id="replacement-serial-mismatch" tabindex="-1"><h1>Serial mismatch fixture</h1></section></main></html>'});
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
   const overviewPrefix=lang==='en'?'':l.directory+'/';
   for(const [slug,label] of [['zion-ai-sla-breach-sentinel',l.overviews.sla],['zion-ai-spare-parts-matcher',l.overviews.parts]]){
    const target='https://ziontechgroup.com/'+overviewPrefix+slug+'/';
    const a=page.locator('.net a[href="'+target+'"]');
    assert.equal(await a.count(),1);
    assert.equal(await a.innerText(),label);
    assert.equal(await a.getAttribute('hreflang'),lang==='en'?null:lang);
   }
   assert.equal(await page.locator('.net a[href="https://ziontechgroup.com/zion-ai-field-dispatch/"]').count(),1);
   assert.equal(await page.locator('.net a[href*="smart-dispatch-optimizer"]').count(),0);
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
   assert.deepEqual(await page.locator('.checklist a').evaluateAll(links=>links.map(a=>a.href)),[guide,directory,evidence,report,serial]);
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
   console.log(lang+' '+width+'px: 8 native toggles, preserved CTAs, print view, field links, focused local report example and 3 Discovery CTAs OK');
   await page.close();
  }
 }finally{await browser.close();}
}
if(!process.argv.includes('--static-only'))check().catch(e=>{console.error(e);process.exitCode=1;});
