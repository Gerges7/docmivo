// Owner-entered monthly cash snapshots. Not a payment ledger or tax report.
export const fields=Object.freeze(['subscriptions','advertising','infrastructure','providers','other']);
export const currencies=Object.freeze(['USD','EGP']);
const maxMinor=100_000_000_000;
export function validPeriod(month,currency,now=Date.now()){
 return typeof month==='string'&&/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)&&month>='2020-01'&&month<=new Date(now).toISOString().slice(0,7)&&currencies.includes(currency);
}
export function parseMoney(value){
 if(value==='')return null;
 if(typeof value!=='string'||!/^\d{1,10}(?:\.\d{1,2})?$/.test(value))throw Error('invalid_amount');
 const [whole,fraction='']=value.split('.'),minor=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 if(!Number.isSafeInteger(minor)||minor>maxMinor)throw Error('invalid_amount');
 return minor;
}
export function validAmounts(value){
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).sort().join(',')===[...fields].sort().join(',')&&fields.every(k=>value[k]===null||Number.isSafeInteger(value[k])&&value[k]>=0&&value[k]<=maxMinor);
}
export function cashResult(a){
 return validAmounts(a)&&fields.every(k=>a[k]!==null)?a.subscriptions+a.advertising-a.infrastructure-a.providers-a.other:null;
}
export function initFinance(sql){
 sql.exec('CREATE TABLE IF NOT EXISTS commercial_cash_snapshots (month TEXT NOT NULL, currency TEXT NOT NULL, revision INTEGER NOT NULL, recorded_at INTEGER NOT NULL, actor TEXT NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(month,currency,revision))');
}
const decode=r=>({revision:r.revision,recordedAt:r.recorded_at,amounts:JSON.parse(r.payload)});
export function financeSnapshot(sql,month,currency){
 const rows=sql.exec('SELECT revision,recorded_at,payload FROM commercial_cash_snapshots WHERE month=? AND currency=? ORDER BY revision DESC LIMIT 10',month,currency).toArray().map(decode);
 return {month,currency,revision:rows[0]?.revision??0,amounts:rows[0]?.amounts??Object.fromEntries(fields.map(k=>[k,null])),history:rows};
}
export function saveFinance(sql,owner,now,input){
 if(!validPeriod(input.month,input.currency,now)||!Number.isSafeInteger(input.revision)||input.revision<0||!validAmounts(input.amounts))return {ok:false,error:'invalid_finance'};
 const current=financeSnapshot(sql,input.month,input.currency);
 if(current.revision!==input.revision)return {ok:false,error:'finance_conflict'};
 if(current.revision>=100)return {ok:false,error:'revision_limit'};
 const payload=JSON.stringify(Object.fromEntries(fields.map(k=>[k,input.amounts[k]])));
 if(current.revision&&payload===JSON.stringify(current.amounts))return {ok:true,result:'unchanged',snapshot:current};
 sql.exec('INSERT INTO commercial_cash_snapshots(month,currency,revision,recorded_at,actor,payload) VALUES(?,?,?,?,?,?)',input.month,input.currency,current.revision+1,now,owner,payload);
 return {ok:true,result:'saved',snapshot:financeSnapshot(sql,input.month,input.currency)};
}
