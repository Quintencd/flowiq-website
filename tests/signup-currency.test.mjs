import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../signup/index.html', import.meta.url), 'utf8');

// Creation-time currency remains a held backend feature. Do not offer a choice
// the deployed handler cannot save. Historical feature tests remain in Git.
test('signup does not offer or require the unreleased currency contract', () => {
  assert.doesNotMatch(html, /baseCurrency|base_currency|X-FlowIQ-Currency-Setup|creation-v1/);
  assert.doesNotMatch(html, /Company setup is being updated/);
});

test('actual request sends one direct POST preserving security and legal consent for both account types', async () => {
  const start = html.indexOf("                signupFailureStage = 'signup_request';");
  const end = html.indexOf('\n                let data;', start);
  assert.ok(start > 0 && end > start);
  for (const isAccountantFirm of [false, true]) {
    const calls = [];
    const context = {
      signupFailureStage: 'client_validation',
      accountTypeValue: isAccountantFirm ? 'accountant_firm' : 'organization',
      isAccountantFirm, emailValue: 'synthetic@example.invalid',
      formData: new Map([['companyName', 'Synthetic'], ['password', 'synthetic-only']]),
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
      fetch: async (url, options) => { calls.push({ url, options }); return { ok: true }; },
    };
    await vm.runInNewContext('(async () => {' + html.slice(start, end) + '})()', context);
    assert.equal(context.signupFailureStage, 'signup_request');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, 'https://yvbhjlmvpipniedwvdji.supabase.co/functions/v1/public-signup');
    assert.equal(calls[0].options.method, 'POST');
    const body = JSON.parse(calls[0].options.body);
    assert.equal(body.account_type, context.accountTypeValue);
    assert.equal(body.company_name, 'Synthetic');
    assert.equal(body.turnstile_token, 'synthetic-challenge');
    assert.equal(body.terms_accepted, true);
    assert.equal(body.privacy_accepted, true);
    assert.equal(body.data_responsibility_acknowledged, true);
    assert.equal(body.accountant_operator_terms_accepted, isAccountantFirm ? true : null);
    assert.equal(Object.hasOwn(body, 'base_currency'), false);
  }
});

function handleResponse(response) {
  const start = html.indexOf('                let data;');
  const end = html.indexOf('                // Notify support of new signup', start);
  assert.ok(start > 0 && end > start);
  return vm.runInNewContext('(async () => {' + html.slice(start, end) + 'return data;})()', {
    response, console: { log() {}, error() {} },
    highlightFieldError() {}, resetTurnstile() {},
  });
}

test('legacy successful response without currency reaches success', async () => {
  const data = await handleResponse(new Response(JSON.stringify({ success: true }), { status: 200 }));
  assert.equal(data.success, true);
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
