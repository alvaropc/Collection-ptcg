// Ojo PSA 10: cartas baratas que en 10 se disparan.
import {readFileSync} from 'node:fs';
import assert from 'node:assert';
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const seg = src.slice(src.indexOf('function psaSurprise'), src.indexOf('/* ---------- destinos activos'));
const norm = s => (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let price = null;
const cardPrice = () => price;
const {psaSurprise, psaCheckUrl} = new Function('norm','cardPrice', seg + '; return {psaSurprise, psaCheckUrl};')(norm, cardPrice);

// Rara ilustración de 6 €: el clásico x10-x50
price = {trend:6};
let r = psaSurprise({name:'Shelmet', localId:'093', rarity:'Rara Ilustración'});
assert.ok(r && r.lo === 60 && r.hi === 240);
// Ilustración especial de 40 €
price = {trend:40};
r = psaSurprise({name:'X', localId:'1', rarity:'Rara Ilustración Especial'});
assert.ok(r && r.lo === 160 && r.hi === 400);
// Full art entrenador de 1 € (su colección low cost)
price = {trend:1};
r = psaSurprise({name:'Hugo', localId:'255', rarity:'Ultra Rara'});
assert.ok(r && r.hi === 15);
// Común barata: bulk de verdad, sin aviso
price = {trend:0.2};
assert.equal(psaSurprise({name:'Pidgey', localId:'1', rarity:'Común'}), null);
// Cara ya en raw: no es sorpresa
price = {trend:120};
assert.equal(psaSurprise({name:'Umbreon ex', localId:'161', rarity:'Rara Ilustración Especial'}), null);
// Sin precio: nada
price = null;
assert.equal(psaSurprise({name:'X', localId:'1', rarity:'Rara Ilustración'}), null);
assert.match(psaCheckUrl({name:'Shelmet', localId:'093'}), /ebay\.es.*PSA%2010/);
console.log('psa-surprise: OK');
