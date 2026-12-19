// ==================== HELPERS ====================
const $ = (id) => document.getElementById(id);
const fmtPrice = (n) => '฿' + Number(n).toLocaleString('th-TH');

function showToast(msg) {
  $('toast-msg').textContent = msg;
  $('toast-box').classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => $('toast-box').classList.add('hidden'), 3200);
}

function addLog(action) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.';
  state.activityLogs.unshift({ time: timeStr, actor: 'Admin', action });
  saveState(state);
  renderSecurityTab();
}

// ==================== ADMIN RENDERING ====================
function renderAdminNavDragList() {
  const list = $('admin-nav-list');
  list.innerHTML = '';
  state.navItems.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'drag-item flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-move';
    row.draggable = true;
    row.dataset.index = idx;
    row.innerHTML = `
      <div class="flex items-center gap-2.5">
        <i data-lucide="grip-vertical" class="w-4 h-4 text-slate-400"></i>
        <span class="font-medium text-sm text-slate-800">${item.label}</span>
        <span class="text-xs text-slate-400 font-mono">#${item.target}</span>
      </div>
      <div class="flex items-center gap-1">
        <button type="button" data-nav-up="${idx}" class="px-2 py-1 rounded bg-white border border-slate-200 text-xs hover:bg-slate-100">ขึ้น</button>
        <button type="button" data-nav-down="${idx}" class="px-2 py-1 rounded bg-white border border-slate-200 text-xs hover:bg-slate-100">ลง</button>
        <button type="button" data-nav-del="${idx}" class="px-2 py-1 rounded bg-rose-50 text-rose-600 text-xs hover:bg-rose-100">ลบ</button>
      </div>
    `;

    row.addEventListener('dragstart', (e) => {
      row.classList.add('dragging');
      e.dataTransfer.setData('text/plain', idx);
    });
    row.addEventListener('dragend', () => row.classList.remove('dragging'));
    row.addEventListener('dragover', (e) => e.preventDefault());
    row.addEventListener('drop', (e) => {
      e.preventDefault();
      const fromIdx = Number(e.dataTransfer.getData('text/plain'));
      const toIdx = idx;
      if (fromIdx !== toIdx) {
        const [moved] = state.navItems.splice(fromIdx, 1);
        state.navItems.splice(toIdx, 0, moved);
        saveState(state);
        renderAdminNavDragList();
        addLog(`จัดเรียงเมนู "${moved.label}" แบบ Drag & Drop`);
        showToast('อัปเดตลำดับเมนูหน้าเว็บแล้ว');
      }
    });

    list.appendChild(row);
  });
  lucide.createIcons();
}

function renderAdminHeroInputs() {
  $('hero-active-toggle').checked = state.hero.enabled;
  $('admin-hero-title').value = state.hero.title;
  $('admin-hero-subtitle').value = state.hero.subtitle;
  $('admin-hero-cta').value = state.hero.ctaText;
  $('admin-hero-target').value = state.hero.ctaTarget;
  $('admin-hero-start').value = state.hero.startDate;
  $('admin-hero-end').value = state.hero.endDate;
  $('preview-hero-title').textContent = state.hero.title;
  $('preview-hero-cta').textContent = state.hero.ctaText;
}

function renderAdminBlogs() {
  const list = $('admin-blog-list');
  list.innerHTML = '';
  state.articles.forEach((a, idx) => {
    const row = document.createElement('div');
    row.className = 'p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-sm';
    row.innerHTML = `
      <div>
        <div class="font-semibold text-slate-900">${a.title}</div>
        <div class="text-xs text-slate-500">${a.category} • ${a.date} • <span class="text-emerald-600 font-medium">${a.status}</span></div>
      </div>
      <button type="button" data-del-art="${idx}" class="px-3 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-medium hover:bg-rose-100">ลบ</button>
    `;
    list.appendChild(row);
  });
}

function renderAdminServices() {
  const tbody = $('admin-services-tbody');
  tbody.innerHTML = '';
  state.services.forEach((s, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="p-3 font-medium text-slate-900">${s.name}</td>
      <td class="p-3"><span class="px-2 py-0.5 rounded-full bg-slate-100 text-xs">${s.category}</span></td>
      <td class="p-3 text-xs">${fmtPrice(s.price)} ${s.promoPrice ? `/ <strong class="text-amber-600">${fmtPrice(s.promoPrice)}</strong>` : ''}</td>
      <td class="p-3">${s.stock} ทีม</td>
      <td class="p-3">
        <button type="button" data-del-svc="${idx}" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs hover:bg-rose-100">ลบ</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderAdminOrders() {
  const tbody = $('admin-orders-tbody');
  tbody.innerHTML = '';
  let revenue = 0;
  let pendingCount = 0;

  state.orders.forEach((o, idx) => {
    revenue += o.total;
    if (o.status === 'รอตรวจสอบสลิป') pendingCount++;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="p-3 font-bold text-blue-600">${o.id}<div class="text-[11px] font-normal text-slate-400">${o.slipRef}</div></td>
      <td class="p-3 text-xs"><strong>${o.customer}</strong><div class="text-slate-500">${o.address}</div></td>
      <td class="p-3 text-xs">${o.items}</td>
      <td class="p-3 font-semibold">${fmtPrice(o.total)}<div class="text-[11px] font-normal text-slate-500">${o.paymentMethod}</div></td>
      <td class="p-3">
        <select data-order-status="${idx}" class="px-2 py-1 rounded-lg border border-slate-200 text-xs bg-white">
          <option ${o.status === 'รอตรวจสอบสลิป' ? 'selected' : ''}>รอตรวจสอบสลิป</option>
          <option ${o.status === 'ยืนยันคิวช่างแล้ว' ? 'selected' : ''}>ยืนยันคิวช่างแล้ว</option>
          <option ${o.status === 'ช่างกำลังเดินทาง' ? 'selected' : ''}>ช่างกำลังเดินทาง</option>
          <option ${o.status === 'เสร็จสิ้น' ? 'selected' : ''}>เสร็จสิ้น</option>
        </select>
      </td>
      <td class="p-3">
        <button type="button" data-print-order="${idx}" class="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs hover:bg-slate-800">พิมพ์ใบปะหน้า</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  $('kpi-total-revenue').textContent = fmtPrice(revenue);
  $('admin-order-badge').textContent = pendingCount;
}

function renderAdminInbox() {
  const list = $('admin-inbox-list');
  list.innerHTML = '';
  state.inquiries.forEach((inq, idx) => {
    const card = document.createElement('div');
    card.className = 'p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3';
    card.innerHTML = `
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <span class="font-bold text-sm text-slate-900">${inq.name}</span>
          <span class="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[11px] font-medium">${inq.trade}</span>
          <span class="text-xs text-slate-400">${inq.date}</span>
        </div>
        <div class="text-xs text-slate-700">${inq.message}</div>
        <div class="text-xs text-slate-500">ติดต่อ: ${inq.phone}</div>
      </div>
      <button type="button" data-reply-inq="${idx}" class="px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 ${inq.replied ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-600 text-white hover:bg-blue-700'}">
        ${inq.replied ? '✓ ตอบกลับแล้ว' : 'ทำเครื่องหมายว่าตอบแล้ว'}
      </button>
    `;
    list.appendChild(card);
  });
}

function renderAdminMembers() {
  const seg = $('admin-member-filter').value;
  const list = $('admin-members-list');
  list.innerHTML = '';
  state.members
    .filter((m) => seg === 'all' || m.segment === seg)
    .forEach((m) => {
      const row = document.createElement('div');
      row.className = 'py-3 flex items-center justify-between text-sm';
      row.innerHTML = `
        <div>
          <div class="font-semibold text-slate-900">${m.name}</div>
          <div class="text-xs text-slate-500">ช่องทาง: ${m.channel} • จองแล้ว ${m.ordersCount} ครั้ง</div>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">${m.segment}</span>
      `;
      list.appendChild(row);
    });
}

function renderSecurityTab() {
  const bList = $('backup-list');
  bList.innerHTML = '';
  state.backups.forEach((b) => {
    const div = document.createElement('div');
    div.className = 'p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between';
    div.innerHTML = `<span><strong>${b.id}</strong> • ${b.time} (${b.size})</span><span class="text-emerald-600 font-medium">${b.status}</span>`;
    bList.appendChild(div);
  });

  const logList = $('activity-log-list');
  logList.innerHTML = '';
  state.activityLogs.forEach((l) => {
    const div = document.createElement('div');
    div.className = 'p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2';
    div.innerHTML = `<span class="text-slate-400 font-mono shrink-0">${l.time}</span><span class="font-semibold text-blue-700">${l.actor}:</span><span class="text-slate-700">${l.action}</span>`;
    logList.appendChild(div);
  });
}

function renderSeoFields() {
  const key = $('seo-page-select').value;
  const data = state.seoPages[key];
  $('seo-title-input').value = data.title;
  $('seo-slug-input').value = data.slug;
  $('seo-desc-input').value = data.desc;
  $('seo-kw-input').value = data.kw;
  $('seo-preview-title').textContent = data.title;
  $('seo-preview-slug').textContent = data.slug;
  $('seo-preview-desc').textContent = data.desc;
}

let trafficChart, tradesChart;
function initCharts() {
  if (trafficChart) trafficChart.destroy();
  if (tradesChart) tradesChart.destroy();

  const ctx1 = $('chart-traffic').getContext('2d');
  trafficChart = new Chart(ctx1, {
    type: 'line',
    data: {
      labels: ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'],
      datasets: [{
        label: 'ผู้เข้าชม (คน)',
        data: [420, 510, 490, 620, 740, 910, 860],
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        fill: true,
        tension: 0.35
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });

  const ctx2 = $('chart-trades').getContext('2d');
  tradesChart = new Chart(ctx2, {
    type: 'doughnut',
    data: {
      labels: ['ช่างแอร์', 'ช่างไฟฟ้า', 'ช่างประปา', 'ช่างเชื่อม'],
      datasets: [{
        data: [42, 26, 20, 12],
        backgroundColor: ['#4f46e5', '#f59e0b', '#0ea5e9', '#e11d48']
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

function setupAdminEvents() {
  document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-admin-tab]').forEach((b) => {
        b.className = 'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-50 text-left';
      });
      btn.className = 'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-medium bg-blue-50 text-blue-700 text-left';
      document.querySelectorAll('.admin-panel').forEach((p) => p.classList.add('hidden'));
      $('admin-tab-' + btn.dataset.adminTab).classList.remove('hidden');
      if (btn.dataset.adminTab === 'dashboard') initCharts();
    });
  });

  $('btn-reset-demo-data').addEventListener('click', () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = cloneDefaultState();
    renderAllAdmin();
    showToast('รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้นแล้ว');
  });

  $('btn-add-nav').addEventListener('click', () => {
    const val = $('new-nav-label').value.trim();
    if (!val) return;
    state.navItems.push({ id: 'nav' + Date.now(), label: val, target: 'sec-catalog' });
    $('new-nav-label').value = '';
    saveState(state);
    renderAdminNavDragList();
    addLog(`เพิ่มเมนู "${val}"`);
  });

  $('admin-nav-list').addEventListener('click', (e) => {
    const up = e.target.closest('[data-nav-up]');
    const dn = e.target.closest('[data-nav-down]');
    const del = e.target.closest('[data-nav-del]');
    if (up) {
      const i = Number(up.dataset.navUp);
      if (i > 0) {
        [state.navItems[i - 1], state.navItems[i]] = [state.navItems[i], state.navItems[i - 1]];
        saveState(state);
        renderAdminNavDragList();
      }
    }
    if (dn) {
      const i = Number(dn.dataset.navDown);
      if (i < state.navItems.length - 1) {
        [state.navItems[i + 1], state.navItems[i]] = [state.navItems[i], state.navItems[i + 1]];
        saveState(state);
        renderAdminNavDragList();
      }
    }
    if (del) {
      const i = Number(del.dataset.navDel);
      const removed = state.navItems.splice(i, 1);
      saveState(state);
      renderAdminNavDragList();
      addLog(`ลบเมนู "${removed[0].label}"`);
    }
  });

  $('btn-save-hero').addEventListener('click', () => {
    state.hero.enabled = $('hero-active-toggle').checked;
    state.hero.title = $('admin-hero-title').value;
    state.hero.subtitle = $('admin-hero-subtitle').value;
    state.hero.ctaText = $('admin-hero-cta').value;
    state.hero.ctaTarget = $('admin-hero-target').value;
    state.hero.startDate = $('admin-hero-start').value;
    state.hero.endDate = $('admin-hero-end').value;
    saveState(state);
    renderAdminHeroInputs();
    addLog('อัปเดตแบนเนอร์หลัก (Hero Section)');
    showToast('บันทึกแบนเนอร์และซิงค์หน้าเว็บลูกค้าแล้ว');
  });

  document.querySelectorAll('.preview-size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preview-size-btn').forEach((b) => {
        b.className = 'preview-size-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600';
      });
      btn.className = 'preview-size-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white shadow text-blue-600';
      $('preview-viewport-frame').style.width = btn.dataset.previewSize;
      $('preview-width-label').textContent = btn.textContent;
    });
  });

  document.querySelectorAll('[data-fmt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const area = $('cms-content');
      const map = { bold: '**ข้อความตัวหนา** ', italic: '_ข้อความตัวเอียง_ ', h3: '\n### หัวข้อย่อย\n', ul: '\n• รายการย่อย\n', video: '\n[วิดีโอสาธิตการทำงานช่าง]\n' };
      area.value += map[btn.dataset.fmt] || '';
      area.focus();
    });
  });

  $('btn-publish-article').addEventListener('click', () => {
    const title = $('cms-title').value.trim();
    const content = $('cms-content').value.trim();
    if (!title || !content) return showToast('กรุณากรอกหัวข้อและเนื้อหาบทความ');
    const cat = $('cms-cat').value;
    const imgMap = {
      'ช่างไฟฟ้า': IMAGES.elec, 'ช่างประปา': IMAGES.plumb, 'ช่างแอร์': IMAGES.ac, 'ช่างเชื่อม': IMAGES.weld,
      'ช่างปูน': IMAGES.mason, 'ช่างไม้': IMAGES.carpenter, 'ช่างโครงหลังคา': IMAGES.roof,
      'พ่นปลวกกำจัดแมลง': IMAGES.pest, 'งานตัดต้นไม้': IMAGES.tree, 'ช่างทาสี': IMAGES.paint,
      'ช่างปูกระเบื้อง': IMAGES.tile, 'ล้างเครื่องซักผ้า': IMAGES.washer, 'ล้างถังเก็บน้ำ': IMAGES.tank
    };
    state.articles.unshift({
      id: 'art' + Date.now(),
      title,
      category: cat,
      date: $('cms-date').value,
      status: 'เผยแพร่แล้ว',
      image: imgMap[cat] || IMAGES.elec,
      content
    });
    $('cms-title').value = '';
    $('cms-content').value = '';
    saveState(state);
    renderAdminBlogs();
    addLog(`เผยแพร่บทความใหม่ "${title}"`);
    showToast('เผยแพร่บทความขึ้นหน้าเว็บลูกค้าแล้ว');
  });

  $('admin-blog-list').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-art]');
    if (del) {
      state.articles.splice(Number(del.dataset.delArt), 1);
      saveState(state);
      renderAdminBlogs();
      addLog('ลบบทความจากระบบ CMS');
    }
  });

  $('btn-add-service').addEventListener('click', () => {
    const name = $('svc-name').value.trim();
    const price = Number($('svc-price').value);
    if (!name || !price) return showToast('กรุณากรอกชื่อบริการและราคาปกติ');
    const cat = $('svc-cat').value;
    const imgMap = {
      'ช่างไฟฟ้า': IMAGES.elec, 'ช่างประปา': IMAGES.plumb, 'ช่างแอร์': IMAGES.ac, 'ช่างเชื่อม': IMAGES.weld,
      'ช่างปูน': IMAGES.mason, 'ช่างไม้': IMAGES.carpenter, 'ช่างโครงหลังคา': IMAGES.roof,
      'พ่นปลวกกำจัดแมลง': IMAGES.pest, 'งานตัดต้นไม้': IMAGES.tree, 'ช่างทาสี': IMAGES.paint,
      'ช่างปูกระเบื้อง': IMAGES.tile, 'ล้างเครื่องซักผ้า': IMAGES.washer, 'ล้างถังเก็บน้ำ': IMAGES.tank
    };
    const variantsRaw = $('svc-variants').value.trim();
    state.services.unshift({
      id: 'svc' + Date.now(),
      name,
      category: cat,
      price,
      promoPrice: $('svc-promo').value ? Number($('svc-promo').value) : null,
      stock: Number($('svc-stock').value) || 5,
      variants: variantsRaw ? variantsRaw.split(',').map((v) => v.trim()) : ['มาตรฐาน'],
      image: imgMap[cat] || IMAGES.elec,
      desc: 'บริการมาตรฐานจากทีมงานรวมช่างนครพนม รับประกันผลงาน 90 วัน'
    });
    $('svc-name').value = '';
    $('svc-price').value = '';
    $('svc-promo').value = '';
    saveState(state);
    renderAdminServices();
    addLog(`เพิ่มบริการใหม่ "${name}"`);
    showToast('เพิ่มบริการใหม่ลงหน้าเว็บลูกค้าเรียบร้อย');
  });

  $('admin-services-tbody').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-svc]');
    if (del) {
      state.services.splice(Number(del.dataset.delSvc), 1);
      saveState(state);
      renderAdminServices();
      addLog('ลบบริการออกจากแคตตาล็อก');
    }
  });

  $('admin-orders-tbody').addEventListener('change', (e) => {
    const sel = e.target.closest('[data-order-status]');
    if (sel) {
      const o = state.orders[Number(sel.dataset.orderStatus)];
      o.status = sel.value;
      saveState(state);
      renderAdminOrders();
      addLog(`อัปเดตสถานะออเดอร์ ${o.id} เป็น "${o.status}"`);
      showToast(`อัปเดตสถานะ ${o.id} เป็น "${o.status}" แล้ว`);
    }
  });

  $('admin-orders-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-print-order]');
    if (!btn) return;
    const o = state.orders[Number(btn.dataset.printOrder)];
    $('lbl-order-id').textContent = o.id;
    $('lbl-customer').textContent = o.customer;
    $('lbl-address').textContent = o.address;
    $('lbl-items').textContent = o.items;
    $('lbl-payment').textContent = `${fmtPrice(o.total)} (${o.paymentMethod})`;
    $('label-modal').classList.remove('hidden');
  });
  $('btn-close-label').addEventListener('click', () => $('label-modal').classList.add('hidden'));
  $('btn-print-label').addEventListener('click', () => {
    window.print();
    addLog(`พิมพ์ใบปะหน้าออเดอร์ ${$('lbl-order-id').textContent}`);
  });

  $('admin-inbox-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-reply-inq]');
    if (btn) {
      const inq = state.inquiries[Number(btn.dataset.replyInq)];
      inq.replied = true;
      saveState(state);
      renderAdminInbox();
      addLog(`ตอบกลับข้อความลูกค้า ${inq.name}`);
    }
  });

  $('admin-member-filter').addEventListener('change', renderAdminMembers);
  $('btn-send-segment-promo').addEventListener('click', () => {
    const seg = $('admin-member-filter').value;
    addLog(`ส่งคูปองส่วนลดไปยังกลุ่ม "${seg}"`);
    showToast(`ส่งโปรโมชันไปยังกลุ่ม ${seg} เรียบร้อยแล้ว`);
  });

  $('btn-run-backup').addEventListener('click', () => {
    const id = 'BKP-0' + (state.backups.length + 1);
    state.backups.unshift({ id, time: 'เมื่อสักครู่', size: '14.5 MB', status: 'สำรองข้อมูลสำเร็จ' });
    saveState(state);
    renderSecurityTab();
    addLog(`สำรองข้อมูลระบบ (${id})`);
    showToast('สำรองข้อมูลฐานระบบสำเร็จ');
  });

  $('seo-page-select').addEventListener('change', renderSeoFields);
  $('btn-save-seo').addEventListener('click', () => {
    const key = $('seo-page-select').value;
    state.seoPages[key] = {
      title: $('seo-title-input').value,
      slug: $('seo-slug-input').value,
      desc: $('seo-desc-input').value,
      kw: $('seo-kw-input').value
    };
    saveState(state);
    renderSeoFields();
    addLog(`อัปเดต SEO หน้า ${key}`);
    showToast('บันทึกข้อมูล SEO และซิงค์หน้าเว็บลูกค้าแล้ว');
  });

  // Live sync when customer submits order/contact in another tab
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state = loadState();
      renderAllAdmin();
    }
  });
}

function renderAllAdmin() {
  renderAdminNavDragList();
  renderAdminHeroInputs();
  renderAdminBlogs();
  renderAdminServices();
  renderAdminOrders();
  renderAdminInbox();
  renderAdminMembers();
  renderSecurityTab();
  renderSeoFields();
  initCharts();
  lucide.createIcons();
}

document.addEventListener('DOMContentLoaded', () => {
  setupAdminEvents();
  renderAllAdmin();
});
