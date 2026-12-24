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
  const usesHighlights=category=>GUARANTEE_CATEGORIES.includes(String(category||''));
  function render(value,doc,options){
    const opts=options||{},root=doc.createElement('div');root.className='product-details';
    const el=(tag,text)=>{const e=doc.createElement(tag);e.textContent=text;return e;};
    function section(title){const node=doc.createElement('section');node.append(el('h2',title));root.append(node);return node;}
    if(usesHighlights(opts.category)){
      const node=section('Key features'),badge=doc.createElement('p');badge.className='product-guarantee';badge.textContent=GUARANTEE;node.append(badge);
      const list=doc.createElement('ul');list.className='product-highlights';
      for(const item of highlights(value)){const li=doc.createElement('li');if(item.label){li.append(el('strong',item.label),doc.createTextNode(' '+item.text));}else li.textContent=item.text;list.append(li);}
      if(list.children.length)node.append(list);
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
