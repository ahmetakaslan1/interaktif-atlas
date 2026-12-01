const { chromium } = require('playwright-core');
const fs = require('fs'),
  http = require('http'),
  path = require('path'),
  assert = require('assert/strict');
const root = process.env.ATLAS_WEB_ROOT ? path.resolve(process.env.ATLAS_WEB_ROOT) : path.resolve(__dirname, '../.expo/regression');
const server = http.createServer((req, res) => {
  const p = path.join(
    root,
    decodeURIComponent(new URL(req.url, 'http://localhost').pathname),
  );
  const file =
    p.startsWith(root) && fs.existsSync(p) && fs.statSync(p).isFile()
      ? p
      : path.join(root, 'index.html');
  res.setHeader(
    'Content-Type',
    file.endsWith('.js')
      ? 'application/javascript'
      : file.endsWith('.html')
        ? 'text/html; charset=utf-8'
        : 'application/octet-stream',
  );
  fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      const message = m.text();
      if (
        /Unexpected text node|Unknown event handler property|Require cycle:|useNativeDriver.*not supported|not a valid number or percentage|Linking requires a build-time setting/.test(
          message,
        )
      ) {
        errors.push(message);
      }
    });
    page.setDefaultTimeout(4500);
    const txt = (s) => page.getByText(s, { exact: true }).last(),
      tap = (s) => txt(s).click(),
      seen = (s) => txt(s).waitFor();
    const go = async (s) => {
      await page.goto(origin + s);
      await page.getByText('Ayarlar', { exact: true }).first().waitFor();
    };
    const pick = async (q, name, label = 'İl adı veya plaka') => {
      await page.getByRole('textbox', { name: label }).fill(q);
      await page
        .getByRole('button')
        .filter({ has: page.getByText(name, { exact: true }) })
        .last()
        .click();
    };
    await go('/settings');
    const paletteButton = (name) => page.getByRole('radio', { name, exact: true });
    const activePalette = (name) => page.getByRole('radio', { name, exact: true, checked: true }).waitFor();
    await activePalette('Klasik Yeşil');
    await tap('Açık');
    await paletteButton('Okyanus Mavisi').click();
    await activePalette('Okyanus Mavisi');
    const normalFill = (color) =>
      page
        .locator('svg path[fill-rule="evenodd"][fill="' + color + '"]')
        .first()
        .waitFor();
    await go('/atlas?mode=plain');
    await normalFill('#a6c6e3');
    await go('/settings');
    await tap('Koyu');
    await activePalette('Okyanus Mavisi');
    await page.reload();
    await activePalette('Okyanus Mavisi');
    await go('/atlas?mode=plain');
    await normalFill('#385d83');
    await go('/settings');
    await paletteButton('Bakır Günbatımı').click();
    await activePalette('Bakır Günbatımı');
    await go('/atlas?mode=plain');
    await normalFill('#794e46');
    await go('/settings');
    await tap('Açık');
    await activePalette('Bakır Günbatımı');
    await go('/atlas?mode=plain');
    await normalFill('#d0a691');
    await go('/settings');
    await tap('Koyu');
    await paletteButton('Klasik Yeşil').click();
    await activePalette('Klasik Yeşil');
    await go('/atlas?mode=plain');
    await normalFill('#405965');
    await go('/settings');
    await tap('Sistem');
    await page.emulateMedia({ colorScheme: 'dark' });
    await go('/atlas?mode=plain');
    await normalFill('#405965');
    await page.emulateMedia({ colorScheme: 'light' });
    await go('/atlas?mode=plain');
    await normalFill('#b6ccd0');
    console.log(
      'PASS independent palette and appearance, persistence, province colors, classic reset',
    );
    await go('/');
    await page.getByRole('button', { name: 'Haritalar', exact: true }).click();
    await tap('Sade Harita');
    await pick('47', 'Mardin');
    await seen('47 · Mardin');
    await tap('♡ Favori');
    await tap('Detay');
    await tap('Haritaya dön');
    await tap('Mesafe aracı');
    const map = page.locator('svg[viewBox]').last();
    await page.waitForTimeout(200);
    const vb = await map.getAttribute('viewBox');
    await pick('sivas', 'Sivas');
    await pick('erzurum', 'Erzurum');
    await seen('Kuş uçuşu · 364 km');
    assert.equal(
      (await map.getAttribute('viewBox')).split(' ')[2],
      vb.split(' ')[2],
    );
    await tap('Karayolu');
    await page.getByText(/KGM cetveli/).waitFor();
    await tap('Yeni ölçüm');
    await page.getByRole('button', { name: 'Mesafe aracını kapat' }).click();
    console.log(
      'PASS navigation, favorite, details, distance endpoints and viewport, road table, reset and close',
    );
    await go('/atlas?mode=nearby');
    await pick('igdir', 'Iğdır');
    for (const n of [3, 10, 5]) {
      await tap(String(n));
      assert.equal(
        await page.locator('svg text').filter({ hasText: / km/ }).count(),
        n,
      );
    }
    await go('/atlas?mode=named');
    await pick('47', 'Mardin');
    await seen('♥ Favoride');
    await page.setViewportSize({ width: 844, height: 390 });
    assert.ok(await map.isVisible());
    console.log(
      'PASS nearest counts, normalized search, favorites on reload, landscape',
    );
    await go('/travelled');
    await pick('47', 'Mardin', 'Gezdiğim ili bul');
    await seen('81 ilin 1’ini gezdim');
    await page.reload();
    await seen('81 ilin 1’ini gezdim');
    const download = page.waitForEvent('download');
    await tap('Haritayı indir');
    assert.equal((await download).suggestedFilename(), 'gezilen-iller.svg');
    await pick('47', 'Mardin', 'Gezdiğim ili bul');
    await seen('81 ilin 0’ini gezdim');
    await go('/compare');
    await pick('06', 'Ankara', 'Birinci il');
    await pick('34', 'İstanbul', 'İkinci il');
    await page.getByText(/Kuş uçuşu · \d+ km/).waitFor();
    await go('/quiz');
    await tap('Plakadan bul');
    const prompt = await page.getByText(/hangi ilin plakası/).innerText();
    const plate = parseInt(prompt);
    await tap(
      require('../src/data/provinces.json').provinces.find(
        (p) => p.plateCode === plate,
      ).name,
    );
    await seen('Doğru!');
    await tap('Sonraki soru');
    await page.reload();
    await page.getByText(/Doğru · 1\/1/).waitFor();
    await go('/nature');
    await page.locator('svg text').filter({ hasText: 'Van Gölü' }).waitFor();
    await tap('Göller');
    assert.equal(
      await page.locator('svg text').filter({ hasText: 'Van Gölü' }).count(),
      0,
    );
    await tap('Göller');
    await page.setViewportSize({ width: 390, height: 844 });
    await go('/atlas?mode=plain');
    await tap('Mesafe aracı');
    const provinceTap = async (id) => {
      const p = require('../src/data/provinces.json').provinces.find(
        (v) => v.plateCode === id,
      );
      const point = await map.evaluate((svg, c) => {
        const pt = new DOMPoint(
          (c.lon - 25) * 50,
          (43 - c.lat) * 65,
        ).matrixTransform(svg.getScreenCTM());
        return { x: pt.x, y: pt.y };
      }, p.centroid);
      await page.touchscreen.tap(point.x, point.y);
    };
    await provinceTap(58);
    await seen('Sivas');
    await provinceTap(25);
    await seen('Erzurum');
    await seen('Kuş uçuşu · 364 km');
    await page.context().setOffline(true);
    await tap('Karayolu');
    await page.getByText(/KGM cetveli/).waitFor();
    await page.getByText(/Çevrimdışı ·/).waitFor();
    await page.context().setOffline(false);
    await page.getByRole('button', { name: 'Mesafe aracını kapat' }).click();
    await go('/atlas?mode=nearby');
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: {
          getCurrentPosition: (ok, no) => no({ code: 1, message: 'denied' }),
        },
      }),
    );
    await tap('Bulunduğum il');
    await page.getByText(/Konum izni verilmedi|Konum alınamadı/).waitFor();
    console.log(
      'PASS touch map hit testing, offline KGM lookup, denied location flow',
    );
    await go('/maps');
    for (const title of [
      'Gezdiğim İller',
      'Doğal Katmanlar',
      'İl Karşılaştırma',
    ])
      await seen(title);
    await go('/history');
    await tap('Germiyanoğulları');
    await page.locator('svg text').filter({ hasText: 'Kütahya' }).waitFor();
    const width = async () =>
      Number((await map.getAttribute('viewBox')).split(' ')[2]);
    const before = await width();
    await page
      .getByRole('button', { name: 'Yakınlaştır', exact: true })
      .click();
    assert.ok((await width()) < before);
    await page.getByRole('button', { name: 'Uzaklaştır', exact: true }).click();
    assert.ok(Math.abs((await width()) - before) < 1);
    const rect = await map.boundingBox();
    await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await page.mouse.wheel(0, -180);
    await page.waitForFunction(
      (w) =>
        Number(
          document
            .querySelector('svg[viewBox]')
            .getAttribute('viewBox')
            .split(' ')[2],
        ) < w,
      before,
    );
    await go('/quiz');
    await tap('Plakadan bul');
    const code = parseInt(
      await page.getByText(/hangi ilin plakası/).innerText(),
    );
    const options = page.getByRole('button');
    const correct = require('../src/data/provinces.json').provinces.find(
      (p) => p.plateCode === code,
    ).name;
    const alternatives = require('../src/data/provinces.json').provinces.filter(
      (p) => p.name !== correct,
    );
    for (const p of alternatives) {
      const option = options.filter({
        hasText: new RegExp('^' + p.name + '$'),
      });
      if (await option.count()) {
        await option.click();
        break;
      }
    }
    await seen('Yanlış cevap');
    await page.getByText(new RegExp('Doğru cevap: ' + correct)).waitFor();
    await go('/');
    await seen('Atlas');
    await page
      .getByRole('button', { name: 'Uzay Atlası', exact: true })
      .click();
    for (const stage of [
      'Dünya ve Ay',
      'Güneş Sistemi',
      'Yakın yıldızlar',
      'Samanyolu',
      'Yerel Grup',
    ]) {
      await page.getByRole('button', { name: /Uzaklaş/ }).click();
      await page.getByRole('heading', { name: stage, exact: true }).waitFor();
      if (stage === 'Güneş Sistemi') {
        await tap('Duraklat');
        await page.getByTestId('orbit-planet-5').locator('circle').nth(1).tap();
        await seen('Satürn · Güneş’e en yakın 6. gezegen');
      }
    }
    await page.getByRole('button', { name: /Yaklaş/ }).click();
    await page
      .getByRole('heading', { name: 'Samanyolu', exact: true })
      .waitFor();
    console.log(
      'PASS Turkish menu titles, history location, zoom controls and wheel, wrong answer, space journey',
    );
    await go('/daily');
    await pick('06', 'Ankara', 'Tahminini yaz');
    await page.getByText(/^Ankara · /).waitFor();
    await page.reload();
    await page.getByText(/^Ankara · /).waitFor();
    await go('/thematic');
    await tap('Kartogram');
    assert.equal(await page.locator('svg circle').count(), 81);
    await tap('Rakım');
    await seen('İl merkezi rakımı · KGM');
    await go('/scale');
    await tap('Daha büyük');
    await page.waitForFunction(
      () =>
        !Array.from(document.querySelectorAll('[role="button"]'))
          .find((e) => e.textContent === 'Daha küçük')
          ?.hasAttribute('disabled'),
    );
    await tap('Derinlik ve yükseklik');
    await tap('Mariana Çukuru');
    await seen('-10.900 m');
    await page.screenshot({
      path: path.resolve(__dirname, '../.expo/depth-mobile.png'),
    });
    await tap('Gerçek boyut');
    await tap('Kuzey Amerika');
    await tap('+');
    await seen('140%');
    const overlay = page.locator('svg path').last();
    const beforeDrag = await overlay.getAttribute('transform');
    const box = await page.locator('svg').last().boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, {
      steps: 6,
    });
    await page.mouse.up();
    assert.notEqual(await overlay.getAttribute('transform'), beforeDrag);
    await tap('Sığdır');
    await seen('100%');
    for (const region of ['Afrika', 'Asya', 'Okyanusya', 'Antarktika']) {
      await tap(region);
      assert.ok(
        (await page.locator('svg path').first().getAttribute('d')).length > 100,
      );
    }
    await tap('Ay diski');
    assert.equal(await page.locator('svg circle').count(), 1);
    await go('/geology');
    await tap('Kambriyen çeşitlenmesi');
    await page.getByText(/Trilobit · Şematik çizim/).waitFor();
    await tap('Homo sapiens');
    await page.getByText(/yaklaşık 0,3 milyon yıl/).waitFor();
    await go('/personal');
    await page.getByLabel('Anı yaz').fill('Regresyon gözlemi');
    await tap('Kaydet');
    await page.reload();
    await seen('Regresyon gözlemi');
    await go('/elements');
    await page.getByRole('button', { name: 'Demir', exact: true }).click();
    await seen('Demir · Fe');
    await page
      .getByText(/İçten dışa elektron sayısı · 2 \/ 8 \/ 14 \/ 2/)
      .waitFor();
    await page.setViewportSize({ width: 1366, height: 820 });
    await go('/worldmap');
    const worldSvg = page.locator('svg').first();
    const india = await worldSvg.evaluate((el) => {
      const pt = new DOMPoint(259, 67).matrixTransform(el.getScreenCTM());
      return { x: pt.x, y: pt.y };
    });
    await page.mouse.click(india.x, india.y);
    await page.getByText(/Başkent · New Delhi/).waitFor();
    const initialFrame = await worldSvg.getAttribute('viewBox');
    await tap('+');
    assert.ok(
      Number((await worldSvg.getAttribute('viewBox')).split(' ')[2]) <
        Number(initialFrame.split(' ')[2]),
    );
    const worldBox = await worldSvg.boundingBox();
    const drag = async () => {
      await page.mouse.move(
        worldBox.x + worldBox.width / 2,
        worldBox.y + worldBox.height / 2,
      );
      await page.mouse.down();
      await page.mouse.move(
        worldBox.x + worldBox.width * 0.62,
        worldBox.y + worldBox.height * 0.63,
        { steps: 6 },
      );
      await page.mouse.up();
    };
    const zoomedFrame = await worldSvg.getAttribute('viewBox');
    await drag();
    assert.notEqual(await worldSvg.getAttribute('viewBox'), zoomedFrame);
    await tap('Sığdır');
    assert.equal(await worldSvg.getAttribute('viewBox'), initialFrame);
    await tap('Küreyi döndür');
    const globePath = worldSvg.locator('path').first(),
      beforeRotate = await globePath.getAttribute('d');
    await drag();
    assert.notEqual(await globePath.getAttribute('d'), beforeRotate);
    await tap('Düz harita');
    const pinchBefore = Number(
      (await worldSvg.getAttribute('viewBox')).split(' ')[2],
    );
    const touch = await page.context().newCDPSession(page);
    const cx = worldBox.x + worldBox.width / 2,
      cy = worldBox.y + worldBox.height / 2;
    const sendTouch = (type, distance) =>
      touch.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: distance
          ? [
              { x: cx - distance, y: cy, id: 1 },
              { x: cx + distance, y: cy, id: 2 },
            ]
          : [],
      });
    await sendTouch('touchStart', 30);
    await sendTouch('touchMove', 50);
    await sendTouch('touchMove', 90);
    await sendTouch('touchEnd', 0);
    assert.ok(
      Number((await worldSvg.getAttribute('viewBox')).split(' ')[2]) <
        pinchBefore,
    );
    await touch.detach();
    await page.getByLabel('Ülke adı').fill('Japonya');
    await tap('Japonya');
    await page.getByText(/Başkent · Tokyo/).waitFor();
    await tap('Gerçek boyutla karşılaştır');
    await tap('Dünya');
    await page.screenshot({
      path: path.resolve(__dirname, '../.expo/worldmap-desktop.png'),
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await go('/world');
    await page
      .getByText('Türkiye ile saat farkı yok', { exact: true })
      .waitFor();
    await tap('Mısır');
    await page.getByText(/Türkiye (saatine göre|ile saat farkı yok)/).waitFor();
    await tap('Referans ülkeyi değiştir');
    await tap('Amerika Birleşik Devletleri referans olsun');
    await page
      .getByText(/Amerika Birleşik Devletleri saatine göre .* ileri/)
      .waitFor();
    await page.reload();
    await page
      .getByText(/Amerika Birleşik Devletleri saatine göre .* ileri/)
      .waitFor();
    await tap('Başkent sorusu');
    await seen('Bu ülkenin başkenti hangisi?');
    await go('/space');
    await page.getByRole('button', { name: 'Yerel Grup durağı' }).click();
    await page
      .getByRole('heading', { name: 'Yerel Grup', exact: true })
      .waitFor();
    await page.getByRole('button', { name: 'Dünya durağı' }).click();
    await page.getByRole('heading', { name: 'Dünya', exact: true }).waitFor();
    const track = page.getByRole('slider', { name: 'Uzay ölçeği' });
    const rail = await track.boundingBox();
    await page.mouse.move(rail.x + rail.width * 0.08, rail.y + rail.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      rail.x + rail.width * 0.58,
      rail.y + rail.height / 2,
      { steps: 12 },
    );
    await page.mouse.up();
    await page
      .getByRole('heading', { name: 'Yakın yıldızlar', exact: true })
      .waitFor();
    await tap('Gökyüzü takvimi');
    await page.getByLabel('Gökyüzü tarihi').fill('2000-02-30');
    await page.getByText(/geçerli bir tarih/).waitFor();
    await page.getByLabel('Gökyüzü tarihi').fill('2000-02-29');
    await page.getByText(/Ufkun üstünde/).waitFor();
    console.log(
      'PASS daily persistence, thematic layers, true size, geology, memories, elements, world and calendar',
    );
    await page.getByLabel('Gökyüzü saati').fill('03:15');
    await page.locator('#atlas-sky-poster svg').getByText(/03:15/).waitFor();
    const skyDownload = page.waitForEvent('download');
    await tap('Gökyüzü posterini aktar');
    assert.equal(
      (await skyDownload).suggestedFilename(),
      'atlas-gokyuzu-2000-02-29.svg',
    );
    await go('/wildlife');
    await tap('Kuş');
    await page
      .getByRole('button', { name: /Görseli büyüt/ })
      .first()
      .click();
    await page.getByRole('button', { name: 'Görseli kapat' }).waitFor();
    await tap('+');
    await seen('%150');
    await tap('Sığdır');
    await seen('%100');
    await tap('Görseli kapat');
    await page.waitForFunction(() =>
      Array.from(document.images).some(
        (img) => img.complete && img.naturalWidth > 0,
      ),
    );
    await page.screenshot({
      path: path.resolve(__dirname, '../.expo/wildlife-mobile.png'),
    });
    await page
      .getByRole('button', { name: 'Gördüm', exact: true })
      .first()
      .click();
    await page.reload();
    await seen('✓ Gördüm');
    await tap('✓ Gördüm');
    await page.getByText(/Gördüklerim: 0/).waitFor();
    console.log('PASS wildlife filter, persisted observation and removal');
    assert.deepEqual(errors, []);
    console.log(
      'PASS visits persist/remove/export, comparison, quiz scoring and persistence, natural layer toggles, no React errors',
    );
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
