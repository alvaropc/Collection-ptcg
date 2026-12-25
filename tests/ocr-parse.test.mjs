// Tests del parseo tolerante OCR. Extrae las funciones puras de app.js.
import {readFileSync} from 'node:fs';
import assert from 'node:assert';
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const pure = src.slice(src.indexOf('const KNOWN_SET_CODES'), src.indexOf('/* OCR-PURE-END */'));
const {parseCardCode} = new Function(pure + '; return {parseCardCode};')();
const cases = [
  ['DLR 141/103',        {code:'DLR', number:'141'}],
  ['DLR EN 026/103',     {code:'DLR', number:'026'}],
  ['DLR026/103',         {code:'DLR', number:'026'}],
  ['DLR-026/103',        {code:'DLR', number:'026'}],
  ['DLR 026',            {code:'DLR', number:'026'}],
  ['DLR O26/1O3',        {code:'DLR', number:'026'}], // O por 0
  ['DLR 02S/103',        {code:'DLR', number:'025'}], // S por 5
  ['DLR I41/103',        {code:'DLR', number:'141'}], // I por 1
  ['DIR 026/103',        {code:'DLR', number:'026'}], // distancia 1
  ['OLR 026/103',        {code:'DLR', number:'026'}],
  ['MEG 001/132',        {code:'MEG', number:'001'}],
  ['illus. Anderson DLR EN 026/103 *', {code:'DLR', number:'026'}],
  ['026/103',            {code:null,  number:'026'}], // solo número: pre-rellena fallback
  ['WATERFALL 40 BRUTAL', null],
  ['', null],
];
let ok = 0;
for(const [input, want] of cases){
  const got = parseCardCode(input);
  if(want === null){ assert.equal(got, null, input); }
  else { assert.equal(got?.code, want.code, input); assert.equal(got?.number, want.number, input); }
  ok++;
}
const dr = parseCardCode('DR 026/103');
assert.equal(dr.number,'026'); assert.equal(dr.total,103); // DR se desambigua por total: DLR=/103, DRI=/182
console.log(`ocr-parse: ${ok}/${cases.length} OK + total`);
