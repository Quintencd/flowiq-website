import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
const read = path => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('public ERP route is no longer ignored and keeps canonical and rewrite', () => {
  const root = new URL('../', import.meta.url);
  assert.match(read('.gitignore'), /!\/erp-for-multi-branch-businesses\.html/);
  assert.match(read('erp-for-multi-branch-businesses.html'), /rel="canonical" href="https:\/\/www.flowiq.info\/erp-for-multi-branch-businesses"/);
  assert.match(read('netlify.toml'), /from = "\/erp-for-multi-branch-businesses"\s+to = "\/erp-for-multi-branch-businesses.html"/);
  const ignored = execFileSync('git', ['ls-files', '--others', '--ignored', '--exclude-standard', '--', 'erp-for-multi-branch-businesses.html'], { cwd: root, encoding: 'utf8' });
  assert.equal(ignored, '');
});

test('unfinished Business Units offer is retained but not publicly discoverable', () => {
  const directory = read('modules.html');
  const navigation = read('assets/js/main.js');
  const sitemap = read('sitemap.xml');
  const detail = read('modules/business-units.html');
  const redirects = read('netlify.toml');

  assert.doesNotMatch(directory, /Business Units|business-units/);
  assert.doesNotMatch(navigation, /Business Units|business-units/);
  assert.doesNotMatch(sitemap, /modules\/business-units\.html/);
  assert.match(detail, /<meta name="robots" content="noindex,nofollow,noarchive">/);
  assert.match(redirects, /from = "\/modules\/business-units"\s+to = "\/modules\.html"\s+status = 302\s+force = true/);
  assert.match(redirects, /from = "\/modules\/business-units\.html"\s+to = "\/modules\.html"\s+status = 302\s+force = true/);
});

test('Business Units stays absent while WhatsApp messaging has a discoverable paid offer', () => {
  const pricing = read('pricing.html');
  const payload = JSON.parse(read('pricing-data.json'));

  assert.match(pricing, /messaging_pack/);
  assert.match(pricing, /Already use your number in WhatsApp/);
  assert.doesNotMatch(pricing, /Business Units|business_units/);
  for (const plan of Object.values(payload.plans || {})) {
    assert.equal(plan?.add_ons?.messaging_pack?.name, 'WhatsApp messaging');
    assert.equal(plan?.add_ons?.messaging_pack?.price, 250);
    assert.equal(plan?.add_ons?.business_units, undefined);
  }
  for (const industry of payload?.industry_module_recommendations?.industries || []) {
    assert.equal(industry.selectableAddOns?.includes('business_units'), false);
  }
});

test('calculator clearly separates free estimate from app workflow; formula remains unchanged', () => {
  const html = read('tools/landed-cost-calculator.html');
  assert.match(html, /standalone planning tool/);
  assert.match(html, /does not allocate mixed SKUs, convert currencies or update inventory/);
  assert.doesNotMatch(html, /5–15%|calculator feeds directly|This calculator is not a standalone/);
  assert.match(html, /var total = productCost \+ freight \+ duty;/);
  assert.match(html, /var perUnit = total \/ units;/);
  assert.match(html, /data-calculator-id="landed-cost"/);
});

test('signup completion emits once with and without growth bridge', () => {
  const html = read('signup/index.html');
  const block = html.slice(html.indexOf('                const signupCompletion ='), html.indexOf("                messageDiv.className = 'p-4 rounded-lg bg-green"));
  for (const bridge of [true, false]) {
    const events = [];
    const window = { FlowIQWebsiteAnalytics: { track: (...args) => events.push(args) } };
    if (bridge) window.FlowIQGrowthAnalytics = { trackAccountCreated: payload => window.FlowIQWebsiteAnalytics.track('web_signup_complete', payload) };
    vm.runInNewContext(block, { window, accountTypeValue: 'organization', signupReferralSource: 'search', shopifyInstallClaim: null });
    assert.equal(events.length, 1);
    assert.equal(events[0][0], 'web_signup_complete');
  }
});

test('required fields and Turnstile remain enforced; validation receives structured telemetry', () => {
  const html = read('signup/index.html');
  assert.match(html, /if \(!turnstileToken\)/);
  assert.match(html, /validationErrors.push\('security verification'\)/);
  assert.match(html, /validationError.code = 'required_fields_missing'/);
  assert.match(html, /validation_fields: Array.isArray/);
  assert.match(html, /assets\/signup-error-telemetry\.js/);
  assert.match(html, /isRepeatedRequiredFieldError/);
  assert.match(html, /signupFailureStage = 'signup_request';\s+const currencyProtocol = await fetch/);
});

test('identical incomplete signup attempts emit one validation event per browser session', () => {
  const storage = new Map();
  const context = {
    sessionStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value),
    },
  };
  vm.runInNewContext(read('assets/signup-error-telemetry.js'), context);
  const { shouldTrackRequiredFields } = context.FlowIQSignupErrorTelemetry;
  assert.equal(shouldTrackRequiredFields(['industry', 'country']), true);
  assert.equal(shouldTrackRequiredFields(['country', 'industry']), false);
  assert.equal(shouldTrackRequiredFields(['industry', 'employees']), true);
});
