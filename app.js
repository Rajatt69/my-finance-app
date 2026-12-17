'use strict';
const $ = id => document.getElementById(id);
const KEY='myFinance.transactions.v2', LEGACY_KEY='myFinance.transactions.v1', BUDGET='myFinance.monthlyBudget.v1';
const cats={
  expense:['Food & dining','Transport','Groceries','Shopping','Bills & utilities','Rent','Health','Entertainment','Education','Travel','Personal care','Family','Subscriptions','Other'],
  income:['Salary','Freelance','Business','Interest','Gift','Refund','Other']
};
const currencies=[
  ['INR','Indian Rupee'],['AED','UAE Dirham'],['USD','US Dollar'],['GBP','British Pound'],['EUR','Euro'],
  ['ZAR','South African Rand'],['NGN','Nigerian Naira'],['PKR','Pakistani Rupee'],['BDT','Bangladeshi Taka'],
  ['NPR','Nepalese Rupee'],['LKR','Sri Lankan Rupee'],['PHP','Philippine Peso'],['EGP','Egyptian Pound'],
  ['SAR','Saudi Riyal'],['QAR','Qatari Riyal'],['KWD','Kuwaiti Dinar'],['OMR','Omani Rial'],['BHD','Bahraini Dinar'],
  ['CAD','Canadian Dollar'],['AUD','Australian Dollar'],['SGD','Singapore Dollar'],['MYR','Malaysian Ringgit'],
  ['THB','Thai Baht'],['JPY','Japanese Yen'],['CNY','Chinese Yuan'],['CHF','Swiss Franc'],['NZD','New Zealand Dollar'],
  ['HKD','Hong Kong Dollar'],['TRY','Turkish Lira'],['IDR','Indonesian Rupiah'],['KRW','South Korean Won'],
  ['MXN','Mexican Peso'],['BRL','Brazilian Real'],['KES','Kenyan Shilling'],['GHS','Ghanaian Cedi'],['UGX','Ugandan Shilling'],
  ['TZS','Tanzanian Shilling'],['OTHER','Other currency...']
];
let transactions=[];
try {
  const current=localStorage.getItem(KEY);
  if(current) transactions=JSON.parse(current);
  else {
    const old=JSON.parse(localStorage.getItem(LEGACY_KEY)||'[]');
    transactions=Array.isArray(old)?old.map(t=>({...t,currency:(t.currency||'INR').toUpperCase(),description:t.description||t.title||t.category||'Unspecified payment'})):[];
    if(transactions.length) localStorage.setItem(KEY,JSON.stringify(transactions));
  }
  if(!Array.isArray(transactions)) transactions=[];
} catch { transactions=[]; }
let activeFilter='all';

function localDate(d=new Date()){
  const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
}
const today=()=>localDate();
const monthOf=d=>String(d||'').slice(0,7);
const thisMonth=()=>today().slice(0,7);
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fmt(n,code='INR'){
  try{return new Intl.NumberFormat('en-IN',{style:'currency',currency:code,maximumFractionDigits:2}).format(Number(n||0));}
  catch{return `${code} ${Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2})}`;}
}
function persist(){localStorage.setItem(KEY,JSON.stringify(transactions));render();}
function currencyOptions(){
  $('currency').innerHTML=currencies.map(([code,name])=>`<option value="${code}" ${code==='INR'?'selected':''}>${code} — ${name}</option>`).join('');
}
function updateCurrencyChoice(){
  $('customCurrencyWrap').classList.toggle('hidden',$('currency').value!=='OTHER');
}
function openForm(type){
  $('txType').value=type;
  $('formTitle').textContent=type==='expense'?'Add expense':'Add income';
  $('category').innerHTML=cats[type].map(c=>`<option>${esc(c)}</option>`).join('');
  $('date').value=today();$('description').value='';$('amount').value='';$('notes').value='';
  $('currency').value='INR';$('customCurrency').value='';updateCurrencyChoice();
  $('formPanel').classList.remove('hidden');$('formPanel').scrollIntoView({behavior:'smooth',block:'start'});$('description').focus();
}
$('addExpense').onclick=()=>openForm('expense');
$('addIncome').onclick=()=>openForm('income');
$('closeForm').onclick=()=>$('formPanel').classList.add('hidden');
$('currency').onchange=updateCurrencyChoice;

$('txForm').onsubmit=e=>{
  e.preventDefault();
  const rawCurrency=$('currency').value==='OTHER'?$('customCurrency').value.trim().toUpperCase():$('currency').value;
  if(!/^[A-Z]{3}$/.test(rawCurrency)){alert('Enter a valid 3-letter currency code, such as JPY.');return;}
  const amount=Number($('amount').value), description=$('description').value.trim();
  if(!(amount>0)){alert('Enter an amount greater than zero.');return;}
  if(!description){alert('Please describe what this payment was for.');$('description').focus();return;}
  const t={
    id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2)),
    type:$('txType').value,amount,currency:rawCurrency,description,
    category:$('category').value,date:$('date').value,method:$('method').value,
    notes:$('notes').value.trim(),createdAt:new Date().toISOString()
  };
  transactions.push(t);persist();$('formPanel').classList.add('hidden');
};

$('saveBudget').onclick=()=>{
  const n=Math.max(0,Number($('budget').value)||0);
  localStorage.setItem(BUDGET,String(n));render();
};
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{
  activeFilter=b.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));
  renderTransactions();
});
$('monthFilter').onchange=renderTransactions;
$('search').oninput=renderTransactions;

function totalsByCurrency(items,net=false){
  const result={};
  for(const t of items){
    const code=(t.currency||'INR').toUpperCase();
    const sign=net?(t.type==='income'?1:-1):1;
    result[code]=(result[code]||0)+Number(t.amount||0)*sign;
  }
  return Object.entries(result).filter(([,v])=>Math.abs(v)>0.000001).sort((a,b)=>(a[0]==='INR'?-1:b[0]==='INR'?1:a[0].localeCompare(b[0])));
}
function totalsHtml(items,net=false){
  const list=totalsByCurrency(items,net);
  return list.length?list.map(([c,v])=>`<span class="total-chip">${esc(fmt(v,c))} <small style="font-weight:500;opacity:.8">${esc(c)}</small></span>`).join(''):'<span class="label">No records</span>';
}
function render(){
  const month=transactions.filter(t=>monthOf(t.date)===thisMonth());
  const income=month.filter(t=>t.type==='income'),expense=month.filter(t=>t.type==='expense');
  $('netTotals').innerHTML=totalsHtml(transactions,true);
  $('incomeTotals').innerHTML=totalsHtml(income);
  $('expenseTotals').innerHTML=totalsHtml(expense);

  const budget=Number(localStorage.getItem(BUDGET)||0);
  const spent=expense.filter(t=>(t.currency||'INR').toUpperCase()==='INR').reduce((a,t)=>a+Number(t.amount||0),0);
  $('budget').value=budget||'';
  $('budgetSpent').textContent=fmt(spent,'INR');
  const pct=budget?Math.min(100,spent/budget*100):0;
  $('budgetBar').style.width=pct+'%';
  $('budgetHint').textContent=budget?(spent>budget?`You are ${fmt(spent-budget,'INR')} over your INR budget.`:`${fmt(Math.max(0,budget-spent),'INR')} remaining (${Math.round(pct)}% used).`):'Set a budget to track your INR spending. Other currencies are tracked separately.';
  renderBreakdown(expense);
  renderMonthOptions();
  renderTransactions();
}
function renderBreakdown(expenses){
  const groups={};
  expenses.forEach(t=>{
    const category=t.category||'Other',code=(t.currency||'INR').toUpperCase();
    if(!groups[category])groups[category]={};
    groups[category][code]=(groups[category][code]||0)+Number(t.amount||0);
  });
  const rows=Object.entries(groups).sort((a,b)=>Object.values(b[1]).reduce((x,y)=>x+y,0)-Object.values(a[1]).reduce((x,y)=>x+y,0));
  $('breakdown').innerHTML=rows.length?rows.map(([category,byCurrency])=>{
    const values=Object.entries(byCurrency).sort((a,b)=>a[0]==='INR'?-1:b[0]==='INR'?1:a[0].localeCompare(b[0])).map(([c,v])=>fmt(v,c)).join(' · ');
    return `<div class="break-row"><span>${esc(category)}</span><b style="text-align:right">${esc(values)}</b></div>`;
  }).join(''):'<div class="empty">No expenses recorded this month.</div>';
  $('breakdownMonth').textContent=thisMonth();
}
function renderMonthOptions(){
  const sel=$('monthFilter'),old=sel.value;
  const months=[...new Set([thisMonth(),...transactions.map(t=>monthOf(t.date))])].filter(Boolean).sort().reverse();
  sel.innerHTML=months.map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('');
  if(months.includes(old))sel.value=old;
}
function renderTransactions(){
  const selectedMonth=$('monthFilter').value||thisMonth();
  const search=$('search').value.trim().toLowerCase();
  const list=transactions.filter(t=>
    monthOf(t.date)===selectedMonth&&(activeFilter==='all'||t.type===activeFilter)&&
    (!search||[t.description,t.category,t.notes,t.method,t.currency].some(v=>String(v||'').toLowerCase().includes(search)))
  ).sort((a,b)=>b.date.localeCompare(a.date)||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  $('transactions').innerHTML=list.length?list.map(t=>{
    const c=(t.currency||'INR').toUpperCase();
    return `<div class="tx">
      <div class="bubble">${t.type==='income'?'↙':'↗'}</div>
      <div class="txinfo"><b>${esc(t.description||t.title||'Unspecified payment')}</b><small>${esc(t.category||'Other')} · ${esc(t.method||'Other')} · ${esc(t.date)} · ${esc(c)}</small></div>
      <span class="amount ${t.type}">${t.type==='income'?'+':'−'}${esc(fmt(t.amount,c))}</span>
      <button class="danger" title="Delete transaction" aria-label="Delete transaction" data-delete="${esc(t.id)}" style="padding:8px;margin-left:1px">×</button>
    </div>`;
  }).join(''):'<div class="empty">No transactions for this selection.</div>';
  document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{
    if(confirm('Delete this transaction?')){transactions=transactions.filter(t=>String(t.id)!==b.dataset.delete);persist();}
  });
}
function download(name,content,type){
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([content],{type}));
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
$('exportCsv').onclick=()=>{
  const cols=['date','type','amount','currency','description','category','method','notes'];
  const csv=[cols.join(','),...transactions.map(t=>cols.map(k=>'"'+String(t[k]??'').replace(/"/g,'""')+'"').join(','))].join('\r\n');
  download('my-finance-transactions.csv','\ufeff'+csv,'text/csv;charset=utf-8');
};
$('backup').onclick=()=>download('my-finance-backup.json',JSON.stringify({
  app:'My Finance',version:2,exportedAt:new Date().toISOString(),transactions,budget:localStorage.getItem(BUDGET)||'0'
},null,2),'application/json');
$('restoreBtn').onclick=()=>$('restoreFile').click();
$('restoreFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    const data=JSON.parse(await file.text());
    if(!Array.isArray(data.transactions))throw new Error('Invalid file');
    const restored=data.transactions.map(t=>({
      ...t,currency:/^[A-Za-z]{3}$/.test(t.currency||'INR')?String(t.currency||'INR').toUpperCase():'INR',
      description:String(t.description||t.title||t.category||'Unspecified payment')
    }));
    if(!confirm('Restore this backup? Current transactions will be replaced.'))return;
    transactions=restored;localStorage.setItem(BUDGET,String(data.budget||0));persist();alert('Backup restored successfully.');
  }catch{alert('This backup file is not valid.');}
  e.target.value='';
};
currencyOptions();
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
render();