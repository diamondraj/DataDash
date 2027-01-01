import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Exercise the production studio without network access, credentials or a DOM package.
const file = readFileSync(new URL('./frontend/src/pages/Insights.jsx', import.meta.url), 'utf8');
const start = file.indexOf('const workerSource');
const end = file.indexOf('\n}', file.indexOf('const observer=new MutationObserver', start));
assert.ok(start >= 0 && end > start, 'Find the production studio');
const code = file.slice(start, end + 2);

function mount(status = 200) {
  const nodes = new Map();
  const node = () => ({
    children: [], value: '', textContent: '',
    setAttribute() {},
    append(child) { this.children.push(child); }
  });
  function get(selector) {
    if (!nodes.has(selector)) nodes.set(selector, node());
    return nodes.get(selector);
  }
  const root = {querySelector:get, querySelectorAll:()=>get('nav').children};
  const calls = [];
  const context = {
    Blob, URL, AbortController, setTimeout, clearTimeout,
    document:{body:{}, createElement:node},
    MutationObserver:class { observe() {} disconnect() {} },
    Worker:class {
      postMessage({messages}) {
        assert.match(messages.at(-1).content,/Sample input/);
        this.onmessage({data:{done:true,text:'Local result'}});
      }
      terminate() {}
    },
    async fetch(url, options) {
      calls.push({url, payload:JSON.parse(options.body)});
      return {ok:status===200,status,json:async()=>({
        model:'test/model',choices:[{message:{content:'Cloud result'}}]
      })};
    }
  };
  const studio = runInNewContext(code+'\nstudio',context);
  studio({attachShadow:()=>root},{
    tasks:[['Draft','Help','Write a draft']], source:()=> 'Sample input',
    system:'Test', title:'Test', label:'Notes', placeholder:'Optional'
  });
  return {get,calls};
}

test('Local generation sends no API request and identifies the model',async()=>{
  const {get,calls}=mount();
  await get('.go').onclick();
  assert.equal(calls.length,0);
  assert.equal(get('#answer').textContent,'Local result');
  assert.match(get('#modelName').textContent,/SmolLM2/);
  get('#clear').onclick();
  assert.equal(get('#modelName').textContent,'');
});

test('Cloud generation requires a key, clears it and displays the returned model',async()=>{
  const {get,calls}=mount();
  get('select').value='cloud';
  get('select').onchange();
  await get('.go').onclick();
  assert.equal(calls.length,0);
  get('input').value='fictional-test-key';
  await get('.go').onclick();
  assert.equal(calls[0].url,'https://openrouter.ai/api/v1/chat/completions');
  assert.equal(calls[0].payload.model,'openrouter/free');
  assert.ok(!JSON.stringify(calls[0].payload).includes('fictional-test-key'));
  assert.equal(get('input').value,'');
  assert.equal(get('#answer').textContent,'Cloud result');
  assert.equal(get('#modelName').textContent,'OpenRouter · test/model');
});

for (const [status,message] of [[401,/denied/],[403,/denied/],[429,/rate limit/]]) {
  test('Recover after HTTP '+status,async()=>{
    const {get}=mount(status);
    get('select').value='cloud';
    get('select').onchange();
    get('input').value='test-only';
    await get('.go').onclick();
    assert.match(get('#status').textContent,message);
    assert.equal(get('.go').disabled,false);
    assert.equal(get('#actions').hidden,true);
    assert.equal(get('input').value,'');
  });
}
