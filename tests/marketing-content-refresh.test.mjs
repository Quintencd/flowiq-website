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
