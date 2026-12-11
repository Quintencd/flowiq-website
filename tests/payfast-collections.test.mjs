import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {modules}from '../tools/module-catalog.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('PayFast Collections is a paid ZAR catalogue offer on every supported plan',()=>{
 const catalog=JSON.parse(read('pricing-data.json'));
 for(const key of catalog.plan_order){const offer=catalog.plans[key].add_ons.payfast_collections;assert.equal(offer.name,'PayFast Collections');assert.equal(offer.price,350);assert.equal(offer.annual_price,3780);assert.equal(offer.limit,1);assert.equal(offer.price_usd,null);assert.equal(offer.annual_price_usd,null);assert(!catalog.plans[key].features.includes('payfast_collections'));}
 const module=modules.find(m=>m.slug==='payfast-collections');assert.equal(module.type,'Add-on');assert(module.summary.includes('R350'));assert(module.summary.includes('processing fees are separate'));assert(module.workflow.some(step=>step.includes('sandbox')));
});
