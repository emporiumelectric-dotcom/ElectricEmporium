/* Readable catalogue sections, with support for older plain-text Spec values.
   Lighting products: the shop's replacement guarantee as a highlight, and pipe-separated
   specs ("Power 18 W | Colour Cool White | Round") as a bulleted feature list. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ProductContent=api;})(globalThis,function(){
  const GUARANTEE='2-year replacement guarantee';
  const GUARANTEE_CATEGORIES=['lighting'];
  // Labels a pipe item may start with, longest first so "Colour options" wins over "Colour".
  const LABELS=[['High-voltage protection'],['Surge protection'],['Colour options'],['Power factor'],['Beam angle'],['Equivalent','Equivalent to'],['LED chip'],['LED life','Life'],['Cat. no.','Catalogue no.'],['Model:','Model'],['Cut-out'],['Diameter'],['Diffuser'],['Mounting'],['Material'],['Efficacy'],['Reflector'],['Charging'],['Colours','Colour'],['Colour'],['Housing'],['Battery'],['Backup'],['Weight'],['Length'],['Driver'],['Lumen','Light output'],['Power'],['Shape'],['Modes'],['Input'],['Range'],['Surge','Surge protection'],['Beam','Beam angle'],['Body'],['Life'],['CRI'],['Cap'],['PF','Power factor']]
    .sort((a,b)=>b[0].length-a[0].length);
  const WARRANTY=/^(?:warranty\b|\d+[- ](?:year|month)s? warranty$)/i;
  const tidy=text=>text.replace(/^PC$/,'Polycarbonate (PC)').replace(/\(WW\/NW\/CW\)/g,'(warm, neutral and cool white)').replace(/\bWW\/NW\/CW\b/g,'warm, neutral and cool white');
  function pipeItems(value){
    const items=[];
    for(const raw of String(value||'').split('|')){
      const text=raw.trim();if(!text||WARRANTY.test(text))continue; // the shop guarantee replaces brand warranty lines
      const hit=LABELS.find(([key])=>text.toLowerCase().startsWith(key.toLowerCase())&&(text.length===key.length||/[\s:]/.test(text[key.length])||key.endsWith(':')));
      if(hit){const rest=text.slice(hit[0].length).replace(/^\s*:?\s*/,'');if(rest&&!(hit[0]==='Power'&&!/^\d/.test(rest))){items.push({label:hit[1]||hit[0].replace(/:$/,''),text:tidy(rest)});continue;}}
      if(/^\d+(?:\.\d+)?\s*lm\/W$/i.test(text)){items.push({label:'Efficacy',text});continue;}
      if(/^IP\d{2}$/i.test(text)){items.push({label:'Protection rating',text});continue;}
      if(/^(?:Round|Square|Linear)$/i.test(text)){items.push({label:'Shape',text});continue;}
      items.push({label:'',text:tidy(text)});
    }
    return items;
  }
  const isPipe=value=>/\s\|\s/.test(String(value||''))&&!/\n/.test(String(value||'').trim());
  function parse(value){
    const result={description:[],features:[],specs:[]};let section='description';
    const structured=/^Technical specifications\s*$/im.test(value||'');
    for(const raw of String(value||'').split('\n')){
      const line=raw.trim();if(!line)continue;
      if(structured&&/^(Description|Features|Technical specifications)$/i.test(line)){section=/^Features$/i.test(line)?'features':/^Technical/i.test(line)?'specs':'description';continue;}
      if(section==='features'){const text=line.replace(/^•\s*/,''),at=text.indexOf(' — ');result.features.push({title:at<0?text:text.slice(0,at),text:at<0?'':text.slice(at+3)});}
      else if(section==='specs'){const at=line.indexOf(':');if(at>0)result.specs.push([line.slice(0,at).trim(),line.slice(at+1).trim()]);else result.description.push(line);}
      else result.description.push(line);
    }
    return result;
  }
  // Highlights view: used for categories that show the shop guarantee (lighting for now).
  function highlights(value){
    if(isPipe(value))return pipeItems(value);
    const data=parse(value),items=[];
    data.description.forEach(text=>{if(!WARRANTY.test(text))items.push({label:'',text});});
    data.features.forEach(f=>items.push(f.text?{label:f.title,text:f.text}:{label:'',text:f.title}));
    data.specs.forEach(([k,v])=>{if(!/warranty/i.test(k))items.push({label:k,text:v});});
    return items;
  }
  const ICONS={
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    check:'<path d="M20 6 9 17l-5-5"/>',
    bolt:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    bulb:'<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>',
    clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    guard:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    drop:'<path d="M12 2.7 6.3 8.3a8 8 0 1 0 11.4 0z"/>',
    beam:'<path d="M12 3v4M5 21l7-14 7 14"/>',
    ruler:'<path d="M21.3 8.7 8.7 21.3a1 1 0 0 1-1.4 0l-4.6-4.6a1 1 0 0 1 0-1.4L15.3 2.7a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4z"/><path d="m7.5 10.5 2 2M10.5 7.5l2 2M13.5 4.5l2 2M4.5 13.5l2 2"/>',
    leaf:'<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>',
    layers:'<path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    chip:'<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    gauge:'<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>',
    circle:'<circle cx="12" cy="12" r="9"/>',
    square:'<rect x="4" y="4" width="16" height="16" rx="1"/>',
    palette:'<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c1 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7H16a6 6 0 0 0 6-6c0-4.4-4.5-8.4-10-8.4z"/>',
    battery:'<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2M6 11v2M10 11v2"/>',
    tag:'<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1"/>',
    plug:'<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a6 6 0 0 1-12 0V8z"/>',
    home:'<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-6h6v6"/>',
    star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3L5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'};
  // Best-fitting icon for a feature or detail, by its label and words.
  const ICON_RULES=[[/surge|high-voltage|protection up to/i,'guard'],[/\bip\d\d|waterproof|weather|water resistant|anti-fog/i,'drop'],[/colour change|cct|3-in-1|tunable|switchable|colour options/i,'palette'],
    [/remote|app\b|bluetooth|voice/i,'phone'],[/dimmable/i,'sliders'],[/saving|mercury|uv\/ir|eco/i,'leaf'],[/life|hours/i,'clock'],[/beam|spot|swivel|track/i,'beam'],[/led chip|bridgelux|epistar|osram|\bsmd\b|\bcob\b/i,'chip'],
    [/\bcri\b/i,'eye'],[/power factor|efficacy|lm\/w/i,'gauge'],[/lumen|light output/i,'bulb'],[/material|polycarbonate|aluminium|die.?cast|abs|copper|housing|diffuser|lens/i,'layers'],
    [/round|oval/i,'circle'],[/square|module/i,'square'],[/body|reflector|finish|white|black|grey|gold/i,'circle'],[/battery|backup|rechargeable|charg/i,'battery'],
    [/input|\bv ac\b|230 ?v|220|cap\b|b22|e27|driver/i,'plug'],[/mount|recess|surface|wall|ceiling|indoor|outdoor|garden|residential|commercial/i,'home'],[/model|cat\. ?no|range/i,'tag'],
    [/power|\bw\b/i,'bolt'],[/length|diameter|cut-out|size|weight/i,'ruler'],[/colour|warm|cool|neutral|daylight/i,'sun']];
  const iconFor=item=>{const text=(item.label+' '+item.text);for(const [re,name] of ICON_RULES)if(re.test(item.label)&&item.label)return name;for(const [re,name] of ICON_RULES)if(re.test(text))return name;return 'star';};
  // Selling points for the top tiles, most important to a buyer first. Each rule: test, then tile title + caption.
  const cap=t=>t.replace(/^./,c=>c.toUpperCase());
  const SELLING=[
    {test:x=>/3-colour|3-in-1|colour change|switchable|warm, neutral and cool/i.test(x.text)&&(!x.label||/colour/i.test(x.label)),icon:'palette',
     tile:x=>/switch/i.test(x.text)&&!/switchable/i.test(x.text)?['3-in-1 colour change','Warm, neutral and cool white from your wall switch']:/switchable/i.test(x.text)?['3 light colours',x.text.replace(/switchable\s*/i,'').replace(/\//g,', ')]:['3 light colours','Warm, neutral and cool white']},
    {test:x=>/remote|app\b|bluetooth|voice/i.test(x.text)&&!/option/i.test(x.text),icon:'phone',tile:x=>['Remote & app control',cap(x.text.replace(/^bluetooth;\s*/i,'').replace(' + ',' and '))]},
    {test:x=>/tunable|dimmable/i.test(x.text),icon:'sliders',tile:()=>['Dimmable','Set the brightness you want']},
    {test:x=>/\d+%\s*energy saving/i.test(x.text),icon:'leaf',tile:x=>{const m=x.text.match(/(up to\s*)?(\d+%)\s*energy saving\s*(.*)/i);return [`${m[2]} energy saving`,cap(m[3]||'Low running cost')];}},
    {test:x=>/IP6[5-8]|waterproof|water resistant/i.test(x.text),icon:'drop',tile:x=>{const ip=(x.text.match(/IP6\d/i)||[''])[0].toUpperCase();return [ip?`${ip} waterproof`:'Waterproof',/outdoor|indoor/i.test(x.text)?'Indoor and outdoor use':'Safe in rain and moisture'];}},
    {test:x=>x.label==='Surge protection'||x.label==='High-voltage protection'||/^High-voltage protection/i.test(x.text),icon:'guard',
     tile:x=>x.label==='Surge protection'?[`${x.text} surge protection`,'Protects against voltage spikes']:['High-voltage protection',cap(x.text.replace(/^High-voltage protection\s*/i,''))]},
    {test:x=>x.label==='Light output',icon:'bulb',tile:x=>[x.text,'Light output']},
    {test:x=>x.label==='CRI'&&/9\d/.test(x.text),icon:'eye',tile:x=>[`CRI ${x.text}`,'Natural, true colours']},
    {test:x=>x.label==='Life',icon:'clock',tile:x=>[x.text.replace(/\s*hours?$/i,' h'),'Rated life']},
    {test:x=>x.label==='Efficacy',icon:'gauge',tile:x=>[x.text,'Efficiency']},
    {test:x=>/mercury|uv\/ir/i.test(x.text),icon:'leaf',tile:()=>['Eco-friendly','No mercury, no UV or IR']},
    {test:x=>x.label==='Power',icon:'bolt',tile:x=>[x.text,'Power']}];
  function sellingPoints(items,max){
    const picked=[];
    for(const rule of SELLING){if(picked.length>=max)break;const x=items.find(i=>!picked.some(p=>p.item===i)&&rule.test(i));if(x)picked.push({item:x,icon:rule.icon,tile:rule.tile(x)});}
    return picked;
  }
  const usesHighlights=category=>GUARANTEE_CATEGORIES.includes(String(category||''));
  function render(value,doc,options){
    const opts=options||{},root=doc.createElement('div');root.className='product-details';
    const el=(tag,text)=>{const e=doc.createElement(tag);e.textContent=text;return e;};
    function section(title){const node=doc.createElement('section');node.append(el('h2',title));root.append(node);return node;}
    if(usesHighlights(opts.category)){
      const svg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
      const icon=(name,cls)=>{const i=doc.createElement('i');i.className=cls;i.innerHTML=svg(ICONS[name]||ICONS.check);return i;};
      const node=section('Key features'),items=highlights(value);
      // Guarantee band
      const band=doc.createElement('div');band.className='pc-guarantee';band.append(icon('shield','pc-guarantee-icon'));
      const words=doc.createElement('div');words.append(el('strong',GUARANTEE.replace(/^./,c=>c.toUpperCase())),el('span','Backed by Electric Emporium, Balaghat'));band.append(words);node.append(band);
      // Top tiles: this light's main selling points, equal size
      const tiles=sellingPoints(items,4),used=new Set(tiles.map(t=>t.item)),rest=items.filter(x=>!used.has(x));
      if(tiles.length>=2){const row=doc.createElement('div');row.className='pc-glance';row.style.setProperty('--n',tiles.length);for(const t of tiles){const tile=doc.createElement('div');tile.append(icon(t.icon,'pc-tile-icon'),el('strong',t.tile[0]),el('span',t.tile[1]));row.append(tile);}node.append(row);}
      else rest.unshift(...tiles.map(t=>t.item));
      // Features (phrases) as ticked points, labelled details as a clean spec list
      // Long labelled values and protection claims read better as feature points.
      const asPoint=x=>!x.label||x.label==='High-voltage protection'||x.text.length>30;
      const phrases=rest.filter(asPoint).map(x=>!x.label?x:{label:'',text:['Colour','Material'].includes(x.label)?x.text.replace(/^./,c=>c.toUpperCase()):x.label+' '+x.text}),specs=rest.filter(x=>!asPoint(x));
      if(phrases.length){const list=doc.createElement('ul');list.className='pc-points';for(const f of phrases){const li=doc.createElement('li');li.append(icon(iconFor(f),'pc-tick'),el('span',f.text));list.append(li);}node.append(list);}
      if(specs.length){const dl=doc.createElement('dl');dl.className='pc-specs';for(const x of specs){const row=doc.createElement('div'),dt=doc.createElement('dt');dt.append(icon(iconFor(x),'pc-spec-icon'),doc.createTextNode(x.label));row.append(dt,el('dd',x.text));dl.append(row);}node.append(dl);}
      return root;
    }
    const data=parse(value);
    if(data.description.length){const node=section('Description');data.description.forEach(text=>node.append(el('p',text)));}
    if(data.features.length){const node=section('Features'),grid=doc.createElement('div');grid.className='product-feature-grid';for(const f of data.features){const card=doc.createElement('article');card.append(el('h3',f.title));if(f.text)card.append(el('p',f.text));grid.append(card);}node.append(grid);}
    if(data.specs.length){const node=section('Technical specifications'),dl=doc.createElement('dl');dl.className='product-spec-grid';for(const [key,value] of data.specs){const row=doc.createElement('div');row.append(el('dt',key),el('dd',value));dl.append(row);}node.append(dl);}
    return root;
  }
  return {parse,render,highlights,usesHighlights,iconFor,sellingPoints,GUARANTEE};
});
