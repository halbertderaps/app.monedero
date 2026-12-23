import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {VERSION,empty,validateBackup} from '../core.mjs';
const file=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('tema inicial grafito, compatibilidad del esquema v1 y actualización offline',()=>{
 assert.equal(VERSION,'0.8.9 DEV');assert.equal(empty().settings.theme,'dark');
 const old=empty();old.settings.theme='system';assert.equal(validateBackup(old).settings.theme,'system');
 assert.match(file('index.html'),/maximum-scale=1, user-scalable=no/);
 assert.match(file('styles.css'),/html,body\{touch-action:pan-x pan-y\}/);
 assert.match(file('styles.css'),/font-size:16px/);
 assert.match(file('sw.js'),/monedero-v0\.8\.9-dev-089/);
 const m=JSON.parse(file('manifest.webmanifest'));assert.equal(m.theme_color,'#191d23');
});

test('las cabeceras comparten una cuadrícula centrada, conservando el espacio del selector de mes',()=>{
 const css=file('styles.css');
 assert.match(css,/\.app-header\[data-section\] \.topbar\{[^}]*display:grid[^}]*justify-items:center[^}]*text-align:center/);
 assert.match(css,/\.topbar>\.section-heading\{[^}]*grid-row:1[^}]*text-align:center/);
 assert.match(css,/\.app-header\[data-section\] \.top-actions\{[^}]*grid-row:2[^}]*justify-content:center/);
 for(const height of [174,224,214])assert.ok(css.includes('height:'+height+'px;min-height:'+height+'px'));
});
