/* Opens the parents' lock in browser tests the way a parent does: the multiplication, then a new PIN twice; or the PIN if there is one. */
const PIN='4826';
const type=async(page,s)=>{for(const k of String(s)){await page.locator('.ib-gate [data-key="'+k+'"]').click();await page.waitForTimeout(30)}await page.waitForTimeout(450)};
const sum=page=>page.evaluate(()=>{const m=document.querySelector('.ib-gate .ib-sum').textContent.match(/(\d+) × (\d+)/);return m?m[1]*m[2]:null});
async function open(page){await page.waitForSelector('.ib-gate .ib-sum');const n=await sum(page);if(n===null)return type(page,PIN);await type(page,n);await type(page,PIN);await type(page,PIN)}
async function wrong(page){await page.waitForSelector('.ib-gate .ib-sum');await type(page,String(await sum(page)).replace(/./g,'1'))}
module.exports={open,wrong,PIN};
