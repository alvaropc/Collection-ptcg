// Destinos activos del escáner: tratamiento -> sitio físico elegido.
import {readFileSync} from 'node:fs';
import assert from 'node:assert';
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const seg = src.slice(src.indexOf('const DEST_KEYS'), src.indexOf('function gradingAdvice'));
const S = {
  locations: [
    {id:'loc-binder-pokedex', kind:'binder', name:'Binder Pokédex'},
    {id:'loc-cambios', kind:'carpeta', name:'Carpeta de cambios'},
    {id:'loc-bulk', kind:'caja', name:'Caja bulk'},
    {id:'loc-bulk-2', kind:'caja', name:'Caja bulk 2'},
    {id:'loc-hits', kind:'caja', name:'Caja de hits'},
  ],
  copies: [{locationId:'loc-bulk', qty:37, pendingQty:2},{locationId:'loc-bulk', qty:1, pendingQty:0}],
  settings: {scanDest:{bulk:'loc-bulk-2', hits:'loc-hits', venta:'loc-cambios', binder:'loc-binder-pokedex'}},
};
const {destinationFor, locCount, pendingTotal} = new Function('S', seg + '; return {destinationFor, locCount, pendingTotal};')(S);
assert.equal(destinationFor({code:'bulk'}).locationId, 'loc-bulk-2'); // caja activa, no la de siempre
assert.equal(destinationFor({code:'sandwich'}).locationId, 'loc-bulk-2');
assert.equal(destinationFor({code:'hits'}).locationId, 'loc-hits');
assert.equal(destinationFor({code:'toploader'}).locationId, 'loc-hits');
assert.equal(destinationFor({code:'venta'}).locationId, 'loc-cambios');
const b = destinationFor({code:'binder-sleeve'}, {dex:168});
assert.equal(b.locationId, 'loc-binder-pokedex');
assert.equal(b.page, 19); assert.equal(b.slot, 6); // 168 = pág 19 bolsillo 6
assert.match(b.label, /pág\. 19 bolsillo 6/);
const g = destinationFor({code:'binder'}, {linkedGoal:{binderId:'loc-cambios'}, goalPage:3, goalSlot:4, dex:168});
assert.equal(g.locationId, 'loc-cambios'); assert.equal(g.page, 3); assert.equal(g.slot, 4);
assert.equal(locCount('loc-bulk'), 38);
assert.equal(pendingTotal(), 2);
// destino borrado -> cae a un sitio válido, nunca a null
S.settings.scanDest.bulk = 'loc-borrada';
assert.ok(destinationFor({code:'bulk'}).locationId);
console.log('destinations: OK');
