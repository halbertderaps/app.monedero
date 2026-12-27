import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {VERSION,empty,validateBackup} from '../core.mjs';
const file=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('tema inicial grafito, compatibilidad del esquema v1 y actualización offline',()=>{
 assert.equal(VERSION,'0.9.0 DEV');assert.equal(empty().settings.theme,'dark');
 const old=empty();old.settings.theme='system';assert.equal(validateBackup(old).settings.theme,'system');
 assert.match(file('index.html'),/maximum-scale=1, user-scalable=no/);
 assert.match(file('styles.css'),/html,body\{touch-action:pan-x pan-y\}/);
 assert.match(file('styles.css'),/font-size:16px/);
 assert.match(file('sw.js'),/monedero-v0\.9\.0-dev-091/);
 const m=JSON.parse(file('manifest.webmanifest'));assert.equal(m.theme_color,'#191d23');
});

test('el texto queda centrado en ambos ejes con el mes independiente debajo',()=>{
 const css=file('styles.css');
 assert.ok(css.includes('top:50%;left:50%;transform:translate(-50%,-50%)'));
 assert.ok(css.includes('.top-actions>.month-control{'));
 assert.match(css,/\.top-actions>\.month-control\{[^}]*bottom:1px[^}]*background:transparent[^}]*border:0/);
 assert.match(css,/\.month-control strong\{font-size:14px;min-width:122px/);
 for(const height of [138,132])assert.ok(css.includes('height:'+height+'px;min-height:'+height+'px'));
});
