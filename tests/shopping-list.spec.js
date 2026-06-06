// @ts-check
const { test, expect } = require('@playwright/test');
const path = require('path');

const FILE_URL =
  'file:///' +
  path.resolve(__dirname, '../index.html').replace(/\\/g, '/');

async function addItem(page, name, qty = null) {
  await page.fill('#itemInput', name);
  await page.click('#btnAdd');
  await page.waitForSelector('.modal-bg.open');
  if (qty !== null) {
    await page.fill('#qtyInput', String(qty));
  }
  await page.click('#btnModalConfirm');
  await page.waitForSelector('.modal-bg.open', { state: 'hidden' });
}

test.describe('쇼핑 리스트 앱 기능 테스트', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(FILE_URL);
  });

  test('초기 화면: 빈 리스트와 통계 0 표시', async ({ page }) => {
    await expect(page.locator('#totalCount')).toHaveText('0');
    await expect(page.locator('#doneCount')).toHaveText('0');
    await expect(page.locator('#emptyMsg')).toBeVisible();
  });

  test('아이템 추가: 입력 후 리스트에 표시', async ({ page }) => {
    await addItem(page, '사과');
    const item = page.locator('.item').first();
    await expect(item).toBeVisible();
    await expect(item.locator('.item-label')).toHaveText('사과');
    await expect(page.locator('#totalCount')).toHaveText('1');
  });

  test('아이템 추가: 수량 2 이상이면 ×N 배지 표시', async ({ page }) => {
    await addItem(page, '달걀', 6);
    await expect(page.locator('.item').first().locator('.item-qty')).toHaveText('×6');
  });

  test('체크박스 클릭: 아이템이 완료 상태로 전환', async ({ page }) => {
    await addItem(page, '우유');
    await page.locator('.item').first().locator('.checkbox').click();
    await expect(page.locator('.item').first()).toHaveClass(/checked/);
    await expect(page.locator('#doneCount')).toHaveText('1');
  });

  test('삭제 버튼: 해당 아이템만 제거', async ({ page }) => {
    await addItem(page, '삭제할 항목');
    await addItem(page, '남길 항목');
    await page.locator('.item').first().locator('.btn-del').click();
    await expect(page.locator('.item')).toHaveCount(1);
    await expect(page.locator('.item-label').first()).toHaveText('남길 항목');
  });

  test('완료 항목 일괄 삭제', async ({ page }) => {
    await addItem(page, '삭제될 항목');
    await addItem(page, '남을 항목');
    await page.locator('.item').first().locator('.checkbox').click();
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#btnClearDone').click();
    await expect(page.locator('.item')).toHaveCount(1);
    await expect(page.locator('.item-label').first()).toHaveText('남을 항목');
  });
});
