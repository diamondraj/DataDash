import {useMemo} from 'react';
const sum=a=>a.reduce((s,x)=>s+x,0);
const mean=a=>sum(a)/a.length;
const median=a=>{const v=[...a].sort((a,b)=>a-b);return (v[Math.floor(v.length/2)]+v[Math.ceil(v.length/2)-1])/2};
const fmt=x=>Math.round(x).toLocaleString('en-US');
const date=d=>new Date(d*86400000).toISOString().slice(0,10);

// Fit regularized least squares to a rolling window. Days without observations
// are excluded, including days removed by category and status filters.
export function insights(data) {
 const buckets=new Map(),cats=new Map();
 for(const r of data){
  const day=Math.floor(Date.parse(r.date)/86400000),sales=Number(r.sales),rev=Number(r.revenue);
  if(![day,sales,rev].every(Number.isFinite))continue;
  const prev=buckets.get(day)||{day,sales:0,rev:0};
  prev.sales+=sales;prev.rev+=rev;buckets.set(day,prev);
  cats.set(r.category,(cats.get(r.category)||0)+rev);
 }
 const rows=[...buckets.values()].sort((a,b)=>a.day-b.day);
 if(rows.length<14)return null;
 const last=rows.at(-1).day, days=rows.filter(r=>r.day>last-84);
 if(days.length<14)return null;
 const x=days.map(r=>r.day-last),xm=mean(x),y=days.map(r=>r.sales),ym=mean(y);
 const slope=sum(x.map((n,i)=>(n-xm)*(y[i]-ym)))/(sum(x.map(n=>(n-xm)**2))+100);
 const fit=n=>ym+slope*(n-xm);
 const residuals=y.map((v,i)=>v-fit(x[i])),center=median(residuals);
 const spread=Math.max(1,1.4826*median(residuals.map(v=>Math.abs(v-center))));
 const alerts=days.filter((_,i)=>Math.abs(residuals[i]-center)>3*spread);
 const week=Array.from({length:7},(_,i)=>Math.max(0,fit(i+1)));
 const [top,revenue]=[...cats].sort((a,b)=>b[1]-a[1])[0];
 const change=ym>0?100*(mean(week)/ym-1):null;
 const message=change==null?'Review the sample size before planning.':Math.abs(change)<5?'Sales are tracking near the observed average. Keep stock levels steady.':change>0?'The forecast is '+fmt(change)+'% above the daily average. Review inventory before increasing promotions.':'The forecast is '+fmt(-change)+'% below the daily average. Check recent traffic and conversion rates.';
 return {week,last,alerts,message,top,revenue,coverage:days.length,span:last-days[0].day+1};
}
export default function Insights({data}){
 const report=useMemo(()=>insights(data),[data]);
 return <section className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#181c25] p-5 text-gray-900 dark:text-white">
 <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300">AI.Datadash · Sales outlook</p>
 {!report?<p className="mt-3">Select at least 14 observed days within 84 days for a forecast.</p>:<>
 <div className="mt-4 grid gap-6 lg:grid-cols-2">
 <div><h3 className="text-2xl font-bold">{fmt(sum(report.week))} estimated sales</h3>
 <p className="text-sm opacity-75">{date(report.last+1)} to {date(report.last+7)}</p>
 <div className="mt-4 flex items-end gap-1">{report.week.map((n,i)=><div key={i} className="flex-1 text-center text-xs" title={date(report.last+1+i)+' · '+fmt(n)+' sales'}>{fmt(n)}<div className="my-1 rounded-t bg-indigo-500" style={{height:Math.max(2,n/Math.max(1,...report.week)*54)}}/>{date(report.last+i+1).slice(5)}</div>)}</div></div>
 <div className="space-y-2 text-sm"><strong>Business insights</strong><p>{report.message}</p><p>{report.top} leads the filtered selection with ${fmt(report.revenue)} in revenue.</p>
 <strong>Unusual sales days · {report.alerts.length}</strong><p>{report.alerts.length?report.alerts.slice(-3).map(r=>date(r.day)+' ('+fmt(r.sales)+' sales)').join(' · '):'No large departures from the fitted trend.'}</p></div></div>
 <p className="mt-4 text-xs opacity-75">Ridge regression on {report.coverage} observed days out of {report.span}. Outliers use robust residuals. {report.coverage<report.span?'Missing dates are excluded. Estimates assume sales on all seven days. ':''}Demo data is simulated. Estimates are illustrative.</p></>}
 </section>
}
