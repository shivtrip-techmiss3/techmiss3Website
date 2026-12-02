try { document.documentElement.classList.toggle('dark', localStorage.getItem('tm-theme-v2') === 'dark'); } catch {}
document.addEventListener('DOMContentLoaded', () => {
'use strict';
const byId = id => document.getElementById(id);
const form = byId('registration');
const sections = [...form.querySelectorAll('section')];
let step = 0;
const draft = { termsAccepted: false, selectedPlan: null };
const catalogue = [
  { id:'solo', monthlyPaise:149900, name:'Solo', description:'Individual practitioners', branches:1, therapists:1, accent:'cyan' },
  { id:'growth', monthlyPaise:249900, name:'Growth', description:'Growing clinics', branches:-1, therapists:10, accent:'gold' },
  { id:'enterprise', monthlyPaise:499900, name:'Enterprise', description:'Established centres', branches:-1, therapists:50, accent:'violet' },
  { id:'premium', monthlyPaise:999900, name:'Premium', description:'Large networks and hospitals', branches:-1, therapists:-1, accent:'rose' }
];
const durations = [{months:1,label:'Monthly',discount:0}, {months:3,label:'Quarterly',discount:5}, {months:6,label:'6 months',discount:10}, {months:12,label:'1 year',discount:15}];
const fits = plan => (plan.branches === -1 || plan.branches >= Number(draft.branches)) && (plan.therapists === -1 || draft.therapistRange.max !== null && plan.therapists >= draft.therapistRange.max);
const fields = [
  ['personal','fullName','Full name','text','name'],
  ['personal','email','Email address','email','email','This will be your login email.'],
  ['personal','phone','Mobile number','tel','tel',''],
  ['personal','password','Create password','password','new-password','Use at least 6 characters.'],
  ['personal','confirm','Confirm password','password','new-password'],
  ['centre','organisation','Organisation name','text','organization']
];
// Explicit prototype scope. National formatting checks do not verify mobile ownership.
const countries = [
  ['IN','India','91',10], ['GB','United Kingdom','44',10],
  ['US','United States','1',10], ['CA','Canada','1',10],
  ['AU','Australia','61',9], ['AE','United Arab Emirates','971',9]
];
draft.country = 'IN';
function phoneDigits(value) {
  let digits = value.replace(/[ ()-]/g, '');
  if (['GB','AU','AE'].includes(draft.country) && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}
function phoneIssue(value) {
  const country = countries.find(item => item[0] === draft.country);
  const digits = phoneDigits(value);
  return new RegExp('^[1-9]\\d{' + (country[3]-1) + '}$').test(digits) ? '' : 'Enter a ' + country[3] + '-digit national number for ' + country[1] + '.';
}
function icon(name) {
  const paths = {
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    hidden: '<path d="m3 3 18 18M9 5.4A11 11 0 0 1 12 5c7 0 10 7 10 7a18 18 0 0 1-3 4M6 6a20 20 0 0 0-4 6s3 7 10 7a12 12 0 0 0 5-1"/><path d="M10 10a3 3 0 0 0 4 4"/>',
    moon: '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
  };
  return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
}
function passwordValid(value) {
  return [...value].length >= 6 && new TextEncoder().encode(value).length <= 72;
}
function issue(input) {
  const value = input.value;
  if (input.validity.badInput) return 'Enter a whole number.';
  if (!value.trim()) return 'This field is required.';
  switch (input.id) {
    case 'email': return input.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'Enter a valid email address.' : '';
    case 'phone': return phoneIssue(value);
    case 'password': return passwordValid(value) ? '' : 'Use at least 6 characters. If your password is very long, try a shorter phrase.';
    case 'confirm': return value === byId('password').value ? '' : 'Passwords must match.';
    case 'branches':
      return /^\d+$/.test(value) && Number.isSafeInteger(+value) && +value >= +input.min ? '' : 'Enter a whole number of ' + input.min + ' or more.';
    default: return '';
  }
}
function validate(input) {
  const message = issue(input);
  byId(input.id + '-error').textContent = message;
  input.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}
// Future autosave boundary. Credentials stay exclusively in the live input controls.
function updateDraft(key, value) {
  draft[key] = value;
  if (key === 'phone' || key === 'country') {
    const number = byId('phone');
    draft.phoneInternational = number && !phoneIssue(number.value) ? '+' + countries.find(c => c[0] === draft.country)[2] + phoneDigits(number.value) : null;
  }
}
for (const [group,id,title,type,autocomplete,hint] of fields) {
  const wrapper = document.createElement('div');
  wrapper.className = 'field';
  wrapper.innerHTML = `<label for="${id}">${title}</label><div class="control"><input required id="${id}" type="${type}" autocomplete="${autocomplete}"></div><small id="${id}-hint">${hint || ''}</small><small class="error" id="${id}-error" aria-live="polite"></small>`;
  byId(group).append(wrapper);
  const input = byId(id);
  input.setAttribute('aria-describedby', id+'-hint '+id+'-error');
  if (type === 'number') {
    input.min = id === 'branches' ? 1 : 0;
    input.step = 1;
    input.inputMode = 'numeric';
  }
  if (type === 'password') {
    input.classList.add('secret');
    input.minLength = 6;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    function labelToggle() {
      toggle.innerHTML = icon(input.type === 'password' ? 'eye' : 'hidden');
      toggle.setAttribute('aria-pressed', String(input.type !== 'password'));
      toggle.setAttribute('aria-label', (input.type === 'password' ? 'Show ' : 'Hide ') + title.toLowerCase());
    }
    labelToggle();
    toggle.onclick = () => { input.type = input.type === 'password' ? 'text' : 'password'; labelToggle(); };
    input.after(toggle);
  }
  if (id === 'phone') {
    input.autocomplete = 'tel-national';
    input.inputMode = 'tel';
    input.parentElement.classList.add('phone-control');
    const select = document.createElement('select');
    select.id = 'country';
    select.setAttribute('aria-label','Country and calling code');
    for (const [iso,name,code] of countries) select.add(new Option(name + ' +' + code, iso));
    input.before(select);
    select.onchange = () => { updateDraft('country',select.value); validate(input); updateDraft('phone',input.value); };
  }
  input.oninput = () => {
    if (type !== 'password') updateDraft(id, input.value);
    if (id === 'password') {
      byId('password-hint').textContent = hint + (passwordValid(input.value) ? ' Requirements met.' : '');
      if (byId('confirm').value) validate(byId('confirm'));
    }
    if (input.getAttribute('aria-invalid') === 'true') validate(input);
  };
  input.onblur = () => validate(input);
}
byId('terms').onchange = event => { updateDraft('termsAccepted', event.target.checked); byId('terms-error').textContent = ''; event.target.removeAttribute('aria-invalid'); };
const questions = [
  { key:'branches', target:'branch-options', exact:'branch-exact', error:'branch-choice-error', options:[
    {label:'1',min:1,max:1},{label:'2',min:2,max:2},{label:'3',min:3,max:3},{label:'4',min:4,max:4},{label:'5',min:5,max:5},{label:'6+',min:6,max:Infinity}
  ]}
];
for (const question of questions) {
  const input = byId(question.key);
  input.oninput = () => {
    const option = question.options.find(item => item.label === draft[question.key+'Range']);
    const value = input.value;
    const valid = /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) >= option.min && Number(value) <= option.max;
    updateDraft(question.key, valid ? Number(value) : null);
    if (input.getAttribute('aria-invalid') === 'true') validateQuestion(question);
  };
  for (const option of question.options) {
    const label = document.createElement('label');
    label.className = 'chip';
    label.innerHTML = '<input type="radio" name="'+question.key+'Range" value="'+option.label+'"><span>'+option.label+'</span>';
    label.querySelector('input').setAttribute('aria-describedby', question.error);
    label.querySelector('input').onchange = () => {
      draft[question.key+'Range'] = option.label;
      byId(question.error).textContent = '';
      const exact = option.min !== option.max;
      byId(question.exact).hidden = !exact;
      input.value = '';
      input.removeAttribute('aria-invalid');
      byId(question.key+'-error').textContent = '';
      updateDraft(question.key, exact ? null : option.min);
      if (exact) {
        input.min = option.min;
        input.max = Number.isFinite(option.max) ? option.max : '';

      }
    };
    byId(question.target).append(label);
  }
}
const therapistRanges = [
  { id: 'single', min: 1, max: 1, label: '1' },
  { id: 'small', min: 2, max: 10, label: '2\u201310' },
  { id: 'medium', min: 11, max: 50, label: '11\u201350' },
  { id: 'large', min: 51, max: null, label: '51+' }
];
for (const range of therapistRanges) {
  const label = document.createElement('label');
  label.className = 'chip';
  label.innerHTML = '<input type="radio" name="therapistRange" aria-describedby="therapist-choice-error"><span></span>';
  const radio = label.querySelector('input');
  radio.value = range.id;
  label.querySelector('span').textContent = range.label;
  radio.onchange = () => {
    updateDraft('therapistRange', range);
    byId('therapist-choice-error').textContent = '';
  };
  byId('therapist-options').append(label);
}
function validateQuestion(question) {
  const option = question.options.find(item => item.label === draft[question.key+'Range']);
  if (!option) { byId(question.error).textContent = 'Choose an option.'; return false; }
  if (draft[question.key] == null) {
    const input = byId(question.key);
    input.setAttribute('aria-invalid','true');
    byId(question.key+'-error').textContent = Number.isFinite(option.max) ? 'Enter a whole number from '+option.min+' to '+option.max+'.' : 'Enter a whole number of '+option.min+' or more.';
    return false;
  }
  return true;
}
const money = paise => new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits:2 }).format(paise / 100);
function prices(plan, duration) {
  const original = plan.monthlyPaise * duration.months;
  const savings = Math.round(original * duration.discount / 100);
  const total = original - savings;
  return { original, savings, total, monthly: Math.round(total / duration.months) };
}
function renderSummary() {
  const plan = catalogue.find(item => item.id === draft.selectedPlan);
  const duration = durations.find(item => item.months === draft.duration);
  const summary = byId('selection-summary');
  if (!plan) {
    summary.replaceChildren();
    summary.hidden = true;
    return;
  }
  summary.hidden = false;
  const details = duration ? subscriptionDetails(plan, duration) : `<strong>${plan.name}</strong><p class="duration-prompt">Choose a duration to see your subscription cost.</p>`;
  summary.innerHTML = `
    <div class="selection-label">Your selection</div>
    ${details}
    <div class="trial-total"><span>Amount payable today <small>7-day trial</small></span><strong>&#8377;99</strong></div>`;
}

function subscriptionDetails(plan, duration) {
  const amount = prices(plan, duration);
  return `
    <div class="subscription-heading">
      <strong>${plan.name} &middot; ${duration.label}</strong>
      <div class="subscription-total"><span>Subscription cost</span><strong>${money(amount.total)}</strong></div>
    </div>
    <dl class="subscription-details">
      <div><dt>Standard price</dt><dd>${money(amount.original)}</dd></div>
      <div><dt>Discount</dt><dd>${duration.discount}%</dd></div>
      <div><dt>You save</dt><dd class="saving">${money(amount.savings)}</dd></div>
      <div><dt>Effective monthly cost</dt><dd>${money(amount.monthly)}/month</dd></div>
    </dl>`;
}

for (const duration of durations) {
  const label = document.createElement('label');
  label.className = 'chip';
  label.innerHTML = `<input type="radio" name="duration" value="${duration.months}"><span>${duration.label}</span>`;
  label.querySelector('input').onchange = () => {
    draft.duration = duration.months;
    renderSummary();
  };
  byId('durations').append(label);
}

function renderPlans() {
  const recommended = catalogue.find(fits);
  if (!catalogue.some(plan => fits(plan) && plan.id === draft.selectedPlan)) draft.selectedPlan = recommended?.id ?? null;
  byId('team-summary').textContent = draft.branches+' '+(Number(draft.branches) === 1 ? 'branch' : 'branches')+' \u00b7 '+draft.therapistRange.label+' '+(draft.therapistRange.id === 'single' ? 'therapist' : 'therapists');
  byId('plans').replaceChildren();
  for (const plan of catalogue) {
    const row = document.createElement('label');
    row.className = 'plan-card '+plan.accent+(plan === recommended ? ' recommended' : '');
    const eligible = fits(plan);
    const capacity = plan.therapists === -1 ? 'Unlimited therapists' : plan.therapists === 1 ? '1 therapist' : 'Up to '+plan.therapists+' therapists';
    row.innerHTML = '<input type="radio" name="plan" value="'+plan.id+'"><span class="plan-content"><span class="plan-heading"><strong>'+plan.name+'</strong>'+(plan === recommended ? '<em>Recommended</em>' : '')+'</span><span class="plan-description">'+plan.description+'</span><span class="plan-price">'+money(plan.monthlyPaise)+'/month</span><span class="plan-capacity">'+capacity+'</span>'+(eligible ? '' : '<span class="plan-unavailable">'+(plan.branches !== -1 && plan.branches < Number(draft.branches) ? 'Not available for this branch count' : 'Not available for this therapist count')+'</span>')+'</span>';
    const radio = row.querySelector('input');
    radio.checked = plan.id === draft.selectedPlan;
    radio.disabled = !eligible;
    radio.onchange = () => { draft.selectedPlan = plan.id; renderSummary(); };
    byId('plans').append(row);
  }
  byId('assistance').hidden = Boolean(recommended);
  byId('duration-group').hidden = !recommended;
  renderSummary();
}
function showStep(index, focus = true) {
  step = index;
  sections.forEach((section,i) => { section.hidden = i !== step; });
  byId('step-count').textContent = 'Step ' + (step + 1) + ' of 3';
  byId('progress').setAttribute('aria-valuenow', step + 1);
  byId('progress').firstElementChild.style.transform = 'scaleX(' + ((step + 1) / 3) + ')';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) sections[step].animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
  byId('back').hidden = step === 0;
  byId('trial-helper').hidden = step !== 2;
  byId('next').disabled = step === 2;
  byId('next').classList.toggle('trial-action', step === 2);
  byId('next').textContent = step === 2 ? 'Start your 7-day trial for \u20b999' : 'Continue \u2192';
  if (step === 2) renderPlans();
  if (focus) sections[step].querySelector('h2').focus();
}
form.onsubmit = event => {
  event.preventDefault();
  if (step === 2) return;
  const inputs = [...sections[step].querySelectorAll('input[required]')];
  const invalid = inputs.filter(input => !validate(input));
  const invalidQuestions = step === 1 ? questions.filter(question => !validateQuestion(question)) : [];
  if (invalid.length) return invalid[0].focus();
  if (invalidQuestions.length) {
    const question = invalidQuestions[0];
    (draft[question.key+'Range'] ? byId(question.key) : byId(question.target).querySelector('input')).focus();
    return;
  }
  for (const input of inputs) if (!input.classList.contains('secret')) updateDraft(input.id, input.value);
  if (step === 1 && !draft.therapistRange) {
    byId('therapist-choice-error').textContent = 'Choose an option.';
    byId('therapist-options').querySelector('input').focus();
    return;
  }
  if (step === 1 && !draft.termsAccepted) {
    byId('terms-error').textContent = 'Please accept the Terms and Conditions.';
    byId('terms').setAttribute('aria-invalid', 'true');
    byId('terms').focus();
    return;
  }
  showStep(step + 1);
};
byId('back').onclick = () => showStep(step - 1);
function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  byId('theme').innerHTML = icon(dark ? 'sun' : 'moon');
  byId('theme').setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}
try { applyTheme(localStorage.getItem('tm-theme-v2') === 'dark'); } catch { applyTheme(false); }
byId('theme').onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  applyTheme(dark);
  try { localStorage.setItem('tm-theme-v2', dark ? 'dark' : 'light'); } catch { /* Theme works in memory. */ }
};
showStep(0, false);

window.addEventListener('storage', event => { if (event.key === 'tm-theme-v2') applyTheme(event.newValue === 'dark'); });

});
