(function () {
  'use strict';
  var D = window.WEBGIS_DATA;
  if (!D || typeof L === 'undefined') {
    document.getElementById('map').innerHTML = '<p style="padding:24px">Peta tidak dapat dimuat. Periksa koneksi internet dan berkas data/data.js.</p>';
    return;
  }

  /* ---------- tautan berita per kejadian (gabungan semua baris klaster yang sama) ---------- */
  var klLinks = {};
  ['sekolah', 'sppg'].forEach(function (k) {
    D[k].features.forEach(function (f) {
      var p = f.properties, key = p.klaster;
      if (!key) return;
      var arr = klLinks[key] || (klLinks[key] = []);
      (p.link || []).forEach(function (u) { if (arr.indexOf(u) < 0) arr.push(u); });
    });
  });

  /* ---------- konfigurasi ---------- */
  var WARNA = ['#CFE8C0', '#FDD9D0', '#F9A28F', '#E5593F', '#B3261E'];
  var LABEL = ['Tidak ada kasus', 'Rendah · 1–25', 'Sedang · 26–60', 'Tinggi · 61–150', 'Sangat tinggi · lebih dari 150'];
  function kelas(v) { return !v ? 0 : v <= 25 ? 1 : v <= 60 ? 2 : v <= 150 ? 3 : 4; }

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var fmtN = function (n) { return Number(n).toLocaleString('id-ID'); };
  function fmtTgl(iso, short) {
    if (!iso) return '—';
    return new Date(iso + 'T00:00:00').toLocaleDateString('id-ID',
      { day: 'numeric', month: short ? 'short' : 'long', year: 'numeric' });
  }

  /* ---------- legenda ---------- */
  $('legend').innerHTML = WARNA.map(function (c, i) {
    return '<li><span class="sw" style="background:' + c + '"></span>' + LABEL[i] + '</li>';
  }).join('');

  /* ---------- peta & basemap ---------- */
  var LIMIT = L.latLngBounds([-9, 101], [10, 123]);
  var map = L.map('map', { minZoom: 5, maxZoom: 17, zoomSnap: 0.5, maxBounds: LIMIT, maxBoundsViscosity: 1.0 });
  map.createPane('mask'); map.getPane('mask').style.zIndex = 380; map.getPane('mask').style.pointerEvents = 'none';
  map.createPane('pts'); map.getPane('pts').style.zIndex = 450;
  L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);

  /* Base layer = peta OpenStreetMap + penutup putih untuk daratan di luar Kalimantan (Indonesia).
     Laut tetap berwarna biru muda bawaan peta. */
  var baseGroup = L.layerGroup([
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      bounds: LIMIT, maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }),
    L.geoJSON(D.mask, {
      pane: 'mask', interactive: false,
      style: { color: '#FFFFFF', weight: 1, fillColor: '#FFFFFF', fillOpacity: 1 }
    })
  ]).addTo(map);
  function batasZoom() { map.setMinZoom(Math.max(5, map.getBoundsZoom(LIMIT, true))); }

  /* ---------- state ---------- */
  var filter = { prov: '', dari: '', sampai: '' };
  var agg = {};                       // nama wilayah -> {korban, n}
  function lolos(p) {
    if (filter.prov && p.provinsi !== filter.prov) return false;
    if (filter.dari && (!p.tanggal || p.tanggal < filter.dari)) return false;
    if (filter.sampai && (!p.tanggal || p.tanggal > filter.sampai)) return false;
    return true;
  }

  /* ---------- popup ---------- */
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } }
  function judul(u) {
    try {
      var seg = new URL(u).pathname.split('/').filter(Boolean).pop() || '';
      seg = decodeURIComponent(seg).replace(/\.(html?|php)$/i, '').replace(/[-_]+/g, ' ').trim();
      return seg.length > 70 ? seg.slice(0, 67) + '…' : seg;
    } catch (e) { return ''; }
  }
  function links(arr) {
    if (!arr || !arr.length) return '';
    return '<div class="srcs"><div class="srcs-h">Sumber berita (' + arr.length + ')</div><ol>' +
      arr.map(function (u) {
        var j = judul(u);
        return '<li><a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" title="' + esc(u) + '">' +
          '<b>' + esc(host(u)) + ' ↗</b>' + (j ? '<span>' + esc(j) + '</span>' : '') + '</a></li>';
      }).join('') + '</ol></div>';
  }
  function popSek(p) {
    var angka = /^\d+$/.test(p.korban_titik || '');
    return '<div class="pop"><h3>' + esc(p.sekolah || 'Lokasi kejadian') + '</h3>' +
      '<p class="sub">' + esc(p.kabupaten) + ' · ' + esc(p.provinsi) + '</p><dl>' +
      '<dt>SPPG</dt><dd>' + esc(p.sppg || 'Tidak diketahui') + '</dd>' +
      '<dt>Tanggal</dt><dd>' + fmtTgl(p.tanggal) + '</dd>' +
      '<dt>Korban</dt><dd><span class="danger">' + fmtN(p.korban_klaster) + ' orang</span> (estimasi kejadian)</dd>' +
      (angka && +p.korban_titik !== p.korban_klaster ? '<dt>Di titik ini</dt><dd>' + fmtN(p.korban_titik) + ' orang</dd>' : '') +
      '<dt>Dugaan</dt><dd>' + esc(p.penyebab || 'Tidak dirinci') + '</dd>' +
      (p.keluhan ? '<dt>Keluhan</dt><dd>' + esc(p.keluhan) + '</dd>' : '') +
      (p.menu ? '<dt>Menu</dt><dd>' + esc(p.menu) + '</dd>' : '') +
      '</dl>' + links(klLinks[p.klaster] || p.link) + '</div>';
  }
  function popSppg(s) {
    return '<div class="pop"><h3>' + esc(s.nama) + '</h3>' +
      '<p class="sub">' + esc(s.kabupaten) + ' · ' + esc(s.provinsi) + '</p><dl>' +
      '<dt>Sekolah</dt><dd>' + esc(s.sekolah.join('; ')) + '</dd>' +
      '<dt>Tanggal</dt><dd>' + s.tanggal.map(function (t) { return fmtTgl(t); }).join('; ') + '</dd>' +
      '<dt>Dugaan</dt><dd>' + esc(s.penyebab || 'Tidak dirinci') + '</dd>' +
      '</dl>' + links(s.link) + '</div>';
  }
  var POP = { className: 'mbg-popup', maxWidth: 320, maxHeight: window.innerWidth <= 900 ? Math.min(Math.round(window.innerHeight * 0.58), 460) : 420, autoPanPadding: [24, 24] };

  /* ---------- lapisan wilayah ---------- */
  var wilByName = {}, provBounds = {};
  var wilLayer = L.geoJSON(D.wilayah, {
    style: function () { return { weight: 0.8, color: '#5B6B7C', fillColor: WARNA[0], fillOpacity: 0.85 }; },
    onEachFeature: function (f, layer) {
      wilByName[f.properties.nama] = layer;
      layer.bindTooltip(function () {
        var a = agg[f.properties.nama];
        return '<strong>' + esc(f.properties.nama) + '</strong><br>' + esc(f.properties.provinsi) + '<br>' +
          (a ? fmtN(a.korban) + ' korban · ' + a.n + ' kejadian' : 'Tidak ada kasus');
      }, { sticky: true, className: 'wil-tip' });
      var pv = f.properties.provinsi;
      provBounds[pv] = provBounds[pv] ? provBounds[pv].extend(layer.getBounds()) : L.latLngBounds(layer.getBounds().getSouthWest(), layer.getBounds().getNorthEast());
    }
  }).addTo(map);
  var semuaBounds = wilLayer.getBounds();

  /* ---------- lapisan titik sekolah ---------- */
  var sekLayer = L.layerGroup().addTo(map);
  var sekItems = D.sekolah.features.map(function (f) {
    var p = f.properties, c = f.geometry.coordinates;
    var m = L.circleMarker([c[1], c[0]], { pane: 'pts', radius: 6.5, color: '#fff', weight: 2, fillColor: '#64748B', fillOpacity: 1 })
      .bindPopup(popSek(p), POP);
    m.on('mouseover', function () { m.setStyle({ radius: 8 }); }).on('mouseout', function () { m.setStyle({ radius: 6.5 }); });
    return { p: p, m: m };
  });

  /* ---------- lapisan titik SPPG (digabung per lokasi) ---------- */
  var sppgLayer = L.layerGroup().addTo(map);
  var sppgMap = {};
  D.sppg.features.forEach(function (f) {
    var p = f.properties, c = f.geometry.coordinates, key = c.join(',') + '|' + p.sppg;
    var s = sppgMap[key] || (sppgMap[key] = {
      nama: p.sppg || 'SPPG', kabupaten: p.kabupaten, provinsi: p.provinsi, ll: [c[1], c[0]],
      rows: [], sekolah: [], tanggal: [], link: [], penyebab: null
    });
    s.rows.push(p);
    if (p.sekolah && s.sekolah.indexOf(p.sekolah) < 0) s.sekolah.push(p.sekolah);
    if (p.tanggal && s.tanggal.indexOf(p.tanggal) < 0) s.tanggal.push(p.tanggal);
    (klLinks[p.klaster] || p.link || []).forEach(function (u) { if (s.link.indexOf(u) < 0) s.link.push(u); });
    if (!s.penyebab && p.penyebab) s.penyebab = p.penyebab;
  });
  var sppgItems = Object.keys(sppgMap).map(function (k) {
    var s = sppgMap[k];
    s.tanggal.sort();
    s.m = L.marker(s.ll, {
      icon: L.divIcon({ className: '', html: '<div class="sppg-pin"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }),
      title: s.nama, keyboard: true
    }).bindPopup(popSppg(s), POP);
    return s;
  });

  /* ---------- render ---------- */
  function render() {
    var rows = sekItems.filter(function (i) { return lolos(i.p); });
    var klaster = {}, sppgSet = {}, tMin = null, tMax = null;
    agg = {};
    rows.forEach(function (i, idx) {
      var p = i.p, k = p.klaster || ('x' + idx);
      if (!klaster[k]) {
        klaster[k] = p.korban_klaster;
        var a = agg[p.wilayah] || (agg[p.wilayah] = { korban: 0, n: 0 });
        a.korban += p.korban_klaster; a.n += 1;
      }
      if (p.sppg) sppgSet[p.sppg] = 1;
      if (p.tanggal) { if (!tMin || p.tanggal < tMin) tMin = p.tanggal; if (!tMax || p.tanggal > tMax) tMax = p.tanggal; }
    });
    var nK = Object.keys(klaster).length;
    var totalKorban = Object.keys(klaster).reduce(function (s, k) { return s + klaster[k]; }, 0);
    $('sKejadian').textContent = fmtN(nK);
    $('sKorban').textContent = fmtN(totalKorban);
    $('sSppg').textContent = fmtN(Object.keys(sppgSet).length);
    $('sPeriode').textContent = tMin ? 'Periode data: ' + fmtTgl(tMin, true) + ' – ' + fmtTgl(tMax, true) : '';
    $('sKosong').hidden = nK > 0;

    Object.keys(wilByName).forEach(function (nama) {
      var layer = wilByName[nama], pv = layer.feature.properties.provinsi;
      var a = agg[nama], aktif = !filter.prov || pv === filter.prov;
      layer.setStyle({
        fillColor: WARNA[kelas(a ? a.korban : 0)],
        fillOpacity: aktif ? 0.85 : 0.2,
        weight: aktif ? 0.9 : 0.5,
        color: aktif ? '#475569' : '#94A3B8'
      });
    });

    sekLayer.clearLayers();
    rows.forEach(function (i) { sekLayer.addLayer(i.m); });
    sppgLayer.clearLayers();
    sppgItems.forEach(function (s) { if (s.rows.some(lolos)) sppgLayer.addLayer(s.m); });
  }

  function fitFilter() {
    var b = filter.prov && provBounds[filter.prov] ? provBounds[filter.prov] : semuaBounds;
    map.flyToBounds(b, { padding: [30, 30], duration: 0.7 });
  }

  /* ---------- filter ---------- */
  $('btnApply').addEventListener('click', function () {
    var dari = $('fDari').value, sampai = $('fSampai').value;
    var err = dari && sampai && dari > sampai;
    $('fError').hidden = !err;
    if (err) return;
    filter = { prov: $('fProv').value, dari: dari, sampai: sampai };
    render(); fitFilter();
  });
  function resetFilter(fit) {
    $('fProv').value = ''; $('fDari').value = ''; $('fSampai').value = ''; $('fError').hidden = true;
    filter = { prov: '', dari: '', sampai: '' };
    render(); if (fit) fitFilter();
  }
  $('btnReset').addEventListener('click', function () { resetFilter(true); });

  /* ---------- lapisan on/off ---------- */
  function toggle(id, layer) {
    $(id).addEventListener('change', function (e) {
      if (e.target.checked) map.addLayer(layer); else map.removeLayer(layer);
    });
  }
  toggle('lBase', baseGroup); toggle('lWil', wilLayer); toggle('lSek', sekLayer); toggle('lSppg', sppgLayer);

  /* ---------- pencarian ---------- */
  var idx = [];
  sekItems.forEach(function (i) { idx.push({ t: 'sekolah', label: i.p.sekolah || '', sub: 'Sekolah · ' + i.p.kabupaten + ', ' + i.p.provinsi, item: i }); });
  sppgItems.forEach(function (s) { idx.push({ t: 'sppg', label: s.nama, sub: 'SPPG · ' + s.kabupaten + ', ' + s.provinsi, item: s }); });
  Object.keys(wilByName).forEach(function (n) {
    idx.push({ t: 'wil', label: n, sub: 'Kabupaten/kota · ' + wilByName[n].feature.properties.provinsi, item: wilByName[n] });
  });
  var hasilEl = $('hasil'), cariEl = $('cari'), aktif = -1, daftar = [];

  function tutup() { hasilEl.hidden = true; cariEl.setAttribute('aria-expanded', 'false'); aktif = -1; }
  function tampil(q) {
    q = q.trim().toLowerCase();
    if (q.length < 2) { tutup(); return; }
    daftar = idx.filter(function (x) { return x.label.toLowerCase().indexOf(q) >= 0; }).slice(0, 8);
    hasilEl.innerHTML = daftar.length ? daftar.map(function (x, i) {
      return '<li role="option" id="r' + i + '" data-i="' + i + '"><b>' + esc(x.label) + '</b><small>' + esc(x.sub) + '</small></li>';
    }).join('') : '<li class="none">Tidak ada hasil</li>';
    hasilEl.hidden = false; cariEl.setAttribute('aria-expanded', 'true'); aktif = -1;
  }
  function tandai(n) {
    var li = hasilEl.querySelectorAll('li[data-i]');
    if (!li.length) return;
    aktif = (n + li.length) % li.length;
    li.forEach(function (e, i) { e.setAttribute('aria-selected', i === aktif ? 'true' : 'false'); });
    li[aktif].scrollIntoView({ block: 'nearest' });
  }
  function pilih(x) {
    tutup(); cariEl.value = x.label;
    if (x.t === 'wil') {
      if (!map.hasLayer(wilLayer)) { $('lWil').checked = true; map.addLayer(wilLayer); }
      map.flyToBounds(x.item.getBounds(), { padding: [40, 40], duration: 0.8 });
      map.once('moveend', function () { x.item.openTooltip(x.item.getBounds().getCenter()); });
      return;
    }
    var grup = x.t === 'sekolah' ? sekLayer : sppgLayer, cb = x.t === 'sekolah' ? 'lSek' : 'lSppg';
    var m = x.item.m;
    if (!grup.hasLayer(m)) { resetFilter(false); }
    if (!map.hasLayer(grup)) { $(cb).checked = true; map.addLayer(grup); }
    map.flyTo(m.getLatLng(), 12, { duration: 0.8 });
    map.once('moveend', function () { m.openPopup(); });
  }
  cariEl.addEventListener('input', function () { tampil(cariEl.value); });
  cariEl.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); tandai(aktif + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); tandai(aktif - 1); }
    else if (e.key === 'Enter' && aktif >= 0) { e.preventDefault(); pilih(daftar[aktif]); }
    else if (e.key === 'Escape') { tutup(); }
  });
  hasilEl.addEventListener('click', function (e) {
    var li = e.target.closest('li[data-i]'); if (li) pilih(daftar[+li.dataset.i]);
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.sec-search')) tutup(); });

  /* ---------- menu & dialog ---------- */
  $('menuBtn').addEventListener('click', function () {
    var open = $('nav').classList.toggle('open');
    this.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('[data-dialog]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false');
      $(a.dataset.dialog).showModal();
    });
  });
  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  });

  /* ---------- mulai ---------- */
  render();
  map.fitBounds(semuaBounds, { padding: [20, 20] });
  batasZoom();
  window.addEventListener('resize', function () { map.invalidateSize(); batasZoom(); });
  setTimeout(function () { map.invalidateSize(); batasZoom(); }, 200);
})();
