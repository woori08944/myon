import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('..' + path, import.meta.url));
const sha = (bytes, encoding = 'hex') => createHash('sha256').update(bytes).digest(encoding);
const gateway = read('/index.html').toString();
const login = read('/login.html').toString();
const config = JSON.parse(gateway.match(/function joinMyonHouseRelease\([^)]*\)\s*\{\s*const config=(\{[^\n]+\});/)[1]);
const page = read(config.page).toString();
const script = page.match(/<script src="([^"]+)" integrity="sha256-([^"]+)"/);
const client = read(script[1]).toString();

test('Successful standalone login returns to the house and its script passes the existing CSP', () => {
  const source = login.match(/<script>([\s\S]+?)<\/script>/)[1].replace(/\r\n/g, '\n');
  new vm.Script(source);
  assert.ok(login.includes("'sha256-" + sha(source, 'base64') + "'"));
  assert.match(source, /location\.replace\('\/#my-house'\)/);
  assert.match(gateway, /: '#my-house'/);
});

test('The current house page, bridge, code and furnishings match their content hashes', () => {
  assert.equal(sha(read(config.uri)), config.sha);
  assert.equal(sha(read(script[1]), 'base64'), script[2]);
  const paths = new Set([config.page, config.uri, script[1], ...(client + page).matchAll(/\/myon-house\/[\w-]+\.(?:webp|woff|wav|mp3)/g)].map(x => typeof x === 'string' ? x : x[0]));
  for (const path of paths) {
    const suffix = path.match(/-([a-f\d]{16})\.[a-z\d]+$/)[1];
    assert.equal(sha(read(path)).slice(0, 16), suffix, path);
  }
});

test('One click on a room opens that room, with or without reduced motion', () => {
  const go = client.match(/function go\(k,s='',animate=false\)\{[\s\S]*?(?=window\.addEventListener\('popstate')/)[0];
  for (const reduced of [true, false]) {
    const visits = [], doors = [], timers = [];
    const dest = 'study';
    const context = {
      scenes: ['home',dest], scene:'home', target:{study:[28,40]}, moveTimer:0,
      matchMedia:() => ({matches:reduced}), roomEntrance:key => doors.push(key),
      el:() => ({querySelector:() => null, classList:{remove(){}}}),
      route:key => '#' + key, location:{hash:'#home'}, history:{pushState(){}},
      activate:key => visits.push(key), setTimeout:fn => timers.push(fn),
    };
    vm.runInNewContext(go, context);
    context.go(dest, '', true);
    if (!reduced) {
      context.go(dest, '', true);
      assert.equal(timers.length, 1);
      timers.pop()();
    }
    assert.deepEqual(visits, [dest]);
    assert.deepEqual(doors, reduced ? [] : [dest]);
  }
});

test('The full house and room guide each have one Oni entry and one shared memo dialog', () => {
  for (const id of ['oniFab','oniDialog','noteTab','houseMenu','houseMenuButton']) {
    assert.equal(page.split('id="'+id+'"').length-1, 1, id);
  }
  assert.match(client,/callOni\('memo',e\.currentTarget\)/);
  assert.match(client,/if\(dest==='memo'\)callOni\('memo',menuTrigger\)/);
});
