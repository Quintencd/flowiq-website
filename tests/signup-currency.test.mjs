import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../signup/index.html', import.meta.url), 'utf8');

// The new form is published only after the matched backend; it must never
// silently send a choice to a handler that ignores it.
test('signup requires explicit base currency and the matched backend protocol', () => {
  assert.match(html, /name="baseCurrency"/);
  assert.match(html, /base_currency: formData.get\('baseCurrency'\)/);
  assert.match(html, /signup-v2/);
  assert.doesNotMatch(html, /base currency is fixed after/);
});

test('actual request sends protocol check and one POST preserving security and legal consent for both account types', async () => {
  const start = html.indexOf("                signupFailureStage = 'signup_request';");
  const end = html.indexOf('\n                let data;', start);
  assert.ok(start > 0 && end > start);
  for (const isAccountantFirm of [false, true]) {
    const calls = [];
    const context = {
      signupFailureStage: 'client_validation',
      accountTypeValue: isAccountantFirm ? 'accountant_firm' : 'organization',
      isAccountantFirm, emailValue: 'synthetic@example.invalid',
      formData: new Map([['companyName', 'Synthetic'], ['password', 'synthetic-only'], ['baseCurrency','EUR']]),
      orgId: 'synthetic-org', supabaseKey: 'synthetic-public-key',
      companyWebsiteUrl: '', signupReferralSource: 'search', signupReferralDetail: '',
      partnerReferralCode: '', partnerWarmReferralToken: '',
      FLOWIQ_LEGAL_VERSION: 'synthetic-version', legalAcceptedAt: 'synthetic-time',
      FLOWIQ_TERMS_URL: '/terms', FLOWIQ_PRIVACY_URL: '/privacy',
      legalAcceptanceSourceUrl: '/signup', legalAcceptanceLocale: 'en', legalAcceptanceUserAgent: 'synthetic',
      dataRiskAcknowledgementAccepted: true,
      accountantOperatorTermsAccepted: isAccountantFirm,
      accountantBreachProcessAccepted: isAccountantFirm,
      accountantCrossBorderControlsAccepted: isAccountantFirm,
      accountantPractitionerDeclarationAccepted: isAccountantFirm,
      shopifyInstallClaim: null, turnstileToken: 'synthetic-challenge',
      document: { getElementById: () => ({ checked: true }) },
      fetch: async (url, options) => { calls.push({ url, options }); return { ok: true, headers: new Headers({'X-FlowIQ-Currency-Setup':'signup-v2'}) }; },
    };
    await vm.runInNewContext('(async () => {' + html.slice(start, end) + '})()', context);
    assert.equal(context.signupFailureStage, 'signup_request');
    assert.equal(calls.length, 2);
    assert.equal(calls[0].options.method, 'OPTIONS');
    assert.equal(calls[0].url, 'https://yvbhjlmvpipniedwvdji.supabase.co/functions/v1/public-signup');
    assert.equal(calls[1].options.method, 'POST');
    const body = JSON.parse(calls[1].options.body);
    assert.equal(body.account_type, context.accountTypeValue);
    assert.equal(body.company_name, 'Synthetic');
    assert.equal(body.turnstile_token, 'synthetic-challenge');
    assert.equal(body.terms_accepted, true);
    assert.equal(body.privacy_accepted, true);
    assert.equal(body.data_responsibility_acknowledged, true);
    assert.equal(body.accountant_operator_terms_accepted, isAccountantFirm ? true : null);
    assert.equal(body.base_currency, 'EUR');
  }
});

function handleResponse(response) {
  const start = html.indexOf('                let data;');
  const end = html.indexOf('                // Notify support of new signup', start);
  assert.ok(start > 0 && end > start);
  return vm.runInNewContext('(async () => {' + html.slice(start, end) + 'return data;})()', {
    response, formData: new Map([['baseCurrency','EUR']]), console: { log() {}, error() {} },
    highlightFieldError() {}, resetTurnstile() {},
  });
}

test('chosen currency must be acknowledged before the new form signals success', async () => {
  const data=await handleResponse(new Response(JSON.stringify({success:true,base_currency:'EUR'}),{status:200}));
  assert.equal(data.base_currency,'EUR');
  await assert.rejects(handleResponse(new Response(JSON.stringify({success:true}),{status:200})),/do not sign up again/);
});

test('server rejection and malformed responses still stop success', async () => {
  await assert.rejects(handleResponse(new Response(JSON.stringify({ error: 'Synthetic rejection' }), { status: 400 })), /Synthetic rejection/);
  await assert.rejects(handleResponse(new Response('Synthetic unavailable', { status: 503 })), /Server error: Synthetic unavailable/);
});

test('inline classic scripts parse', () => {
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=|application\/ld\+json|type=["']module/.test(match[1])) continue;
    new vm.Script(match[2]);
  }
});

test('a missing backend protocol stops before POST rather than losing the choice', async () => {
  const start=html.indexOf("                signupFailureStage = 'signup_request';");
  const end=html.indexOf('                const response = await fetch',start);
  const calls=[];
  await assert.rejects(vm.runInNewContext('(async () => {'+html.slice(start,end)+'})()',{
    signupFailureStage:'',fetch:async(url,options)=>{calls.push(options.method);return {ok:true,headers:new Headers()};}
  }),/Company setup is being updated/);
  assert.deepEqual(calls,['OPTIONS']);
});
