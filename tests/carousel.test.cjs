const test=require('node:test');
const assert=require('node:assert/strict');
const {checkCarousel}=require('../scripts/check-carousel.cjs');
test('formal carousel limits and sequence',()=>{
 const pages=n=>Array.from({length:n},(_,i)=>'0'+(i+1)+'-page.png');
 for(const n of [4,10])assert.throws(()=>checkCarousel(pages(n)),/5–9/);
 for(const n of [5,6,7,8,9])assert.equal(checkCarousel([...pages(n),'发布文案.txt']),n);
 assert.throws(()=>checkCarousel([...pages(4),'04-copy.png']),/编号/);
 assert.throws(()=>checkCarousel([...pages(4),'06.png']),/编号/);
});

test('spot art uses only named motifs and matches card count',()=>{
 const {validatePost}=require('../scripts/render-post.cjs');
 const post=structuredClone(require('../assets/templates/t4.json'));
 assert.doesNotThrow(()=>validatePost(post));
 post.pages[2].spots.pop();
 assert.throws(()=>validatePost(post),/one per card/);
 post.pages[2].spots=['unknown'];
 assert.throws(()=>validatePost(post),/Unknown spot/);
});
