const test = require('node:test');
const assert = require('node:assert/strict');
const {checkPlan,checkReview} = require('../scripts/check-scheduled-carousel.cjs');
const post = {pages:['poster','feature','feature','worksheet','bands'].map((layout,i)=>({layout,id:String(i)}))};
test('scheduled carousel rejects three consecutive identical reading layouts',()=>{
  checkPlan(post);
  const repeated = JSON.parse(JSON.stringify(post));
  repeated.pages[3].layout = 'feature';
  assert.throws(()=>checkPlan(repeated),/连续三页/);
});
test('scheduled carousel requires a comparison and each page review',()=>{
  const review={visualComparison:'通过',comparisonNote:'对照了跨篇构图',pages:post.pages.map(({id})=>({id,readerTakeaway:'示例',visualCheck:'页脚可见',revision:'调整了裁切'}))};
  checkReview(post,review);
  review.pages.pop();
  assert.throws(()=>checkReview(post,review),/逐页/);
});
