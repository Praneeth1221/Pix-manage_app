const SUPABASE_URL = 'https://cnsusddlyuytathazxaz.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNuc3VzZGRseXV5dGF0aGF6eGF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxOTU4OTIsImV4cCI6MjA5NDc3MTg5Mn0.P3GqSlRw3FU2Ld3TD2av6t86D5UXTHaCPiNG6qJ0ChQ'; 
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = id => document.getElementById(id);
const slash = String.fromCharCode(47);

const money = (n, showUsd = false, rate = 300) => {
  return `LKR ${Number(n || 0).toLocaleString('en-LK')}`;
};

const todayISO = () => new Date().toISOString().slice(0,10);
const dateHuman = d => new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
const dateCode = d => new Date(d).toLocaleDateString('en-GB').replaceAll(slash,'');

window.addEventListener('DOMContentLoaded', async () => {
  $('qDate').value = todayISO(); 
  $('iDate').value = todayISO(); 
  $('aDate').value = todayISO();
  $('iNumber').value = `INV-${dateCode(todayISO())}-001`;
  await generateQuotationNumber(); 
  bindLiveInputs(); 
  await loadSettings();
  renderAll(); 
  refreshTables();
});

document.querySelectorAll('.navBtn').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.navBtn,.page').forEach(x => x.classList.remove('active'));
  btn.classList.add('active'); 
  $(btn.dataset.page).classList.add('active');
  refreshTables();
}));

function bindLiveInputs(){
  document.querySelectorAll('input,textarea,select').forEach(el => el.addEventListener('input', renderAll));
  document.querySelectorAll('input[type=date],input[type=checkbox]').forEach(el => el.addEventListener('change', renderAll));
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

function renderAll(){ 
  renderQuotation(); 
  renderInvoice(); 
  renderAgreement(); 
}

function toggleServiceTypeFields() {
  const type = $('qServiceType').value;
  if (type === 'web_dev') {
    $('webDevPricingGroup').style.display = 'block';
    $('socialMediaPricingGroup').style.display = 'none';
  } else if (type === 'social_media') {
    $('webDevPricingGroup').style.display = 'none';
    $('socialMediaPricingGroup').style.display = 'block';
  } else {
    $('webDevPricingGroup').style.display = 'block';
    $('socialMediaPricingGroup').style.display = 'block';
  }
  renderAll();
}

function renderQuotation(){
  const serviceType = $('qServiceType').value;
  const showUsd = $('qShowUsd').checked;
  const rate = +$('qUsdRate').value || 0;
  
  const webPrice = +$('qPrice').value || 0;
  const webRenewal = +$('qRenewal').value || 0;
  const smPrice = +$('qSocialMediaPrice').value || 0;
  const smDuration = +$('qSocialMediaDuration').value || 1;
  
  let pricingHTML = '';
  let termsHTML = '';
  const sl = slash;
  
  if (serviceType === 'web_dev') {
    pricingHTML = `<tr><th>Package Price</th><td class="priceBox">${money(webPrice, showUsd, rate)}<${sl}td><${sl}tr><tr><th>Yearly Renewal</th><td><b>${money(webRenewal, showUsd, rate)}</b> per year<${sl}td><${sl}tr>`;
    termsHTML = `<tr><th>01</th><td>50% advance payment before starting the project<${sl}td><td>${money(webPrice * 0.5, showUsd, rate)}<${sl}td><${sl}tr><tr><th>02</th><td>50% final payment after website finalization<${sl}td><td>${money(webPrice * 0.5, showUsd, rate)}<${sl}td><${sl}tr>`;
  } else if (serviceType === 'social_media') {
    pricingHTML = `<tr><th>Monthly Retainer Price</th><td class="priceBox">${money(smPrice, showUsd, rate)} per month<${sl}td><${sl}tr><tr><th>Contract Duration</th><td><b>${smDuration}</b> months<${sl}td><${sl}tr><tr><th>Total Project Value</th><td><b>${money(smPrice * smDuration, showUsd, rate)}</b><${sl}td><${sl}tr>`;
    termsHTML = `<tr><th>01</th><td>Monthly payment at the beginning of each billing cycle<${sl}td><td>${money(smPrice, showUsd, rate)} per month<${sl}td><${sl}tr>`;
  } else {
    pricingHTML = `<tr><th>Website Development Price (One-time)</th><td>${money(webPrice, showUsd, rate)}<${sl}td><${sl}tr><tr><th>Yearly Renewal (Website)</th><td><b>${money(webRenewal, showUsd, rate)}</b> per year<${sl}td><${sl}tr><tr><th>Social Media Retainer (Monthly)</th><td class="priceBox">${money(smPrice, showUsd, rate)} per month<${sl}td><${sl}tr><tr><th>Social Media Duration</th><td><b>${smDuration}</b> months<${sl}td><${sl}tr><tr><th>Total Combined Value</th><td><b>${money(webPrice + (smPrice * smDuration), showUsd, rate)}</b><${sl}td><${sl}tr>`;
    termsHTML = `<tr><th>01</th><td>50% Web Development advance payment before starting<${sl}td><td>${money(webPrice * 0.5, showUsd, rate)}<${sl}td><${sl}tr><tr><th>02</th><td>50% Web Development final payment after finalization<${sl}td><td>${money(webPrice * 0.5, showUsd, rate)}<${sl}td><${sl}tr><tr><th>03</th><td>Social Media Retainer paid monthly at the beginning of each cycle<${sl}td><td>${money(smPrice, showUsd, rate)} per month<${sl}td><${sl}tr>`;
  }
  
  const items = $('qIncludes').value.split('\n').filter(Boolean).map(x=>`<tr><td class="blue">✓<${sl}td><td>${x}<${sl}td><${sl}tr>`).join('');
  
  let tcList = `• This quotation is valid for ${$('qValid').value} days from the date of issue.<br>• Prices are subject to change without prior notice.<br>• Any additional requirements beyond this quotation may incur additional charges.`;
  if (showUsd) {
    const pegSuffix = rate > 0 ? ` (Pegged at $1 = LKR ${rate})` : '';
    tcList += `<br>• Costs are subject to change based on the USD exchange rate fluctuations${pegSuffix}.`;
  }
  
  $('quotationPreview').innerHTML = `<div class="docHeader">${logoHTML()}<div class="docTop"><div><b class="blue">Client Name<${sl}b><br>${$('qClient').value||'Client Name'}<${sl}div><div><b class="blue">Quotation No.<${sl}b><br>${$('qNumber').value}<${sl}div><div><b class="blue">Date<${sl}b><br>${dateHuman($('qDate').value)}<${sl}div><${sl}div><${sl}div><h1 class="docTitle">${$('qTitle').value}<${sl}h1><div class="tagline">Pixhub Solutions | Marketing. Systems. Growth.<${sl}div><div class="line"><${sl}div><table class="docTable"><tr><th>Package Name<${sl}th><td>${$('qPackage').value}<${sl}td><${sl}tr><tr><th>Service<${sl}th><td>${$('qService').value}<${sl}td><${sl}tr><${sl}table><h3 class="sectionTitle">Package Includes<${sl}h3><table class="docTable includesTable">${items}<${sl}table><h3 class="sectionTitle">Investment & Pricing Model<${sl}h3><table class="docTable">${pricingHTML}<${sl}table><h3 class="sectionTitle">Payment Terms<${sl}h3><table class="docTable">${termsHTML}<${sl}table><h3 class="sectionTitle">Terms & Conditions<${sl}h3><table class="docTable"><tr><td>${tcList}<${sl}td><${sl}tr><${sl}table><div class="footer"><span>Prepared by Pixhub Solutions<${sl}span><span>Thank you for choosing Pixhub Solutions.<${sl}span><b>PIXhub.lk<${sl}b><${sl}div>`;
}

function renderInvoice(){
  const total=+$('iTotal').value||0, adv=+$('iAdvance').value||0, paid=+$('iBalancePaid').value||0;
  const due=Math.max(total-adv-paid,0);
  const sl = slash;
  
  const preview = $('invoicePreview');
  const showUsd = preview.dataset.showUsd === 'true';
  const rate = +preview.dataset.usdRate || 0;
  
  const dueRow = due > 0
    ? `<tr><th>Pending Balance<${sl}th><td class="priceBox">${money(due, showUsd, rate)}<${sl}td><${sl}tr>`
    : `<tr><th>Payment Status<${sl}th><td class="paidBox">Fully Paid<${sl}td><${sl}tr>`;
    
  $('invoicePreview').innerHTML = `<div class="docHeader">${logoHTML()}<div class="docTop"><div><b class="blue">Client Name<${sl}b><br>${$('iClient').value||'Client Name'}<${sl}div><div><b class="blue">Invoice No.<${sl}b><br>${$('iNumber').value}<${sl}div><div><b class="blue">Date<${sl}b><br>${dateHuman($('iDate').value)}<${sl}div><${sl}div><${sl}div><h1 class="docTitle">Invoice<${sl}h1><div class="tagline">Pixhub Solutions | Marketing. Systems. Growth.<${sl}div><div class="line"><${sl}div><table class="docTable"><tr><th>Service<${sl}th><td>${$('iService').value}<${sl}td><${sl}tr><tr><th>Total Amount<${sl}th><td>${money(total, showUsd, rate)}<${sl}td><${sl}tr><tr><th>Advance Paid<${sl}th><td>${money(adv, showUsd, rate)}<${sl}td><${sl}tr><tr><th>Balance Paid<${sl}th><td>${money(paid, showUsd, rate)}<${sl}td><${sl}tr>${dueRow}<${sl}table><h3 class="sectionTitle">Bank Details<${sl}h3><table class="docTable"><tr><th>Account Name<${sl}th><td>Pixhub Solutions<${sl}td><${sl}tr><tr><th>Email<${sl}th><td>pixhubsolutions@gmail.com<${sl}td><${sl}tr><tr><th>Website<${sl}th><td>www.pixhub.lk<${sl}td><${sl}tr><${sl}table><div class="footer"><span>Prepared by Pixhub Solutions<${sl}span><span>Thank you for your business.<${sl}span><b>PIXhub.lk<${sl}b><${sl}div>`;
}

function renderAgreement(){
  const preview = $('agreementPreview');
  const showUsd = preview.dataset.showUsd === 'true';
  const rate = +preview.dataset.usdRate || 0;
  const serviceType = preview.dataset.serviceType || 'web_dev';
  const sl = slash;
  
  let costTableHTML = '';
  if (serviceType === 'web_dev') {
    costTableHTML = `<table class="docTable"><tr><th>Total Project Value</th><td>${money($('aTotal').value, showUsd, rate)}<${sl}td><${sl}tr><tr><th>Advance Payment</th><td>${money($('aAdvance').value, showUsd, rate)}<${sl}td><${sl}tr><tr><th>Balance Payment</th><td>${money($('aBalance').value, showUsd, rate)}<${sl}td><${sl}tr><${sl}table>`;
  } else if (serviceType === 'social_media') {
    const smPrice = +preview.dataset.smPrice || 0;
    const smDuration = +preview.dataset.smDuration || 1;
    costTableHTML = `<table class="docTable"><tr><th>Monthly Retainer Price</th><td>${money(smPrice, showUsd, rate)} per month<${sl}td><${sl}tr><tr><th>Contract Duration</th><td>${smDuration} months<${sl}td><${sl}tr><tr><th>Total Agreement Value</th><td>${money(smPrice * smDuration, showUsd, rate)}<${sl}td><${sl}tr><${sl}table>`;
  } else {
    const smPrice = +preview.dataset.smPrice || 0;
    const smDuration = +preview.dataset.smDuration || 1;
    const webPrice = +preview.dataset.webPrice || 0;
    costTableHTML = `<table class="docTable"><tr><th>Website Development Price (One-time)</th><td>${money(webPrice, showUsd, rate)}<${sl}td><${sl}tr><tr><th>Website Advance Payment</th><td>${money(webPrice * 0.5, showUsd, rate)}<${sl}td><${sl}tr><tr><th>Website Balance Payment</th><td>${money(webPrice * 0.5, showUsd, rate)}<${sl}td><${sl}tr><tr><th>Social Media Monthly Retainer</th><td>${money(smPrice, showUsd, rate)} per month<${sl}td><${sl}tr><tr><th>Social Media Duration</th><td>${smDuration} months<${sl}td><${sl}tr><tr><th>Total Agreement Value</th><td>${money(+$('aTotal').value, showUsd, rate)}<${sl}td><${sl}tr><${sl}table>`;
  }
  
  let agreementTerms = 'The project will begin after receiving the agreed advance payment. The balance payment should be completed before final delivery, publishing, or handover. Any additional work outside the agreed scope may include extra charges.';
  if (showUsd) {
    const pegSuffix = rate > 0 ? ` (Pegged at $1 = LKR ${rate})` : '';
    agreementTerms += ` Costs are subject to change based on the USD exchange rate fluctuations${pegSuffix}.`;
  }
  
  $('agreementPreview').innerHTML = `${logoHTML()}<h1 class="docTitle">Service Agreement<${sl}h1><div class="tagline">Agreement Date: ${dateHuman($('aDate').value)} | Quotation No: ${$('aQuoteSearch').value}<${sl}div><div class="line"><${sl}div><p>This Service Agreement is made between <b>Pixhub Solutions</b> and <b>${$('aClient').value||'Client Name'}</b>.<${sl}p><table class="docTable"><tr><th>Client Name</th><td>${$('aClient').value}<${sl}td><${sl}tr><tr><th>Company Name</th><td>${$('aCompany').value}<${sl}td><${sl}tr><tr><th>Address</th><td>${$('aAddress').value}<${sl}td><${sl}tr><tr><th>Contact No</th><td>${$('aContact').value}<${sl}td><${sl}tr><tr><th>Service Name</th><td>${$('aService').value}<${sl}td><${sl}tr><${sl}table><h3 class="sectionTitle">Project Cost & Pricing Model<${sl}h3>${costTableHTML}<h3 class="sectionTitle">Terms<${sl}h3><p>${agreementTerms}<${sl}p><br><br><table class="docTable"><tr><td>Client Signature:<br><br>________________________<${sl}td><td>Service Provider Signature:<br><br>________________________<${sl}td><${sl}tr><${sl}table><div class="footer"><span>Pixhub Solutions<${sl}span><span>pixhubsolutions@gmail.com<${sl}span><b>PIXhub.lk</b><${sl}div>`;
}

async function saveQuotation(){
  const creator=$('qCreator').value;
  if(!creator){
    alert('Please select a Creator before saving.');
    return;
  }
  const serviceType = $('qServiceType').value;
  const smPrice = +$('qSocialMediaPrice').value || 0;
  const smDuration = +$('qSocialMediaDuration').value || 1;
  const usdRate = +$('qUsdRate').value || 0;
  const showUsd = $('qShowUsd').checked;
  const webPrice = +$('qPrice').value || 0;
  
  let adv = 0, bal = 0;
  if (serviceType === 'web_dev') {
    adv = webPrice * 0.5;
    bal = webPrice * 0.5;
  } else if (serviceType === 'social_media') {
    adv = 0;
    bal = 0;
  } else {
    adv = webPrice * 0.5;
    bal = webPrice * 0.5;
  }

  const row={
    quotation_number:$('qNumber').value,
    client_name:$('qClient').value,
    creator:creator,
    quotation_date:$('qDate').value,
    title:$('qTitle').value,
    package_name:$('qPackage').value,
    service:$('qService').value,
    package_price:webPrice,
    yearly_renewal:+$('qRenewal').value||0,
    valid_days:+$('qValid').value||30,
    includes:$('qIncludes').value,
    advance_amount:adv,
    balance_amount:bal,
    balance_paid:false,
    service_type:serviceType,
    social_media_price:smPrice,
    social_media_duration:smDuration,
    usd_rate:usdRate,
    show_usd:showUsd
  };
  const {error}=await db.from('quotations').upsert(row,{onConflict:'quotation_number'}); 
  if(error) return alert(error.message);
  await addProjectFromQuotation(true); 
  alert('Quotation saved'); 
  await generateQuotationNumber(); 
  refreshTables();
}

async function loadInvoiceFromQuotation(){
  const no=$('iQuoteSearch').value.trim(); 
  const {data,error}=await db.from('quotations').select('*').eq('quotation_number',no).single(); 
  if(error) return alert('Quotation not found');
  
  $('iClient').value=data.client_name; 
  $('iService').value=data.service; 
  
  let total = 0, adv = 0;
  if (data.service_type === 'web_dev') {
    total = data.package_price;
    adv = data.advance_amount;
  } else if (data.service_type === 'social_media') {
    total = data.social_media_price;
    adv = 0;
  } else {
    total = data.package_price + data.social_media_price;
    adv = data.advance_amount;
  }
  
  $('iTotal').value=total; 
  $('iAdvance').value=adv; 
  $('iNumber').value=`INV-${data.quotation_number.replace('PIX-','')}`;
  
  const preview = $('invoicePreview');
  preview.dataset.usdRate = data.usd_rate;
  preview.dataset.showUsd = data.show_usd;
  
  renderInvoice();
}

async function saveInvoice(){
  const row={invoice_number:$('iNumber').value,quotation_number:$('iQuoteSearch').value||null,invoice_date:$('iDate').value,client_name:$('iClient').value,service:$('iService').value,total_amount:+$('iTotal').value||0,advance_paid:+$('iAdvance').value||0,balance_paid_amount:+$('iBalancePaid').value||0};
  const {error}=await db.from('invoices').upsert(row,{onConflict:'invoice_number'}); 
  if(error) return alert(error.message);
  const pending = Math.max((+$('iTotal').value||0) - (+$('iAdvance').value||0) - (+$('iBalancePaid').value||0), 0);
  if($('iQuoteSearch').value){
    await db.from('quotations').update({balance_paid: pending <= 0}).eq('quotation_number',$('iQuoteSearch').value);
  }
  alert('Invoice saved'); 
  refreshTables();
}

async function loadAgreementFromQuotation(){
  const no=$('aQuoteSearch').value.trim(); 
  const {data,error}=await db.from('quotations').select('*').eq('quotation_number',no).single(); 
  if(error) return alert('Quotation not found');
  
  $('aClient').value=data.client_name; 
  $('aService').value=data.service; 
  
  let total = 0, adv = 0, bal = 0;
  if (data.service_type === 'web_dev') {
    total = data.package_price;
    adv = data.advance_amount;
    bal = data.balance_amount;
  } else if (data.service_type === 'social_media') {
    total = data.social_media_price * data.social_media_duration;
    adv = 0;
    bal = 0;
  } else {
    total = data.package_price + (data.social_media_price * data.social_media_duration);
    adv = data.advance_amount;
    bal = data.balance_amount;
  }
  
  $('aTotal').value=total; 
  $('aAdvance').value=adv; 
  $('aBalance').value=bal;
  
  const preview = $('agreementPreview');
  preview.dataset.usdRate = data.usd_rate;
  preview.dataset.showUsd = data.show_usd;
  preview.dataset.serviceType = data.service_type;
  preview.dataset.smPrice = data.social_media_price;
  preview.dataset.smDuration = data.social_media_duration;
  preview.dataset.webPrice = data.package_price;
  preview.dataset.webRenewal = data.yearly_renewal;
  
  renderAgreement();
}

async function saveAgreement(){
  const row={quotation_number:$('aQuoteSearch').value,agreement_date:$('aDate').value,client_name:$('aClient').value,company_name:$('aCompany').value,address:$('aAddress').value,contact_no:$('aContact').value,service_name:$('aService').value,total_project_value:+$('aTotal').value||0,advance_payment:+$('aAdvance').value||0,balance_payment:+$('aBalance').value||0};
  const {error}=await db.from('agreements').upsert(row,{onConflict:'quotation_number'}); 
  if(error) return alert(error.message);
  alert('Agreement saved'); 
  refreshTables();
}

async function addProjectFromQuotation(silent=false){
  const no = silent ? $('qNumber').value : $('projectQuoteNo').value.trim();
  const {data,error}=await db.from('quotations').select('*').eq('quotation_number',no).single(); 
  if(error){ 
    if(!silent) alert('Quotation not found'); 
    return; 
  }
  const projectVal = data.service_type === 'social_media' 
    ? data.social_media_price * data.social_media_duration 
    : data.package_price;
  await db.from('projects').upsert({quotation_number:no,client_name:data.client_name,service:data.service,project_value:projectVal,status:'Ongoing'},{onConflict:'quotation_number'});
  if(!silent) alert('Project added'); 
  refreshTables();
}

async function finishProject(no){
  const {error}=await db.from('projects').update({status:'Finished',finished_at:todayISO()}).eq('quotation_number',no); 
  if(error) return alert(error.message); 
  refreshTables();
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
    const totalVal = x.service_type === 'social_media' 
      ? x.social_media_price * x.social_media_duration 
      : x.package_price;
    if(paid > 0) return Math.max(totalVal - paid, 0);
    return x.balance_paid ? 0 : (x.service_type === 'social_media' ? totalVal : (+x.balance_amount||0));
  }

  const pendingRows = q
    .map(x => ({...x, pending_amount: pendingForQuotation(x)}))
    .filter(x => x.pending_amount > 0);

  $('dashQuotes').textContent=q.length;
  $('dashPending').textContent=pendingRows.length;
  $('dashProjects').textContent=p.filter(x=>x.status==='Ongoing').length;
  $('dashRenewals').textContent=a.length;

  $('oldQuotationTable').innerHTML=table(['Quotation No','Date','Client','Service','Total','Yearly Renewal','Balance','Action'], q.map(x=>{
    const totalVal = x.service_type === 'social_media' 
      ? x.social_media_price * x.social_media_duration 
      : x.package_price;
    return [
      x.quotation_number,
      dateHuman(x.quotation_date),
      x.client_name,
      x.service,
      money(totalVal, x.show_usd, x.usd_rate),
      money(x.yearly_renewal, x.show_usd, x.usd_rate),
      pendingForQuotation(x) > 0 ? money(pendingForQuotation(x), x.show_usd, x.usd_rate) : 'Paid',
      `<button class="smallBtn" onclick="loadQuotationForEdit('${x.quotation_number}')">Edit</button>`
    ];
  }));

  $('pendingTable').innerHTML=table(['Quotation No','Client','Service','Total','Paid Amount','Pending Balance'], pendingRows.map(x=>{
    const totalVal = x.service_type === 'social_media' 
      ? x.social_media_price * x.social_media_duration 
      : x.package_price;
    return [
      x.quotation_number,
      x.client_name,
      x.service,
      money(totalVal, x.show_usd, x.usd_rate),
      money(Math.max(totalVal - x.pending_amount, 0), x.show_usd, x.usd_rate),
      money(x.pending_amount, x.show_usd, x.usd_rate)
    ];
  }));

  $('projectsTable').innerHTML=table(['Quotation No','Client','Service','Value','Status','Action'], p.map(x=>[x.quotation_number,x.client_name,x.service,money(x.project_value),x.status,x.status==='Ongoing'?`<button class="smallBtn danger" onclick="finishProject('${x.quotation_number}')">Finish Project</button>`:'Finished']));

  $('renewalTable').innerHTML=table(['Quotation No','Client','Agreement Date','Renewal Date','Service','Yearly Renewal Price','Renewal Quote'], a.map(x=>{
    const quotation = q.find(item => item.quotation_number === x.quotation_number) || {};
    return [
      x.quotation_number,
      x.client_name,
      dateHuman(x.agreement_date),
      dateHuman(x.renewal_date),
      x.service_name,
      money(quotation.yearly_renewal || 0, quotation.show_usd, quotation.usd_rate),
      `<button class="smallBtn" onclick="createRenewalQuotation('${x.quotation_number}')">Create Renewal</button>`
    ];
  }));
}

function table(head, rows){ if(!rows.length) return '<p>No data found.</p>'; return `<table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }

async function createRenewalQuotation(no){
  const {data}=await db.from('quotations').select('*').eq('quotation_number',no).single(); 
  if(!data) return alert('Original quotation not found');
  document.querySelector('[data-page="quotation"]').click(); 
  await generateQuotationNumber(); 
  $('qClient').value=data.client_name; 
  $('qCreator').value=''; 
  $('qTitle').value='Quotation - Yearly Renewal'; 
  $('qPackage').value='Yearly Renewal'; 
  $('qService').value='Website Annual Renewal'; 
  $('qServiceType').value='web_dev';
  $('qPrice').value=data.yearly_renewal; 
  $('qRenewal').value=data.yearly_renewal; 
  $('qIncludes').value='Domain renewal\nHosting renewal\nSSL support\nBasic technical support'; 
  toggleServiceTypeFields();
}

function loadScript(url) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = url;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

let pdfMakeLoaded = false;
async function initPdfMake() {
  if (pdfMakeLoaded) return;
  const slash = String.fromCharCode(47);
  const base = 'https:' + slash + slash + 'cdnjs.cloudflare.com' + slash + 'ajax' + slash + 'libs' + slash + 'pdfmake' + slash + '0.2.7' + slash;
  await loadScript(base + 'pdfmake.min.js');
  await loadScript(base + 'vfs_fonts.js');
  pdfMakeLoaded = true;
}

let logoBase64 = null;
async function loadLogoBase64() {
  if (logoBase64) return logoBase64;
  try {
    const res = await fetch('logo.png');
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        logoBase64 = reader.result;
        resolve(logoBase64);
      };
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    return null;
  }
}

async function generateQuotationPdf(logo) {
  const serviceType = $('qServiceType').value;
  const showUsd = $('qShowUsd').checked;
  const rate = +$('qUsdRate').value || 0;
  
  const webPrice = +$('qPrice').value || 0;
  const webRenewal = +$('qRenewal').value || 0;
  const smPrice = +$('qSocialMediaPrice').value || 0;
  const smDuration = +$('qSocialMediaDuration').value || 1;
  
  const clientName = $('qClient').value || 'Client Name';
  const quotationNumber = $('qNumber').value;
  const dateStr = dateHuman($('qDate').value);
  const titleStr = $('qTitle').value;
  const packageName = $('qPackage').value;
  const serviceStr = $('qService').value;
  
  let pricingRows = [];
  let paymentTermsRows = [];
  
  if (serviceType === 'web_dev') {
    pricingRows = [
      [{ text: 'Package Price', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(webPrice, showUsd, rate) }],
      [{ text: 'Yearly Renewal', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(webRenewal, showUsd, rate) + ' per year' }]
    ];
    paymentTermsRows = [
      [{ text: '01', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: '50% advance payment before starting the project' }, { text: money(webPrice * 0.5, showUsd, rate), bold: true }],
      [{ text: '02', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: '50% final payment after website finalization' }, { text: money(webPrice * 0.5, showUsd, rate), bold: true }]
    ];
  } else if (serviceType === 'social_media') {
    pricingRows = [
      [{ text: 'Monthly Retainer Price', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(smPrice, showUsd, rate) + ' per month' }],
      [{ text: 'Contract Duration', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: smDuration + ' months' }],
      [{ text: 'Total Project Value', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(smPrice * smDuration, showUsd, rate), bold: true }]
    ];
    paymentTermsRows = [
      [{ text: '01', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: 'Monthly payment at the beginning of each billing cycle' }, { text: money(smPrice, showUsd, rate) + ' per month', bold: true }]
    ];
  } else {
    pricingRows = [
      [{ text: 'Website Development Price (One-time)', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(webPrice, showUsd, rate) }],
      [{ text: 'Yearly Renewal (Website)', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(webRenewal, showUsd, rate) + ' per year' }],
      [{ text: 'Social Media Retainer (Monthly)', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(smPrice, showUsd, rate) + ' per month' }],
      [{ text: 'Social Media Duration', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: smDuration + ' months' }],
      [{ text: 'Total Combined Value', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(webPrice + (smPrice * smDuration), showUsd, rate), bold: true }]
    ];
    paymentTermsRows = [
      [{ text: '01', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: '50% Web Development advance payment before starting' }, { text: money(webPrice * 0.5, showUsd, rate), bold: true }],
      [{ text: '02', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: '50% Web Development final payment after finalization' }, { text: money(webPrice * 0.5, showUsd, rate), bold: true }],
      [{ text: '03', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: 'Social Media Retainer paid monthly at the beginning of each cycle' }, { text: money(smPrice, showUsd, rate) + ' per month', bold: true }]
    ];
  }
  
  const includesList = $('qIncludes').value.split('\n').filter(Boolean);
  const svgCheck = '<svg viewBox="0 0 24 24" fill="none" stroke="#0969da" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const includesRows = includesList.map(x => [
    { svg: svgCheck, width: 10, alignment: 'center', margin: [0, 2, 0, 0] },
    { text: x }
  ]);
  
  let tcText = `• This quotation is valid for ${$('qValid').value} days from the date of issue.\n• Prices are subject to change without prior notice.\n• Any additional requirements beyond this quotation may incur additional charges.`;
  if (showUsd) {
    const pegSuffix = rate > 0 ? ` (Pegged at $1 = LKR ${rate})` : '';
    tcText += `\n• Costs are subject to change based on the USD exchange rate fluctuations${pegSuffix}.`;
  }
  
  const tableLayout = {
    hLineWidth: () => 1,
    vLineWidth: () => 1,
    hLineColor: () => '#d6e4f5',
    vLineColor: () => '#d6e4f5',
    paddingLeft: () => 12,
    paddingRight: () => 12,
    paddingTop: () => 10,
    paddingBottom: () => 10
  };
  
  const docDefinition = {
    pageMargins: [40, 30, 40, 50],
    footer: function(currentPage, pageCount) {
      return {
        columns: [
          { text: 'Prepared by Pixhub Solutions', fontSize: 9, color: '#64748b' },
          { text: 'Thank you for choosing Pixhub Solutions.', fontSize: 9, color: '#64748b', alignment: 'center' },
          { text: 'PIXhub.lk', fontSize: 9, bold: true, alignment: 'right' }
        ],
        margin: [40, 10, 40, 0]
      };
    },
    content: [
      {
        columns: [
          logo ? { image: logo, width: 70 } : { text: '', width: 1 },
          {
            text: [
              { text: 'Client Name\n', bold: true, color: '#0969da', fontSize: 10 },
              { text: clientName, fontSize: 10 }
            ],
            margin: [20, 5, 0, 0]
          },
          {
            text: [
              { text: 'Quotation No.\n', bold: true, color: '#0969da', fontSize: 10 },
              { text: quotationNumber, fontSize: 10 }
            ],
            alignment: 'center',
            margin: [0, 5, 0, 0]
          },
          {
            text: [
              { text: 'Date\n', bold: true, color: '#0969da', fontSize: 10 },
              { text: dateStr, fontSize: 10 }
            ],
            alignment: 'right',
            margin: [0, 5, 0, 0]
          }
        ],
        margin: [0, 0, 0, 5]
      },
      { text: titleStr, fontSize: 24, bold: true, alignment: 'center', margin: [0, 0, 0, 5], color: '#111827' },
      { text: 'Pixhub Solutions | Marketing. Systems. Growth.', fontSize: 10, color: '#64748b', alignment: 'center', margin: [0, 0, 0, 5] },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 2, lineColor: '#0969da' }], margin: [0, 0, 0, 15] },
      {
        table: {
          widths: ['30%', '70%'],
          body: [
            [{ text: 'Package Name', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: packageName }],
            [{ text: 'Service', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: serviceStr }]
          ]
        },
        layout: tableLayout,
        margin: [0, 0, 0, 15]
      },
      includesRows.length > 0 ? {
        unbreakable: true,
        stack: [
          { text: 'Package Includes', fontSize: 14, bold: true, color: '#0969da', margin: [0, 10, 0, 5] },
          {
            table: {
              widths: ['5%', '95%'],
              body: includesRows
            },
            layout: tableLayout,
            margin: [0, 0, 0, 15]
          }
        ]
      } : '',
      {
        unbreakable: true,
        stack: [
          { text: 'Investment & Pricing Model', fontSize: 14, bold: true, color: '#0969da', margin: [0, 10, 0, 5] },
          {
            table: {
              widths: ['50%', '50%'],
              body: pricingRows
            },
            layout: tableLayout,
            margin: [0, 0, 0, 15]
          }
        ]
      },
      {
        unbreakable: true,
        stack: [
          { text: 'Payment Terms', fontSize: 14, bold: true, color: '#0969da', margin: [0, 10, 0, 5] },
          {
            table: {
              widths: ['10%', '60%', '30%'],
              body: paymentTermsRows
            },
            layout: tableLayout,
            margin: [0, 0, 0, 15]
          }
        ]
      },
      {
        unbreakable: true,
        stack: [
          { text: 'Terms & Conditions', fontSize: 14, bold: true, color: '#0969da', margin: [0, 10, 0, 5] },
          {
            table: {
              widths: ['100%'],
              body: [
                [{ text: tcText, fontSize: 10, leadingHeight: 1.3 }]
              ]
            },
            layout: tableLayout,
            margin: [0, 0, 0, 30]
          }
        ]
      },
    ],
    defaultStyle: {
      fontSize: 11,
      color: '#111827'
    }
  };
  
  pdfMake.createPdf(docDefinition).download(`${quotationNumber}-${Date.now()}.pdf`);
}

async function generateInvoicePdf(logo) {
  const total = +$('iTotal').value || 0;
  const adv = +$('iAdvance').value || 0;
  const paid = +$('iBalancePaid').value || 0;
  const due = Math.max(total - adv - paid, 0);
  
  const preview = $('invoicePreview');
  const showUsd = preview.dataset.showUsd === 'true';
  const rate = +preview.dataset.usdRate || 0;
  
  const clientName = $('iClient').value || 'Client Name';
  const invoiceNumber = $('iNumber').value;
  const dateStr = dateHuman($('iDate').value);
  const serviceStr = $('iService').value;
  
  const tableLayout = {
    hLineWidth: () => 1,
    vLineWidth: () => 1,
    hLineColor: () => '#d6e4f5',
    vLineColor: () => '#d6e4f5',
    paddingLeft: () => 12,
    paddingRight: () => 12,
    paddingTop: () => 10,
    paddingBottom: () => 10
  };
  
  const invoiceRows = [
    [{ text: 'Service', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: serviceStr }],
    [{ text: 'Total Amount', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(total, showUsd, rate) }],
    [{ text: 'Advance Paid', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(adv, showUsd, rate) }],
    [{ text: 'Balance Paid', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(paid, showUsd, rate) }]
  ];
  
  if (due > 0) {
    invoiceRows.push([
      { text: 'Pending Balance', bold: true, fillColor: '#f4f9ff', color: '#0969da' },
      { text: money(due, showUsd, rate), fillColor: '#e6f2ff', bold: true, color: '#0969da' }
    ]);
  } else {
    invoiceRows.push([
      { text: 'Payment Status', bold: true, fillColor: '#f4f9ff', color: '#0969da' },
      { text: 'Fully Paid', fillColor: '#e8fff1', bold: true, color: '#0a8f3c' }
    ]);
  }
  
  const docDefinition = {
    pageMargins: [40, 30, 40, 50],
    footer: function(currentPage, pageCount) {
      return {
        columns: [
          { text: 'Prepared by Pixhub Solutions', fontSize: 9, color: '#64748b' },
          { text: 'Thank you for your business.', fontSize: 9, color: '#64748b', alignment: 'center' },
          { text: 'PIXhub.lk', fontSize: 9, bold: true, alignment: 'right' }
        ],
        margin: [40, 10, 40, 0]
      };
    },
    content: [
      {
        columns: [
          logo ? { image: logo, width: 70 } : { text: '', width: 1 },
          {
            text: [
              { text: 'Client Name\n', bold: true, color: '#0969da', fontSize: 10 },
              { text: clientName, fontSize: 10 }
            ],
            margin: [20, 5, 0, 0]
          },
          {
            text: [
              { text: 'Invoice No.\n', bold: true, color: '#0969da', fontSize: 10 },
              { text: invoiceNumber, fontSize: 10 }
            ],
            alignment: 'center',
            margin: [0, 5, 0, 0]
          },
          {
            text: [
              { text: 'Date\n', bold: true, color: '#0969da', fontSize: 10 },
              { text: dateStr, fontSize: 10 }
            ],
            alignment: 'right',
            margin: [0, 5, 0, 0]
          }
        ],
        margin: [0, 0, 0, 5]
      },
      { text: 'Invoice', fontSize: 24, bold: true, alignment: 'center', margin: [0, 0, 0, 5], color: '#111827' },
      { text: 'Pixhub Solutions | Marketing. Systems. Growth.', fontSize: 10, color: '#64748b', alignment: 'center', margin: [0, 0, 0, 5] },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 2, lineColor: '#0969da' }], margin: [0, 0, 0, 15] },
      {
        unbreakable: true,
        table: {
          widths: ['40%', '60%'],
          body: invoiceRows
        },
        layout: tableLayout,
        margin: [0, 0, 0, 15]
      },
      {
        unbreakable: true,
        stack: [
          { text: 'Bank Details', fontSize: 14, bold: true, color: '#0969da', margin: [0, 10, 0, 5] },
          {
            table: {
              widths: ['40%', '60%'],
              body: [
                [{ text: 'Account Name', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: 'Pixhub Solutions' }],
                [{ text: 'Email', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: 'pixhubsolutions@gmail.com' }],
                [{ text: 'Website', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: 'www.pixhub.lk' }]
              ]
            },
            layout: tableLayout,
            margin: [0, 0, 0, 30]
          }
        ]
      },
    ],
    defaultStyle: {
      fontSize: 11,
      color: '#111827'
    }
  };
  
  pdfMake.createPdf(docDefinition).download(`${invoiceNumber}-${Date.now()}.pdf`);
}

async function generateAgreementPdf(logo) {
  const preview = $('agreementPreview');
  const showUsd = preview.dataset.showUsd === 'true';
  const rate = +preview.dataset.usdRate || 0;
  const serviceType = preview.dataset.serviceType || 'web_dev';
  const smPrice = +preview.dataset.smPrice || 0;
  const smDuration = +preview.dataset.smDuration || 1;
  const webPrice = +preview.dataset.webPrice || 0;
  
  const clientName = $('aClient').value || 'Client Name';
  const companyName = $('aCompany').value || '';
  const address = $('aAddress').value || '';
  const contact = $('aContact').value || '';
  const serviceName = $('aService').value || '';
  
  const agreementDate = dateHuman($('aDate').value);
  const quoteNumber = $('aQuoteSearch').value;
  
  const tableLayout = {
    hLineWidth: () => 1,
    vLineWidth: () => 1,
    hLineColor: () => '#d6e4f5',
    vLineColor: () => '#d6e4f5',
    paddingLeft: () => 12,
    paddingRight: () => 12,
    paddingTop: () => 10,
    paddingBottom: () => 10
  };
  
  let costRows = [];
  if (serviceType === 'web_dev') {
    costRows = [
      [{ text: 'Total Project Value', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money($('aTotal').value, showUsd, rate) }],
      [{ text: 'Advance Payment', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money($('aAdvance').value, showUsd, rate) }],
      [{ text: 'Balance Payment', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money($('aBalance').value, showUsd, rate) }]
    ];
  } else if (serviceType === 'social_media') {
    costRows = [
      [{ text: 'Monthly Retainer Price', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(smPrice, showUsd, rate) + ' per month' }],
      [{ text: 'Contract Duration', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: smDuration + ' months' }],
      [{ text: 'Total Agreement Value', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(smPrice * smDuration, showUsd, rate) }]
    ];
  } else {
    costRows = [
      [{ text: 'Website Development Price (One-time)', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(webPrice, showUsd, rate) }],
      [{ text: 'Website Advance Payment', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(webPrice * 0.5, showUsd, rate) }],
      [{ text: 'Website Balance Payment', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(webPrice * 0.5, showUsd, rate) }],
      [{ text: 'Social Media Monthly Retainer', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(smPrice, showUsd, rate) + ' per month' }],
      [{ text: 'Social Media Duration', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: smDuration + ' months' }],
      [{ text: 'Total Agreement Value', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: money(+$('aTotal').value, showUsd, rate) }]
    ];
  }
  
  let agreementTerms = 'The project will begin after receiving the agreed advance payment. The balance payment should be completed before final delivery, publishing, or handover. Any additional work outside the agreed scope may include extra charges.';
  if (showUsd) {
    const pegSuffix = rate > 0 ? ` (Pegged at $1 = LKR ${rate})` : '';
    agreementTerms += ` Costs are subject to change based on the USD exchange rate fluctuations${pegSuffix}.`;
  }
  
  const docDefinition = {
    pageMargins: [40, 30, 40, 50],
    footer: function(currentPage, pageCount) {
      return {
        columns: [
          { text: 'Pixhub Solutions', fontSize: 9, color: '#64748b' },
          { text: 'pixhubsolutions@gmail.com', fontSize: 9, color: '#64748b', alignment: 'center' },
          { text: 'PIXhub.lk', fontSize: 9, bold: true, alignment: 'right' }
        ],
        margin: [40, 10, 40, 0]
      };
    },
    content: [
      logo ? { image: logo, width: 80, alignment: 'center', margin: [0, 0, 0, 5] } : '',
      { text: 'Service Agreement', fontSize: 24, bold: true, alignment: 'center', margin: [0, 0, 0, 5], color: '#111827' },
      { text: `Agreement Date: ${agreementDate} | Quotation No: ${quoteNumber}`, fontSize: 10, color: '#64748b', alignment: 'center', margin: [0, 0, 0, 15] },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 2, lineColor: '#0969da' }], margin: [0, 0, 0, 15] },
      { text: `This Service Agreement is made between Pixhub Solutions and ${clientName}.`, margin: [0, 5, 0, 15] },
      {
        unbreakable: true,
        table: {
          widths: ['35%', '65%'],
          body: [
            [{ text: 'Client Name', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: clientName }],
            [{ text: 'Company Name', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: companyName }],
            [{ text: 'Address', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: address }],
            [{ text: 'Contact No', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: contact }],
            [{ text: 'Service Name', bold: true, fillColor: '#f4f9ff', color: '#0969da' }, { text: serviceName }]
          ]
        },
        layout: tableLayout,
        margin: [0, 0, 0, 20]
      },
      {
        unbreakable: true,
        stack: [
          { text: 'Project Cost & Pricing Model', fontSize: 14, bold: true, color: '#0969da', margin: [0, 10, 0, 5] },
          {
            table: {
              widths: ['40%', '60%'],
              body: costRows
            },
            layout: tableLayout,
            margin: [0, 0, 0, 20]
          }
        ]
      },
      {
        unbreakable: true,
        stack: [
          { text: 'Terms', fontSize: 14, bold: true, color: '#0969da', margin: [0, 10, 0, 5] },
          { text: agreementTerms, leadingHeight: 1.3, margin: [0, 0, 0, 40] }
        ]
      },
      {
        columns: [
          {
            stack: [
              { text: 'Client Signature:' },
              { text: '\n\n________________________', bold: true }
            ]
          },
          {
            stack: [
              { text: 'Service Provider Signature:', alignment: 'right' },
              { text: '\n\n________________________', bold: true, alignment: 'right' }
            ]
          }
        ],
        margin: [0, 0, 0, 40]
      }
    ],
    defaultStyle: {
      fontSize: 11,
      color: '#111827'
    }
  };
  
  pdfMake.createPdf(docDefinition).download(`agreement-${Date.now()}.pdf`);
}

async function downloadPdf(elementId, fileName) {
  try {
    await initPdfMake();
    const logo = await loadLogoBase64();
    if (fileName === 'quotation') {
      await generateQuotationPdf(logo);
    } else if (fileName === 'invoice') {
      await generateInvoicePdf(logo);
    } else if (fileName === 'agreement') {
      await generateAgreementPdf(logo);
    }
  } catch (err) {
    alert('Error generating PDF: ' + err.message);
  }
}

async function loadSettings() {
  try {
    const { data, error } = await db.from('settings').select('*');
    if (!error && data) {
      const keyItem = data.find(x => x.key === 'gemini_api_key');
      if (keyItem && keyItem.value) {
        $('dbGeminiKey').value = keyItem.value;
        return;
      }
    }
  } catch (e) {
  }
  const localKey = localStorage.getItem('gemini_api_key');
  if (localKey) {
    $('dbGeminiKey').value = localKey;
  }
}

async function saveSettings() {
  const key = $('dbGeminiKey').value.trim();
  let savedDb = false;
  try {
    const { error } = await db.from('settings').upsert({ key: 'gemini_api_key', value: key }, { onConflict: 'key' });
    if (!error) {
      savedDb = true;
    }
  } catch (e) {
  }
  
  localStorage.setItem('gemini_api_key', key);
  if (savedDb) {
    alert('Settings saved successfully in Database and browser local storage!');
  } else {
    alert('Saved locally in browser storage. Please run the schema SQL in Supabase SQL editor to enable shared storage.');
  }
}

async function loadQuotationForEdit(no) {
  const { data, error } = await db.from('quotations').select('*').eq('quotation_number', no).single();
  if (error || !data) return alert('Quotation not found');
  
  $('qNumber').value = data.quotation_number;
  $('qClient').value = data.client_name;
  $('qCreator').value = data.creator || '';
  $('qDate').value = data.quotation_date;
  $('qTitle').value = data.title || '';
  $('qPackage').value = data.package_name || '';
  $('qService').value = data.service || '';
  $('qServiceType').value = data.service_type || 'web_dev';
  $('qPrice').value = data.package_price || 0;
  $('qRenewal').value = data.yearly_renewal || 0;
  $('qSocialMediaPrice').value = data.social_media_price || 0;
  $('qSocialMediaDuration').value = data.social_media_duration || 1;
  $('qUsdRate').value = (data.usd_rate !== undefined && data.usd_rate !== null) ? data.usd_rate : 300;
  $('qShowUsd').checked = !!data.show_usd;
  $('qValid').value = data.valid_days || 30;
  $('qIncludes').value = data.includes || '';
  
  toggleServiceTypeFields();
  document.querySelector('[data-page="quotation"]').click();
}

async function parseWithGemini() {
  const apiKey = 'AIzaSyCB2ZA8mG80sCuAfRmKkY9l6Bwex-d008g';
  const rawText = $('qAiInput').value.trim();
  if (!rawText) {
    alert('Please enter some raw requirements text first.');
    return;
  }
  
  const btn = document.querySelector('.ai-btn');
  const originalText = btn.textContent;
  btn.textContent = 'Parsing...';
  btn.disabled = true;
  
  try {
    const prompt = `You are an expert business assistant for Pixhub, a marketing and development agency.
Analyze the following raw input text and extract structured quotation details.

RAW INPUT:
"${rawText}"

Your output must be a valid JSON object matching the following structure exactly. Do not include any markdown formatting, backticks, or explanation. Only return the JSON.

Expected JSON Structure:
{
  "clientName": "Client name",
  "creator": "Must be one of: Akash, Devin, Praneeth, Tharushka, Supun. Default to Praneeth if unknown.",
  "title": "Quotation title (e.g., 'Quotation - Website Development')",
  "packageName": "Package name",
  "service": "Clear service summary. CRITICAL: Limit to max 60 characters to fit on A4 PDF without wrapping.",
  "serviceType": "Must be one of: 'web_dev', 'social_media', 'both'",
  "webDevPrice": 0,
  "webDevRenewal": 0,
  "socialMediaPrice": 0,
  "socialMediaDuration": 1,
  "usdRate": 300,
  "showUsd": false,
  "validDays": 30,
  "includes": []
}`;

    const url = 'https:' + slash + slash + 'generativelanguage.googleapis.com' + slash + 'v1beta' + slash + 'models' + slash + 'gemini-2.5-flash:generateContent?key=' + apiKey;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application' + slash + 'json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          responseMimeType: 'application' + slash + 'json'
        }
      })
    });
    
    if (!response.ok) {
      throw new Error('API Request Failed: ' + response.statusText);
    }
    
    const result = await response.json();
    const jsonText = result.candidates[0].content.parts[0].text;
    const data = JSON.parse(jsonText);
    
    if (data.clientName) $('qClient').value = data.clientName;
    if (data.creator) $('qCreator').value = data.creator;
    if (data.title) $('qTitle').value = data.title;
    if (data.packageName) $('qPackage').value = data.packageName;
    if (data.service) $('qService').value = data.service;
    if (data.serviceType) {
      $('qServiceType').value = data.serviceType;
      toggleServiceTypeFields();
    }
    if (data.webDevPrice) $('qPrice').value = data.webDevPrice;
    if (data.webDevRenewal) $('qRenewal').value = data.webDevRenewal;
    if (data.socialMediaPrice) $('qSocialMediaPrice').value = data.socialMediaPrice;
    if (data.socialMediaDuration) $('qSocialMediaDuration').value = data.socialMediaDuration;
    if (data.usdRate) $('qUsdRate').value = data.usdRate;
    if (data.showUsd !== undefined) $('qShowUsd').checked = data.showUsd;
    if (data.validDays) $('qValid').value = data.validDays;
    if (data.includes && Array.isArray(data.includes)) {
      $('qIncludes').value = data.includes.join('\n');
    }
    
    renderAll();
    alert('Form autofilled successfully!');
  } catch (err) {
    alert('Error parsing with Gemini: ' + err.message);
  } finally {
    btn.textContent = originalText;
    btn.disabled = false;
  }
}