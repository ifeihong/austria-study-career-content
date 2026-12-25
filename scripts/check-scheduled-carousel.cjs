'use strict';
const fs = require('node:fs');
const { checkCarousel } = require('./check-carousel.cjs');

function checkPlan(post) {
  const pages = post.pages;
  if (!Array.isArray(pages) || pages.length < 5 || pages.length > 9) {
    throw new Error('图文须规划 5–9 页');
  }
  const interior = pages.slice(1, -1);
  if (new Set(interior.map(page => page.layout)).size < 2 ||
      interior.some((page, i) => i >= 2 &&
        page.layout === interior[i - 1].layout &&
        page.layout === interior[i - 2].layout)) {
    throw new Error('内页需要至少两种阅读结构，且不得连续三页使用同一结构');
  }
}

function checkReview(post, review) {
  if (review?.visualComparison !== '通过' || !review.comparisonNote?.trim()) {
    throw new Error('须记录封面、代表内页与近期成品的并排对照');
  }
  const contrast = review.crossPost;
  const detail = value => typeof value === 'string' && value.trim().length >= 8;
  const keys = ['cover', 'interior', 'imageTextBalance'];
  if (!detail(contrast?.reference) ||
      keys.filter(key => detail(contrast[key])).length < 2) {
    throw new Error('跨篇对照须指明实际参照成图，并说明至少两类可见差异');
  }
  const additions = review.contentAdditions;
  if (!Array.isArray(additions) || additions.length < 2 ||
      additions.some(entry => !post.pages.some(page => page.id === entry.pageId) ||
        !detail(entry.newInformation) || !detail(entry.readerUse)) ||
      new Set(additions.map(entry => entry.pageId)).size < 2 ||
      new Set(additions.map(entry => entry.newInformation.trim())).size < 2) {
    throw new Error('须在两张不同页面记录具体新增信息及读者用法');
  }
  const pages = review.pages;
  if (!Array.isArray(pages) || pages.length !== post.pages.length ||
      post.pages.some((page, i) => pages[i]?.id !== page.id ||
        !['readerTakeaway', 'visualCheck', 'revision'].every(key =>
          typeof pages[i]?.[key] === 'string' && pages[i][key].trim()))) {
    throw new Error('审查记录须逐页对应，填写读者收获、成图检查和修订结果');
  }
}

if (require.main === module) {
  try {
    const [input, directory, record] = process.argv.slice(2);
    const read = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    if (!input || Boolean(directory) !== Boolean(record)) {
      throw new Error('用法：node scripts/check-scheduled-carousel.cjs post.json [日期目录 review.json]');
    }
    const post = read(input);
    checkPlan(post);
    if (directory) {
      const files = fs.readdirSync(directory, { withFileTypes: true });
      const names = files.filter(file => file.isFile()).map(file => file.name);
      if (checkCarousel(names) !== post.pages.length || !names.includes('发布文案.txt')) {
        throw new Error('交付目录与计划页数或文案不一致');
      }
      checkReview(post, read(record));
    }
    console.log(directory ? '结构与验收记录通过。' : '页面结构通过。');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { checkPlan, checkReview };
