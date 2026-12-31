const { get, put } = require('@vercel/blob');
const { randomBytes, createHash } = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

async function read(id) {
  const result = await get('accounts/'+id+'.json', {access:'private',useCache:false});
  return result ? new Response(result.stream).json() : null;
}

// Stable synthetic records shared by guests and signed-in visitors.
function dashboard(q) {
  const data = [];
  let seed = 173;
  const rand = n => {seed = (seed * 16807) % 2147483647; return Math.floor(seed*n/2147483647)};
  const today = Math.floor(Date.now()/86400000);
  for (let i=179; i>=0; i--) {
    const date = new Date((today-i)*86400000).toISOString().slice(0,10);
    const category = ['Electronics','Clothing','Home','Beauty','Sports'][rand(5)];
    const status = ['Completed','Completed','Completed','Pending','Cancelled'][rand(5)];
    const revenue = 100+rand(5000);
    const row = {date:date+'T12:00:00Z',category,status,revenue,sales:10+rand(100),
      productsSold:5+rand(50),profit:Math.round(revenue*(10+rand(40))/100),customers:1+rand(50)};
    if ((!q.category || category===q.category) && (!q.status || status===q.status)
      && (!q.startDate || date>=q.startDate) && (!q.endDate || date<=q.endDate)) data.push(row);
  }
  const sum = key => data.reduce((s,r)=>s+r[key],0);
  return {success:true,count:data.length,data,summary:{totalRevenue:sum('revenue'),
    totalSales:sum('sales'),totalProfit:sum('profit'),totalCustomers:sum('customers')}};
}

module.exports = async (req,res) => {
  res.setHeader('Cache-Control','private, no-store');
  const fail=(code,message)=>res.status(code).json({message});
  const q=req.query;
  const action=q.action || req.url.split('?')[0].split('/').pop();
  try {
    if (action==='data' && req.method==='GET') {
      const token=(req.headers.authorization||'').match(/^Bearer (.+)$/)?.[1];
      if (token==='demo') return res.json(dashboard(q));
      const id=token && jwt.decode(token)?.sub;
      if (!id || !/^[a-f0-9]{64}$/.test(id)) return fail(401,'Sign in required');
      const user=await read(id);
      if (!user) return fail(401,'Invalid account');
      try { jwt.verify(token,user.key,{algorithms:['HS256'],subject:id}); }
      catch {return fail(401,'Session expired');}
      return res.json(dashboard(q));
    }
    if (req.method!=='POST'||!['login','register'].includes(action)) return fail(404,'Unknown endpoint');
    const {name,email,password}=req.body||{};
    if(typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email.trim())||
       typeof password!=='string'||password.length<8||Buffer.byteLength(password)>72)
      return fail(400,'Enter a valid email and a password of 8–72 bytes.');
    const address=email.trim().toLowerCase();
    const id=createHash('sha256').update(address).digest('hex');
    let user=await read(id);
    if (action==='register') {
      if (user) return fail(409,'Account already exists');
      if(typeof name!=='string'||!name.trim()||name.length>80) return fail(400,'Enter your name');
      user={name:name.trim(),hash:await bcrypt.hash(password,11),key:randomBytes(32).toString('hex')};
      await put('accounts/'+id+'.json',JSON.stringify(user),{access:'private',addRandomSuffix:false,allowOverwrite:false,contentType:'application/json'});
    } else if (!user||!await bcrypt.compare(password,user.hash)) return fail(401,'Incorrect email or password');
    const token=jwt.sign({sub:id},user.key,{expiresIn:'24h',algorithm:'HS256'});
    return res.status(action==='register'?201:200).json({_id:id,email:address,name:user.name,token});
  } catch (error) {
    console.error('Account service',error.name);
    return fail(503,'Account service unavailable. Try the guest demo.');
  }
};
