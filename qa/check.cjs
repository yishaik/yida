const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
let source = fs.readFileSync('app.js', 'utf8');
source = source.replace('  if (document.readyState === "loading") {', '  globalThis.qa = { validate, noticeHtml, waText, auditHtml, encodeHash, decodeHash, SAMPLE, requiredVsVoluntary, bindNoticePage };\n  if (document.readyState === "loading") {');
const context = { document: { readyState: 'loading', addEventListener() {} }, URL, location: { hash: '' } };
vm.createContext(context);
vm.runInContext(source, context);
const q = context.qa;
let failures = 0;
let checks = 0;
function test(name, fn) { checks++; try { fn(); console.log('PASS ' + name); } catch(e) { failures++; console.log('FAIL ' + name + ': ' + e.message); } }
test('sample passes validation', () => assert.equal(q.validate(q.SAMPLE), ''));
for (const field of ['biz', 'owner', 'email', 'phone']) test('missing ' + field + ' rejected', () => assert.ok(q.validate({...q.SAMPLE, [field]: ''})));
for (const field of ['collect', 'how', 'why', 'who']) test('empty ' + field + ' rejected', () => assert.ok(q.validate({...q.SAMPLE, [field]: []})));
test('notice has eight sections and bilingual disclaimer', () => {const html=q.noticeHtml(q.SAMPLE); assert.equal((html.match(/<h4>/g)||[]).length,8); assert.ok(html.includes('This is not legal advice'));});
test('WhatsApp output is four lines', () => assert.equal(q.waText(q.SAMPLE).split('\n').length,4));
test('drawer output includes business and disclaimer', () => {const html=q.auditHtml(q.SAMPLE); assert.ok(html.includes(q.SAMPLE.biz)); assert.ok(html.includes('This is not legal advice'));});
test('Hebrew share hash round-trips', () => {context.location.hash=q.encodeHash(q.SAMPLE); assert.equal(JSON.stringify(q.decodeHash()),JSON.stringify(q.SAMPLE));});
test('malformed JSON hash handled', () => {context.location.hash='#%broken'; assert.equal(q.decodeHash(),null);});
test('business HTML escaped', () => assert.ok(q.noticeHtml({...q.SAMPLE,biz:'<img src=x onerror=alert(1)>'}).includes('&lt;img')));
test('required and voluntary purposes represented', () => {const text=q.requiredVsVoluntary({...q.SAMPLE,why:['service','updates']}); assert.ok(text.includes('רשות')); assert.ok(text.includes('תנאי'));});
test('unsafe website schemes rejected and omitted; HTTP/S accepted', () => {
  for (const site of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'java\nscript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:msgbox(1)', 'file:///tmp/test', '//example.com', 'https://', 'example.com']) {
    const state = {...q.SAMPLE, site};
    assert.ok(q.validate(state), site);
    assert.ok(!q.noticeHtml(state).includes('<a href='), site);
    context.location.hash = q.encodeHash(state);
    assert.equal(q.decodeHash(), null, site);
  }
  for (const site of ['', 'https://example.com/path?q=a&b=c', 'http://example.com', 'HTTPS://example.com']) {
    assert.equal(q.validate({...q.SAMPLE, site}), '', site);
    if (site) assert.ok(q.noticeHtml({...q.SAMPLE, site}).includes('<a href="http'));
  }
});
test('invalid contact addresses rejected; valid addresses accepted', () => {
  for (const email of ['@', 'a@', '@example.com', 'a b@example.com', 'a@@example.com', 'a@example..com', 'a@-example.com', 'a@example.com\n', 'a<b>@example.com']) {
    assert.ok(q.validate({...q.SAMPLE, email}), email);
  }
  for (const email of ['hello@example.com', 'first.last+tag@sub.example.co.il']) {
    assert.equal(q.validate({...q.SAMPLE, email}), '', email);
  }
});
test('invalid shared states handled without crash; valid legacy and versioned states render', () => {
  const root = {innerHTML: ''};
  const missing = {hidden: true};
  context.document.querySelector = sel => sel === '#noticeDoc' ? root : sel === '#noticeMissing' ? missing : null;
  const invalid = [null, [], 42, 'text', {biz: 'Example'}, {...q.SAMPLE, v: 2}, {...q.SAMPLE, entity: '__proto__'}, {...q.SAMPLE, keep: 'unknown'}, {...q.SAMPLE, email: '@'}];
  for (const field of ['biz', 'owner', 'phone', 'site', 'email', 'entity', 'keep']) {
    invalid.push({...q.SAMPLE, [field]: {}});
  }
  for (const field of ['collect', 'how', 'why', 'who']) {
    for (const value of [null, 'name', {}, [], [null], ['__proto__'], ['unknown']]) invalid.push({...q.SAMPLE, [field]: value});
  }
  for (const state of invalid) {
    context.location.hash = q.encodeHash(state);
    assert.equal(q.decodeHash(), null, JSON.stringify(state));
    missing.hidden = true;
    q.bindNoticePage();
    assert.equal(missing.hidden, false);
    assert.ok(root.innerHTML.includes('אין הודעה'));
  }
  for (const state of [q.SAMPLE, {...q.SAMPLE, v: 1}]) {
    for (const hash of [q.encodeHash(state), '#' + encodeURIComponent(encodeURIComponent(JSON.stringify(state)))]) {
      context.location.hash = hash;
      assert.equal(JSON.stringify(q.decodeHash()), JSON.stringify(state));
      q.bindNoticePage();
      assert.ok(root.innerHTML.includes(q.SAMPLE.biz));
    }
  }
});
console.log(`RESULT ${checks-failures}/${checks} passed; ${failures} failed`);
process.exitCode=failures?1:0;
