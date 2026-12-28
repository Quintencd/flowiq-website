import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { getModuleDemo, moduleDemos } from '../scripts/demo-recordings/modules.mjs'

const file = path => new URL('../' + path, import.meta.url)
const read = path => readFileSync(file(path), 'utf8')
const library = read('walkthroughs/index.html')
const demos = runInNewContext(library.match(/const demos = (\[[\s\S]*?\n    \]);/)[1])

test('library counts, unique ids, videos, posters and chapter cues agree', () => {
  assert.equal(new Set(demos.map(d => d.id)).size, demos.length)
  assert.ok(library.includes(`<strong>${demos.length}</strong><span>guided videos`))
  const examples = demos.filter(d => d.example)
  assert.ok(library.includes(`<strong>${examples.length}</strong><span>worked examples`))
  for (const d of demos) {
    assert.ok(existsSync(file(`assets/videos/demo-library/${d.asset}.mp4`)), d.id)
    assert.ok(existsSync(file(`assets/images/demo-library-posters/${d.asset}.jpg`)), d.id)
  }
  for (const d of examples) {
    assert.equal(d.duration, '0:24')
    assert.deepEqual(Array.from(d.callouts, c => c.at), [0, 8, 16])
    assert.deepEqual(d.callouts.map(c => c.title), d.chapters)
  }
})

test('retired recordings and posters stay out of the public library and bulk recorder', () => {
  for (const id of ['settings-admin', 'companiesiq', 'invoiceiq', 'inventoryiq']) {
    assert.equal(getModuleDemo(id), null)
    assert.ok(!moduleDemos.some(d => d.id === id))
    assert.ok(demos.find(d => d.id === id)?.example)
    assert.ok(!existsSync(file(`assets/videos/demo-library/${id}-real-clickthrough-v1.mp4`)))
    assert.ok(!existsSync(file(`assets/images/demo-library-posters/${id}-real-clickthrough-v1.jpg`)))
  }
})

test('featured video links resolve while tailored demo and pricing remain available', () => {
  for (const id of ['ai-auto-capture', 'companiesiq', 'invoiceiq', 'inventoryiq', 'importiq']) {
    const page = read(`modules/${id}.html`)
    assert.ok(page.includes(`href="/walkthroughs/?demo=${id}#module-demos"`))
    assert.ok(demos.some(d => d.id === id))
    assert.match(page, /href="\/book-demo">Book a tailored walkthrough/)
    assert.match(page, /href="\/pricing">View pricing/)
  }
  assert.match(read('index.html'), /href="\/walkthroughs\/\?demo=ai-auto-capture#module-demos"/)
})

test('brochure links to demo and attributed results without legacy promises', () => {
  const page = read('brochure.html')
  assert.match(page, /href="\/book-demo"[^>]*>Book a Demo/)
  for (const slug of ['biomek', 'ce-legal']) assert.ok(page.includes(`href="/customers/${slug}-case-study"`))
  assert.doesNotMatch(page, /2024 FlowIQ|SOC 2 Certified|Live in 24 Hours|Unlimited users|Automatic two-way sync/i)
})

test('the shared menu and examples cover the public catalogue exactly once', async () => {
  const { modules } = await import('../tools/module-catalog.mjs')
  const { examples } = await import('../tools/module-examples.mjs')
  const groups = JSON.parse(read('assets/js/main.js').match(/var moduleGroups = (.*);/)[1])
  const slugs = modules.map(entry => entry.slug).sort()
  assert.deepEqual(groups.flatMap(([, links]) => links.map(([slug]) => slug)).sort(), slugs)
  assert.deepEqual(Object.keys(examples).sort(), slugs)
  for (const entry of modules) {
    const html = read('modules/' + entry.slug + '.html')
    assert.ok(html.includes('id="proof-heading"'), entry.slug)
    if (entry.releaseNote) assert.ok(html.includes(entry.releaseNote), entry.slug)
  }
})

test('guide FAQ schema matches the visible questions and answers', async () => {
  const { readdirSync } = await import('node:fs')
  const signatures = new Set()
  for (const path of readdirSync(file('')).filter(name => name.endsWith('.html'))) {
    const html = read(path)
    if (!html.includes('<details><summary>')) continue
    const faq = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
      match => JSON.parse(match[1])).find(item => item['@type'] === 'FAQPage')
    assert.ok(faq, path)
    const visible = Array.from(html.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g),
      ([, q, a]) => [q, a].map(text => text.replaceAll('&amp;', '&').replaceAll('&#x27;', "'")))
    assert.deepEqual(visible, faq.mainEntity.map(item => [item.name, item.acceptedAnswer.text]), path)
    const signature = JSON.stringify(visible)
    assert.ok(!signatures.has(signature), path)
    signatures.add(signature)
  }
  assert.ok(signatures.size >= 26)
})

test('unreleased TimeIQ stays out of public navigation, pricing and walkthroughs', () => {
  for (const path of ['modules.html', 'assets/js/main.js', 'pricing-data.json', 'walkthroughs/index.html', 'sitemap.xml', 'public/sitemap.xml']) {
    assert.doesNotMatch(read(path), /timeiq/i, path)
  }
  assert.ok(!existsSync(file('modules/timeiq.html')))
  for (const id of ['taskiq', 'workiq']) assert.ok(read('modules.html').includes('/modules/' + id + '.html'))
})
