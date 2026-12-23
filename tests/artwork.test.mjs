import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {finishes} from '../core.mjs';
const approved={
  "assets/cards/carbon.webp": "fa1f286f540a6b41b9c4d50886b49d9424d20b719885f534bd5c1bc41166f1c4",
  "assets/cards/emerald.webp": "3691f864da149c8a29ba828567294a8627933d4da366f4c238150bb3757fca40",
  "assets/cards/gold.webp": "536e1177204c8b805122929373970cbd3d0a6bd31e3e1cb41e2578d6db9f2843",
  "assets/cards/graphite.webp": "52b70ea18ec2b7317a12c6f040af30b69d6a9471f7ab6393efa6ce14125eeb71",
  "assets/cards/sapphire.webp": "1bebe2d0af1a88c6def0c2d8f76659f2115dad9ea24364a16b1d94ec40f0e484",
  "assets/cards/titanium.webp": "5051b57f3ecb2a4e1c3fb2acec132d68d73761fb55261619bcd4f104b0137522",
  "assets/headers/accounts.webp": "592169a15ec510956d509662167559f23754adb83c70dadf6effd76ac30cda72",
  "assets/headers/analytics.webp": "5b404753ce21dc4242fedebcfb76a2239301cd40d8239cc12cddb8eed27370da",
  "assets/headers/budgets.webp": "b86b9ee37124521ce78a8b9f1e2034e7f339560e86c8f2019afd7f0bb88a7cf5",
  "assets/headers/goals.webp": "1878fcb37a4a773d5af2d7056b178eefa35d1b2d5a1cad288d0d7ea3085fbfb4",
  "assets/headers/home.webp": "2aa16acd46098c66d0c662e31b86ca8d5ea27b9ecd07992de6688bff60b5ab2c",
  "assets/headers/payroll.webp": "85713f7ba5917a0ce7311579868d20ac2baa8010cafab2cd810eb80799c5d536",
  "assets/headers/settings.webp": "dfa26357b5d6495496cc6d4f3954136e3d200c2ece1003a2bd2068a142f975c4",
  "assets/headers/transactions.webp": "99ef3390d3849a40bc5b744715e4c66237003c4385ace6b8bb237ccb710c373e",
  "assets/hero.webp": "cf40efa6f6a58d8c3943500c15d6ad0ae9f2deb2f16d96d9c6f23bbe1443cb5d"
};
const file=name=>readFileSync(new URL('../'+name,import.meta.url));
test('Galería revisada · siete cabeceras 085, Inicio 086, patrimonio y seis texturas',()=>{
 assert.equal(Object.keys(approved).length,15);
 for(const [name,hash] of Object.entries(approved))assert.equal(createHash('sha256').update(file(name)).digest('hex'),hash,name);
});
test('Cada acabado utiliza su propia textura en el selector y en la tarjeta',()=>{
 const css=file('styles.css').toString();
 for(const id of Object.keys(finishes).filter(k=>k!=='custom')){
  assert.ok(css.includes('[data-finish="'+id+'"]{--material:url("./assets/cards/'+id+'.webp")}'),id);
 }
 assert.ok(!css.includes('assets/headers/'));
 assert.doesNotMatch(css,/data-section="[^"]+"\]\{--art-width/);
});
