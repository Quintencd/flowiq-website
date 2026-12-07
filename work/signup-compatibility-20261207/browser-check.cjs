async page => {
  await page.reload();
  await page.setViewportSize({width:1440,height:1000});
  const requests = [];
  let mode = 'success';
  await page.route('**/functions/v1/public-signup', async route => {
    requests.push({method: route.request().method(), body: route.request().postDataJSON()});
    await route.fulfill({status: mode === 'success' ? 200 : 400, contentType:'application/json', headers:{'Access-Control-Allow-Origin':'*'}, body:JSON.stringify(mode === 'success' ? {success:true,org_id:'synthetic-org',user_id:'synthetic-user'} : {error:'Synthetic signup rejection'})});
  });
  await page.route('**/api/signup-notify', route => route.fulfill({status:200,body:'{}'}));
  async function fill() {
    await page.getByLabel('Company Name *',{exact:true}).fill('Synthetic compatibility check');
    // Source menu is already open from the inspected snapshot.
    if (await page.locator('#signupReferralSourceMenu').isVisible()) await page.locator('#signupReferralSourceMenu [role=option]').first().click();
    else {await page.getByRole('button',{name:'Select source',exact:true}).click();await page.locator('#signupReferralSourceMenu [role=option]').first().click();}
    for (const [button,menu] of [['Select your industry','industryMenu'],['Select size','employeesMenu'],['Select country','countryMenu']]) {
      await page.getByRole('button',{name:button,exact:true}).click();
      await page.locator('#'+menu+' [role=option]').first().click();
    }
    for (const [label,value] of [['First Name *','Synthetic'],['Last Name *','Check'],['Work Email *','synthetic@example.invalid'],['Phone Number *','+27000000000'],['Password *','Zk9!vR2#Lm8@Qp6']]) await page.getByLabel(label,{exact:true}).fill(value);
    for (const id of ['terms','privacy','dataRiskAcknowledgement']) await page.locator('label[for="'+id+'"]').first().click();
  }
  await fill();
  await page.getByRole('button',{name:'Create My FlowIQ Workspace',exact:true}).click();
  await page.getByText('Please fill in all required fields: security verification',{exact:true}).waitFor();
  if (requests.length) throw new Error('Missing security verification reached signup');
  await page.evaluate(() => window.onFlowIQTurnstileSuccess('synthetic-challenge'));
  await page.getByRole('button',{name:'Create My FlowIQ Workspace',exact:true}).click();
  await page.getByText('Account created!',{exact:true}).waitFor();
  if (requests.length !== 1 || requests[0].method !== 'POST' || 'base_currency' in requests[0].body) throw new Error('Wrong request contract');
  await page.locator('#password').fill('');
  await page.screenshot({path:'output/playwright/signup-compatibility-20261207/desktop-success.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'output/playwright/signup-compatibility-20261207/mobile-success.png',fullPage:true});
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  if (overflow) throw new Error('Mobile horizontal overflow');
  await page.reload();
  await fill();
  await page.evaluate(() => window.onFlowIQTurnstileSuccess('synthetic-challenge'));
  mode = 'error';
  await page.getByRole('button',{name:'Create My FlowIQ Workspace',exact:true}).click();
  await page.getByText('Synthetic signup rejection',{exact:true}).waitFor();
  if (requests.length !== 2 || await page.locator('#submitButton').isDisabled()) throw new Error('Retry state incorrect');
  console.log(JSON.stringify({result:'PASS',desktop:'1440x1000',mobile:'390x844',securityRefusal:true,legacySuccess:true,serverRejection:true,retryEnabled:true,signupPOSTs:requests.length,liveWrites:0,horizontalOverflow:overflow}));
}
