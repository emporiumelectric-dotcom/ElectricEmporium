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
    ruler:'<path d="M21.3 8.7 8.7 21.3a1 1 0 0 1-1.4 0l-4.6-4.6a1 1 0 0 1 0-1.4L15.3 2.7a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4z"/><path d="m7.5 10.5 2 2M10.5 7.5l2 2M13.5 4.5l2 2M4.5 13.5l2 2"/>'};
  const GLANCE=[{name:'Power',labels:['Power'],icon:'bolt'},{name:'Light output',labels:['Light output','Efficacy'],icon:'bulb'},{name:'Light colour',labels:['Colour'],icon:'sun'},
    {name:'Life',labels:['Life'],icon:'clock'},{name:'Surge protection',labels:['Surge protection'],icon:'guard'},{name:'Length',labels:['Length'],icon:'ruler'},{name:'Beam angle',labels:['Beam angle'],icon:'beam'}];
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
      // At a glance: up to four short headline figures
      const glance=[],rest=[];
      for(const item of items){const key=GLANCE.find(g=>g.labels.includes(item.label));if(key&&item.text.length<=24&&glance.length<4&&!glance.some(g=>g.key===key))glance.push({key,item});else rest.push(item);}
      if(glance.length>=2){const row=doc.createElement('div');row.className='pc-glance';for(const {key,item} of glance){const tile=doc.createElement('div');tile.append(icon(key.icon,'pc-tile-icon'),el('strong',item.text),el('span',item.label==='Colour'?'Light colour':item.label));row.append(tile);}node.append(row);}
      else rest.unshift(...glance.map(g=>g.item));
      // Features (phrases) as ticked points, labelled details as a clean spec list
      // Long labelled values and protection claims read better as feature points.
      const asPoint=x=>!x.label||x.label==='High-voltage protection'||x.text.length>30;
      const phrases=rest.filter(asPoint).map(x=>!x.label?x:{label:'',text:['Colour','Material'].includes(x.label)?x.text.replace(/^./,c=>c.toUpperCase()):x.label+' '+x.text}),specs=rest.filter(x=>!asPoint(x));
      if(phrases.length){const list=doc.createElement('ul');list.className='pc-points';for(const f of phrases){const li=doc.createElement('li');li.append(icon('check','pc-tick'),el('span',f.text));list.append(li);}node.append(list);}
      if(specs.length){const dl=doc.createElement('dl');dl.className='pc-specs';for(const x of specs){const row=doc.createElement('div');row.append(el('dt',x.label),el('dd',x.text));dl.append(row);}node.append(dl);}
      return root;
    }
    const data=parse(value);
    if(data.description.length){const node=section('Description');data.description.forEach(text=>node.append(el('p',text)));}
    if(data.features.length){const node=section('Features'),grid=doc.createElement('div');grid.className='product-feature-grid';for(const f of data.features){const card=doc.createElement('article');card.append(el('h3',f.title));if(f.text)card.append(el('p',f.text));grid.append(card);}node.append(grid);}
    if(data.specs.length){const node=section('Technical specifications'),dl=doc.createElement('dl');dl.className='product-spec-grid';for(const [key,value] of data.specs){const row=doc.createElement('div');row.append(el('dt',key),el('dd',value));dl.append(row);}node.append(dl);}
    return root;
  }
  return {parse,render,highlights,usesHighlights,GUARANTEE};
});
