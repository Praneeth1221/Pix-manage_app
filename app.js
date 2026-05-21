
// 1) Create a Supabase project.
// 2) Run supabase-schema.sql in SQL Editor.
// 3) Replace these two values with Project URL and anon public key.
const SUPABASE_URL = 'https://cnsusddlyuytathazxaz.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNuc3VzZGRseXV5dGF0aGF6eGF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxOTU4OTIsImV4cCI6MjA5NDc3MTg5Mn0.P3GqSlRw3FU2Ld3TD2av6t86D5UXTHaCPiNG6qJ0ChQ'; 
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = id => document.getElementById(id);
const money = n => `LKR ${Number(n || 0).toLocaleString('en-LK')}`;
const todayISO = () => new Date().toISOString().slice(0,10);
const dateHuman = d => new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
const dateCode = d => new Date(d).toLocaleDateString('en-GB').replaceAll('/','');

window.addEventListener('DOMContentLoaded', async () => {
  $('qDate').value = todayISO(); $('iDate').value = todayISO(); $('aDate').value = todayISO();
  $('iNumber').value = `INV-${dateCode(todayISO())}-001`;
  await generateQuotationNumber(); bindLiveInputs(); renderAll(); refreshTables();
});

document.querySelectorAll('.navBtn').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.navBtn,.page').forEach(x => x.classList.remove('active'));
  btn.classList.add('active'); $(btn.dataset.page).classList.add('active');
  refreshTables();
}));

function bindLiveInputs(){
  document.querySelectorAll('input,textarea,select').forEach(el => el.addEventListener('input', renderAll));
  document.querySelectorAll('input[type=date]').forEach(el => el.addEventListener('change', renderAll));
}

async function generateQuotationNumber(){
  const { data } = await db.from('quotations').select('quotation_number').like('quotation_number', 'PIX-QT-%');
  let nextNum = 1100;
  if (data && data.length > 0) {
    const nums = data.map(x => {
      const parts = x.quotation_number.split('-');
      const num = parseInt(parts[2], 10);
      return isNaN(num) ? 0 : num;
    });
    const maxNum = Math.max(...nums);
    if (maxNum >= 1100) {
      nextNum = maxNum + 1;
    }
  }
  $('qNumber').value = `PIX-QT-${nextNum}`;
}

function logoHTML(){ return `<div class="docLogo"><img src="logo.png" alt="Pixhub Logo" onerror="this.style.display='none'"></div>`; }

function renderAll(){ renderQuotation(); renderInvoice(); renderAgreement(); }
function renderQuotation(){
  const price=+$('qPrice').value||0, adv=price/2, bal=price-adv;
  const items = $('qIncludes').value.split('\n').filter(Boolean).map(x=>`<tr><td class="blue">✓</td><td>${x}</td></tr>`).join('');
  $('quotationPreview').innerHTML = `${logoHTML()}<div class="docTop"><div><b class="blue">Client Name</b><br>${$('qClient').value||'Client Name'}</div><div><b class="blue">Quotation No.</b><br>${$('qNumber').value}</div><div><b class="blue">Date</b><br>${dateHuman($('qDate').value)}</div></div><h1 class="docTitle">${$('qTitle').value}</h1><div class="tagline">Pixhub Solutions | Marketing. Systems. Growth.</div><div class="line"></div><table class="docTable"><tr><th>Package Name</th><td>${$('qPackage').value}</td></tr><tr><th>Service</th><td>${$('qService').value}</td></tr></table><h3 class="sectionTitle">Package Includes</h3><table class="docTable">${items}</table><table class="docTable"><tr><th>Package Price</th><td class="priceBox">${money(price)}</td></tr><tr><th>Yearly Renewal</th><td><b>${money($('qRenewal').value)}</b> per year</td></tr></table><h3 class="sectionTitle">Payment Terms</h3><table class="docTable"><tr><th>01</th><td>50% advance payment before starting the project</td><td>${money(adv)}</td></tr><tr><th>02</th><td>50% final payment after website finalization</td><td>${money(bal)}</td></tr></table><div class="note"><b>Note:</b> Final website delivery will be done after full payment is completed.</div><h3 class="sectionTitle">Terms & Conditions</h3><table class="docTable"><tr><td>• This quotation is valid for ${$('qValid').value} days from the date of issue.<br>• Prices are subject to change without prior notice.<br>• Any additional requirements beyond this quotation may incur additional charges.</td></tr></table><div class="footer"><span>Prepared by Pixhub Solutions</span><span>Thank you for choosing Pixhub Solutions.</span><b>PIXhub.lk</b></div>`;
}
function renderInvoice(){
  const total=+$('iTotal').value||0, adv=+$('iAdvance').value||0, paid=+$('iBalancePaid').value||0;
  const due=Math.max(total-adv-paid,0);
  const dueRow = due > 0
    ? `<tr><th>Pending Balance</th><td class="priceBox">${money(due)}</td></tr>`
    : `<tr><th>Payment Status</th><td class="paidBox">Fully Paid</td></tr>`;
  $('invoicePreview').innerHTML = `${logoHTML()}<div class="docTop"><div><b class="blue">Client Name</b><br>${$('iClient').value||'Client Name'}</div><div><b class="blue">Invoice No.</b><br>${$('iNumber').value}</div><div><b class="blue">Date</b><br>${dateHuman($('iDate').value)}</div></div><h1 class="docTitle">Invoice</h1><div class="tagline">Pixhub Solutions | Marketing. Systems. Growth.</div><div class="line"></div><table class="docTable"><tr><th>Service</th><td>${$('iService').value}</td></tr><tr><th>Total Amount</th><td>${money(total)}</td></tr><tr><th>Advance Paid</th><td>${money(adv)}</td></tr><tr><th>Balance Paid</th><td>${money(paid)}</td></tr>${dueRow}</table><h3 class="sectionTitle">Bank Details</h3><table class="docTable"><tr><th>Account Name</th><td>Pixhub Solutions</td></tr><tr><th>Email</th><td>pixhubsolutions@gmail.com</td></tr><tr><th>Website</th><td>www.pixhub.lk</td></tr></table><div class="footer"><span>Prepared by Pixhub Solutions</span><span>Thank you for your business.</span><b>PIXhub.lk</b></div>`;
}
function renderAgreement(){
  $('agreementPreview').innerHTML = `${logoHTML()}<h1 class="docTitle">Service Agreement</h1><div class="tagline">Agreement Date: ${dateHuman($('aDate').value)} | Quotation No: ${$('aQuoteSearch').value}</div><div class="line"></div><p>This Service Agreement is made between <b>Pixhub Solutions</b> and <b>${$('aClient').value||'Client Name'}</b>.</p><table class="docTable"><tr><th>Client Name</th><td>${$('aClient').value}</td></tr><tr><th>Company Name</th><td>${$('aCompany').value}</td></tr><tr><th>Address</th><td>${$('aAddress').value}</td></tr><tr><th>Contact No</th><td>${$('aContact').value}</td></tr><tr><th>Service Name</th><td>${$('aService').value}</td></tr></table><h3 class="sectionTitle">Project Cost</h3><table class="docTable"><tr><th>Total Project Value</th><td>${money($('aTotal').value)}</td></tr><tr><th>Advance Payment</th><td>${money($('aAdvance').value)}</td></tr><tr><th>Balance Payment</th><td>${money($('aBalance').value)}</td></tr></table><h3 class="sectionTitle">Terms</h3><p>The project will begin after receiving the agreed advance payment. The balance payment should be completed before final delivery, publishing, or handover. Any additional work outside the agreed scope may include extra charges.</p><br><br><table class="docTable"><tr><td>Client Signature:<br><br>________________________</td><td>Service Provider Signature:<br><br>________________________</td></tr></table><div class="footer"><span>Pixhub Solutions</span><span>pixhubsolutions@gmail.com</span><b>PIXhub.lk</b></div>`;
}

async function saveQuotation(){
  const creator=$('qCreator').value;
  if(!creator){
    alert('Please select a Creator before saving.');
    return;
  }
  const price=+$('qPrice').value||0;
  const row={quotation_number:$('qNumber').value,client_name:$('qClient').value,creator:creator,quotation_date:$('qDate').value,title:$('qTitle').value,package_name:$('qPackage').value,service:$('qService').value,package_price:price,yearly_renewal:+$('qRenewal').value||0,valid_days:+$('qValid').value||30,includes:$('qIncludes').value,advance_amount:price/2,balance_amount:price/2,balance_paid:false};
  const {error}=await db.from('quotations').upsert(row,{onConflict:'quotation_number'}); if(error) return alert(error.message);
  await addProjectFromQuotation(true); alert('Quotation saved'); await generateQuotationNumber(); refreshTables();
}
async function loadInvoiceFromQuotation(){
  const no=$('iQuoteSearch').value.trim(); const {data,error}=await db.from('quotations').select('*').eq('quotation_number',no).single(); if(error) return alert('Quotation not found');
  $('iClient').value=data.client_name; $('iService').value=data.service; $('iTotal').value=data.package_price; $('iAdvance').value=data.advance_amount; $('iNumber').value=`INV-${data.quotation_number.replace('PIX-','')}`; renderInvoice();
}
async function saveInvoice(){
  const row={invoice_number:$('iNumber').value,quotation_number:$('iQuoteSearch').value||null,invoice_date:$('iDate').value,client_name:$('iClient').value,service:$('iService').value,total_amount:+$('iTotal').value||0,advance_paid:+$('iAdvance').value||0,balance_paid_amount:+$('iBalancePaid').value||0};
  const {error}=await db.from('invoices').upsert(row,{onConflict:'invoice_number'}); if(error) return alert(error.message);
  const pending = Math.max((+$('iTotal').value||0) - (+$('iAdvance').value||0) - (+$('iBalancePaid').value||0), 0);
  if($('iQuoteSearch').value){
    await db.from('quotations').update({balance_paid: pending <= 0}).eq('quotation_number',$('iQuoteSearch').value);
  }
  alert('Invoice saved'); refreshTables();
}
async function loadAgreementFromQuotation(){
  const no=$('aQuoteSearch').value.trim(); const {data,error}=await db.from('quotations').select('*').eq('quotation_number',no).single(); if(error) return alert('Quotation not found');
  $('aClient').value=data.client_name; $('aService').value=data.service; $('aTotal').value=data.package_price; $('aAdvance').value=data.advance_amount; $('aBalance').value=data.balance_amount; renderAgreement();
}
async function saveAgreement(){
  const row={quotation_number:$('aQuoteSearch').value,agreement_date:$('aDate').value,client_name:$('aClient').value,company_name:$('aCompany').value,address:$('aAddress').value,contact_no:$('aContact').value,service_name:$('aService').value,total_project_value:+$('aTotal').value||0,advance_payment:+$('aAdvance').value||0,balance_payment:+$('aBalance').value||0};
  const {error}=await db.from('agreements').upsert(row,{onConflict:'quotation_number'}); if(error) return alert(error.message);
  alert('Agreement saved'); refreshTables();
}
async function addProjectFromQuotation(silent=false){
  const no = silent ? $('qNumber').value : $('projectQuoteNo').value.trim();
  const {data,error}=await db.from('quotations').select('*').eq('quotation_number',no).single(); if(error){ if(!silent) alert('Quotation not found'); return; }
  await db.from('projects').upsert({quotation_number:no,client_name:data.client_name,service:data.service,project_value:data.package_price,status:'Ongoing'},{onConflict:'quotation_number'});
  if(!silent) alert('Project added'); refreshTables();
}
async function finishProject(no){
  const {error}=await db.from('projects').update({status:'Finished',finished_at:todayISO()}).eq('quotation_number',no); if(error) return alert(error.message); refreshTables();
}
async function refreshTables(){
  const q=(await db.from('quotations').select('*').order('created_at',{ascending:false})).data||[];
  const p=(await db.from('projects').select('*').order('created_at',{ascending:false})).data||[];
  const a=(await db.from('agreements').select('*').order('renewal_date',{ascending:true})).data||[];
  const invoices=(await db.from('invoices').select('*')).data||[];

  function paidForQuotation(quotationNumber){
    return invoices
      .filter(inv => inv.quotation_number === quotationNumber)
      .reduce((sum, inv) => Math.max(sum, (+inv.advance_paid||0) + (+inv.balance_paid_amount||0)), 0);
  }
  function pendingForQuotation(x){
    const paid = paidForQuotation(x.quotation_number);
    if(paid > 0) return Math.max((+x.package_price||0) - paid, 0);
    return x.balance_paid ? 0 : (+x.balance_amount||0);
  }

  const pendingRows = q
    .map(x => ({...x, pending_amount: pendingForQuotation(x)}))
    .filter(x => x.pending_amount > 0);

  $('dashQuotes').textContent=q.length;
  $('dashPending').textContent=pendingRows.length;
  $('dashProjects').textContent=p.filter(x=>x.status==='Ongoing').length;
  $('dashRenewals').textContent=a.length;

  $('oldQuotationTable').innerHTML=table(['Quotation No','Date','Client','Service','Total','Yearly Renewal','Balance'], q.map(x=>[
    x.quotation_number,
    dateHuman(x.quotation_date),
    x.client_name,
    x.service,
    money(x.package_price),
    money(x.yearly_renewal),
    pendingForQuotation(x) > 0 ? money(pendingForQuotation(x)) : 'Paid'
  ]));

  $('pendingTable').innerHTML=table(['Quotation No','Client','Service','Total','Paid Amount','Pending Balance'], pendingRows.map(x=>[
    x.quotation_number,
    x.client_name,
    x.service,
    money(x.package_price),
    money(Math.max((+x.package_price||0) - x.pending_amount, 0)),
    money(x.pending_amount)
  ]));

  $('projectsTable').innerHTML=table(['Quotation No','Client','Service','Value','Status','Action'], p.map(x=>[x.quotation_number,x.client_name,x.service,money(x.project_value),x.status,x.status==='Ongoing'?`<button class="smallBtn danger" onclick="finishProject('${x.quotation_number}')">Finish Project</button>`:'Finished']));

  $('renewalTable').innerHTML=table(['Quotation No','Client','Agreement Date','Renewal Date','Service','Yearly Renewal Price','Renewal Quote'], a.map(x=>{
    const quotation = q.find(item => item.quotation_number === x.quotation_number) || {};
    return [
      x.quotation_number,
      x.client_name,
      dateHuman(x.agreement_date),
      dateHuman(x.renewal_date),
      x.service_name,
      money(quotation.yearly_renewal || 0),
      `<button class="smallBtn" onclick="createRenewalQuotation('${x.quotation_number}')">Create Renewal</button>`
    ];
  }));
}
function table(head, rows){ if(!rows.length) return '<p>No data found.</p>'; return `<table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }
async function createRenewalQuotation(no){
  const {data}=await db.from('quotations').select('*').eq('quotation_number',no).single(); if(!data) return alert('Original quotation not found');
  document.querySelector('[data-page="quotation"]').click(); await generateQuotationNumber(); $('qClient').value=data.client_name; $('qCreator').value=''; $('qTitle').value='Quotation - Yearly Renewal'; $('qPackage').value='Yearly Renewal'; $('qService').value='Website Annual Renewal'; $('qPrice').value=data.yearly_renewal; $('qRenewal').value=data.yearly_renewal; $('qIncludes').value='Domain renewal\nHosting renewal\nSSL support\nBasic technical support'; renderQuotation();
}
function downloadPdf(elementId, fileName){
  const element=$(elementId); html2pdf().set({margin:0,filename:`${fileName}-${Date.now()}.pdf`,image:{type:'jpeg',quality:0.98},html2canvas:{scale:2,useCORS:true},jsPDF:{unit:'pt',format:'a4',orientation:'portrait'}}).from(element).save();
}