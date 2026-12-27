const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')

async function fixture(t) {
  const root=process.cwd()
  const types={html:'text/html',svg:'image/svg+xml',css:'text/css',js:'text/javascript',woff2:'font/woff2',jpg:'image/jpeg',webp:'image/webp',mp3:'audio/mpeg',pdf:'application/pdf',webm:'video/webm'}
  const server=http.createServer((req,res)=>{
    let file=new URL(req.url,'http://localhost').pathname
    if(file.endsWith('/'))file+='index.html'
    const abs=path.resolve(root,'.'+file)
    if(!abs.startsWith(root+path.sep)||!fs.existsSync(abs)||!fs.statSync(abs).isFile())return res.writeHead(404).end()
    res.setHeader('Content-Type',types[abs.split('.').pop()]||'application/octet-stream')
    fs.createReadStream(abs).pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome'})
  t.after(()=>browser.close())
  const base='http://127.0.0.1:'+server.address().port+'/'
  const page=await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(7000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  return {base,page,errors}
}

test('project experiments, share links and GPU fallback',async t=>{
  const {page,base,errors}=await fixture(t)
  let gpuRequests=0
  page.on('request',r=>{if(/stage\.js|surfaces\.js|three@/.test(r.url()))gpuRequests++})
  await page.route('https://cdn.jsdelivr.net/**',route=>route.abort())
  await page.goto(base+'?lite=1#projects/attendance')
  await page.waitForSelector('body.still')
  const button=i=>page.locator('#preview [data-action="'+i+'"]').click()
  const verified=()=>page.waitForSelector('#preview .experiment.verified')
  await button(0);await button(0);await verified()
  assert.match(await page.innerText('#preview .feedback'),/409/)
  await button(2)
  assert.equal(await page.locator('.verified').count(),0)
  await page.click('[data-project="1"]')
  await button(2);await verified()
  await page.click('[data-project="2"]')
  await page.click('.feedback .answers button:last-child')
  await button(2)
  await page.click('.feedback .answers button:first-child')
  await verified()
  await page.setViewportSize({width:390,height:844})
  await page.click('[data-project="3"]')
  await button(0);await button(1);await button(2)
  assert.match(await page.innerText('.experiment'),/No route/)
  await button(1);await button(2);await verified()
  assert.match(page.url(),/#projects\/packetforge$/)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  assert.equal(gpuRequests,0)
  await page.goto(base+'?lite=0#role/development')
  await page.waitForSelector('body.still')
  await page.waitForSelector('#preview .experiment')
  await page.click('#close')
  await page.waitForSelector('dialog',{state:'hidden'})
  await page.click('#by-role')
  assert.equal(await page.locator('#roles .role-list button').count(),4)
  assert.deepEqual(errors,[])
})
