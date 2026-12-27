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
// Foto real 27-12-2026 (Ariados DLR ES 059/103): la barra se lee como 7
assert.equal(parseCardCode('SERIE 0597103').number, '059');
assert.equal(parseCardCode('SERIE 0597103').total, 103);
assert.equal(parseCardCode('059103').number, '059');
assert.equal(parseCardCode('DLR ES 0597103').code, 'DLR');
const dr = parseCardCode('DR 026/103');
assert.equal(dr.number,'026'); assert.equal(dr.total,103); // DR se desambigua por total: DLR=/103, DRI=/182
console.log(`ocr-parse: ${ok}/${cases.length} OK + total`);

// --- Regresión Kyogre→Vespiquen (prueba real 25-12-2026) ---
const {nameVerdict, acceptanceVerdict} = new Function(pure + '; return {nameVerdict, acceptanceVerdict};')();
// ruido de franja sin total ya no inventa código+número
assert.equal(parseCardCode('LN I'), null);
assert.equal(parseCardCode('OR LOO'), null);
assert.equal(parseCardCode('WATERFALL 40'), null);
// DLR 007 parsea (código exacto, sin total) pero SIN nombre que encaje no se acepta
const vespi = parseCardCode('DLR 007');
assert.equal(vespi.number, '007'); assert.equal(vespi.total, null);
assert.equal(acceptanceVerdict({codeExact:true, hasTotal:false, name:'unreadable'}), null);
assert.equal(acceptanceVerdict({codeExact:true, hasTotal:false, name:'mismatch'}), null);
// nombre leído Kyogre contra candidata Vespiquen = mismatch; contra Kyogre = match (también partido)
assert.equal(nameVerdict('sc Kyogre', 'Vespiquen'), 'mismatch');
assert.equal(nameVerdict('sc Kyogre', 'Kyogre'), 'match');
assert.equal(nameVerdict('BASIC Kyo re', 'Kyogre'), 'match');
assert.equal(nameVerdict('BASIC', 'Kyogre'), 'unreadable');
assert.equal(nameVerdict('', 'Kyogre'), 'unreadable');
assert.equal(nameVerdict('Mega-Rayquaza ex', 'Mega-Rayquaza ex'), 'match');
assert.equal(nameVerdict('Flabebe', 'Flabébé'), 'match');
// matriz de aceptación
assert.equal(acceptanceVerdict({codeExact:true, totalExact:true, hasTotal:true, name:'match'}), 'alta');
assert.equal(acceptanceVerdict({codeCorrected:true, totalExact:true, hasTotal:true, name:'match'}), 'alta');
assert.equal(acceptanceVerdict({codeExact:true, totalExact:true, hasTotal:true, name:'unreadable'}), 'media');
assert.equal(acceptanceVerdict({codeCorrected:true, totalExact:true, hasTotal:true, name:'unreadable', unique:true}), 'media');
assert.equal(acceptanceVerdict({codeCorrected:true, totalExact:true, hasTotal:true, name:'unreadable', unique:false}), null);
assert.equal(acceptanceVerdict({codeExact:true, totalExact:true, hasTotal:true, name:'mismatch'}), null);
assert.equal(acceptanceVerdict({codeExact:true, hasTotal:false, name:'match'}), 'alta');
console.log('regresión Vespiquen + nombre + aceptación: OK');
