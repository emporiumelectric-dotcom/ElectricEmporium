const assert=require('node:assert/strict'),C=require('./product-content');
const result=C.parse('Description\nA dry iron.\n\nFeatures\n• Non-stick soleplate — Smooth gliding.\n• 1100 W\n\nTechnical specifications\nVoltage: 240 V\nCord length: 1.7 m');
assert.deepEqual(result.description,['A dry iron.']);assert.equal(result.features.length,2);assert.equal(result.features[0].text,'Smooth gliding.');assert.deepEqual(result.specs,[['Voltage','240 V'],['Cord length','1.7 m']]);
assert.deepEqual(C.parse('Old description\nPower: 100 W').description,['Old description','Power: 100 W']);
assert.equal(C.parse('Features are nice').features.length,0);
console.log('Product sections and legacy descriptions passed.');
// Lighting: shop guarantee + pipe specs as labelled bullets, brand warranty lines dropped.
const h=C.highlights('Power 18 W | Colour 3-colour CCT switch (WW/NW/CW) | Square | Power on/off indicator | 110 lm/W | IP20 | Warranty 1 year | Model: LHL123');
assert.deepEqual(h[0],{label:'Power',text:'18 W'});assert.equal(h[1].text,'3-colour CCT switch (warm, neutral and cool white)');
assert.deepEqual(h[2],{label:'Shape',text:'Square'});assert.deepEqual(h[3],{label:'',text:'Power on/off indicator'});
assert.deepEqual(h[4],{label:'Efficacy',text:'110 lm/W'});assert.equal(h.some(x=>/warranty/i.test(x.text)),false);assert.deepEqual(h[6],{label:'Model',text:'LHL123'});
assert.equal(C.usesHighlights('lighting'),true);assert.equal(C.usesHighlights('fans'),false);
console.log('Lighting highlights passed.');
