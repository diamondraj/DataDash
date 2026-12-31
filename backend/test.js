const assert = require('node:assert/strict');
const child = require('node:child_process').spawn(process.execPath,['demo.js'],{
    cwd:__dirname,env:{...process.env,PORT:'15371'},stdio:['ignore','pipe','inherit']
});
const url = 'http://127.0.0.1:15371';
const fields = {name:'Demo',email:'test@example.test',password:require('node:crypto').randomUUID()};
async function run(){
    const page = await fetch(url);
    assert.match(await page.text(), /Diamond Raj/);
    assert.equal((await fetch(url+'/api/data')).status,401);
    const auth = route=>fetch(url+'/api/auth/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)});
    assert.equal((await auth('register')).status,201);
    const {token} = await (await auth('login')).json();
    assert.ok(token);
    const get = async q=>(await fetch(url+'/api/data'+q,{headers:{Authorization:'Bearer '+token}})).json();
    const result=await get('');
    assert.equal(result.count,100);
    const {category,status,date}=result.data[0];
    const subset=await get('?category='+category+'&status='+status+'&endDate='+date.slice(0,10));
    assert.ok(subset.count && subset.data.every(x=>x.category===category && x.status===status && x.date.slice(0,10)<=date.slice(0,10)));
    assert.equal(subset.summary.totalRevenue,subset.data.reduce((sum,x)=>sum+x.revenue,0));
    console.log('PASS homepage, access control, signup, login, records, filters and totals');
}
const timer=setTimeout(()=>{child.kill();process.exitCode=1},15000);
child.stdout.on('data',function ready(bytes){
    if(!String(bytes).includes('Server running')) return;
    child.stdout.off('data',ready);
    run().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>{clearTimeout(timer);child.kill()});
});
