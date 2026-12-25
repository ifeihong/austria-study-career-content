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
  const review={visualComparison:'通过',comparisonNote:'对照了跨篇构图',crossPost:{reference:'上一套成品的封面和第三页',cover:'由横图换成图文分区的竖图',interior:'由连续双栏换成步骤对照'},contentAdditions:[{pageId:'1',newInformation:'可直接练习的完整例句',readerUse:'和同学轮流练习并记录'},{pageId:'2',newInformation:'区分适用条件的对照例子',readerUse:'按实际条件对照两个分支'}],pages:post.pages.map(({id})=>({id,readerTakeaway:'示例',visualCheck:'页脚可见',revision:'调整了裁切'}))};
  checkReview(post,review);
  assert.throws(()=>checkReview(post,{...review,crossPost:undefined}),/跨篇/);
  assert.throws(()=>checkReview(post,{...review,contentAdditions:[review.contentAdditions[0],review.contentAdditions[0]]}),/两张不同页面/);
  review.pages.pop();
  assert.throws(()=>checkReview(post,review),/逐页/);
});
