import { useRef, useState } from 'react'

/* ------------------------------------------------------------------ */
/*  Utilities                                                          */
/* ------------------------------------------------------------------ */

const STORAGE = 'fashion-store-v2'
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

const NOW = new Date()
const TODAY_LABEL = NOW.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const NOW_MONTH_INDEX = NOW.getFullYear() * 12 + NOW.getMonth()
const monthIndexOf = (idx) => `${Math.floor(idx / 12)}-${String((idx % 12) + 1).padStart(2, '0')}`
const monthLabelOf = (idx) => MONTHS[((idx % 12) + 12) % 12]
const PREV_MONTH_KEY = monthIndexOf(NOW_MONTH_INDEX - 1)

const money = (n) => `${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })} ج.م`
const parseSizes = (text) => String(text || '').split(/[,،]/).map((s) => s.trim()).filter(Boolean)
const sizesLabel = (sizes) => (sizes?.length ? sizes.join(' · ') : 'مقاس واحد')
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const todayKey = () => iso(new Date())
const monthKey = (date) => (date || '').slice(0, 7)
const uid = () => Math.random().toString(36).slice(2, 9)

const ICONS = {
  home: ['M3 11 12 3l9 8v10h-6v-6H9v6H3z'],
  products: ['M12 2 22 12 12 22 2 12Z'],
  sales: ['M6 2h12v20l-3-2-3 2-3-2-3 2z', 'M9 8h6', 'M9 12h6'],
  purchases: ['M12 3v10', 'm8 9 4 4 4-4', 'M5 16v5h14v-5'],
  returns: ['M9 14 4 9l5-5', 'M4 9h10a6 6 0 0 1 0 12h-3'],
  customers: ['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M4 21a8 8 0 0 1 16 0'],
  debt: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M12 7v5l3 2'],
  agents: ['M12 2l3 6.4 7 1-5 4.8 1.2 6.8L12 17.7 5.8 21 7 14.2l-5-4.8 7-1z'],
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M1 21a8 8 0 0 1 16 0', 'M17 3.5a4 4 0 0 1 0 7.5', 'M22 21a8 8 0 0 0-5-7.4'],
  reports: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M2 20h20'],
  plus: ['M12 5v14', 'M5 12h14'],
  bell: ['M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9', 'M13.7 21a2 2 0 0 1-3.4 0'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3'],
  whatsapp: ['M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Z', 'M8.5 7.5c.5-.5 1 0 1.3.6l.5 1c.2.4-.3 1-.6 1.3-.2.3-.3.5-.1.9.5.9 1.7 2 2.6 2.4.4.2.6.1.9-.1.3-.3.9-.8 1.3-.6l1 .5c.6.3 1.1.8.6 1.3-.6.6-1.6 1.2-2.6 1-1.4-.3-3.3-1.4-4.6-2.7-1.3-1.3-2.4-3.2-2.7-4.6-.2-1 .4-2 1-2.6Z'],
  print: ['M6 9V3h12v6', 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2', 'M6 14h12v7H6z'],
}

function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {(ICONS[name] || ICONS.home).map((d, i) => <path key={i} d={d} />)}
    </svg>
  )
}

const NAV = [
  ['home', 'الرئيسية', 'home'],
  ['products', 'المنتجات', 'products'],
  ['sales', 'المبيعات', 'sales'],
  ['purchases', 'المشتريات', 'purchases'],
  ['returns', 'المرتجعات', 'returns'],
  ['customers', 'العميلات', 'customers'],
  ['debt', 'الديون والسداد', 'debt'],
  ['agents', 'المسوقات', 'agents'],
  ['users', 'الحسابات', 'users'],
]

const PAGE_TITLES = Object.fromEntries(NAV.map(([key, label]) => [key, label]))

const LEVELS = [
  { name: 'ذهبي', min: 30000, bonus: 5 },
  { name: 'فضي', min: 15000, bonus: 2 },
  { name: 'برونزي', min: 0, bonus: 0 },
]
const levelOf = (agent) => LEVELS.find((l) => agent.salesTotal >= l.min)

/* ------------------------------------------------------------------ */
/*  Seed data                                                          */
/* ------------------------------------------------------------------ */

function seedData() {
  const now = new Date()
  const back = (m, day) => iso(new Date(now.getFullYear(), now.getMonth() - m, day))

  const products = [
    { id: 'p1', name: 'عباية مخملية ذهبية', sizes: ['S', 'M', 'L', 'XL'], color: 'أسود', stock: 4, buy: 320, sell: 580, commission: 45, image: '' },
    { id: 'p2', name: 'فستان سهرة ساتان', sizes: ['S', 'M', 'L'], color: 'كريمي', stock: 2, buy: 410, sell: 790, commission: 65, image: '' },
    { id: 'p3', name: 'طقم قطعتين كلاسيكي', sizes: ['M', 'L', 'XL'], color: 'بيج', stock: 8, buy: 260, sell: 520, commission: 40, image: '' },
    { id: 'p4', name: 'شال حريري مطبوع', sizes: ['فري سايز'], color: 'ذهبي', stock: 12, buy: 90, sell: 210, commission: 18, image: '' },
    { id: 'p5', name: 'حقيبة جلد صغيرة', sizes: ['فري سايز'], color: 'بني', stock: 3, buy: 180, sell: 390, commission: 30, image: '' },
    { id: 'p6', name: 'قفطان مطرز', sizes: ['M', 'L'], color: 'أخضر زيتي', stock: 5, buy: 350, sell: 640, commission: 50, image: '' },
  ]

  const agents = [
    { id: 'a1', name: 'نور سالم', phone: '010 4455 2211', salesTotal: 34400, commissionDue: 750, paid: 2300 },
    { id: 'a2', name: 'سارة عادل', phone: '011 7720 1944', salesTotal: 18200, commissionDue: 520, paid: 1100 },
    { id: 'a3', name: 'هاجر محمد', phone: '012 8833 0109', salesTotal: 8600, commissionDue: 230, paid: 400 },
  ]

  const customers = [
    { id: 'c1', name: 'ليلى محمد', phone: '010 2458 6391', purchases: 12480, balance: 0 },
    { id: 'c2', name: 'داليا حسن', phone: '011 7720 1944', purchases: 5320, balance: 790 },
    { id: 'c3', name: 'ريم خالد', phone: '010 3912 5508', purchases: 8760, balance: 0 },
    { id: 'c4', name: 'مريم علي', phone: '012 5001 8812', purchases: 4200, balance: 1460 },
  ]

  const mk = (m, day, extra) => ({
    id: uid(), invoice: '', date: back(m, day), qty: 1, paid: 0, status: 'مدفوعة', returnedQty: 0,
    customerName: '', agentName: '', productName: '', ...extra,
  })

  const sales = [
    mk(5, 12, { invoice: 'INV-1040', customerId: 'c1', customerName: 'ليلى محمد', agentId: 'a1', agentName: 'نور سالم', productId: 'p1', productName: 'عباية مخملية ذهبية', total: 5800, profit: 1900, commission: 380 }),
    mk(4, 8, { invoice: 'INV-1041', customerId: 'c3', customerName: 'ريم خالد', agentId: 'a1', agentName: 'نور سالم', productId: 'p2', productName: 'فستان سهرة ساتان', total: 6200, profit: 2100, commission: 400 }),
    mk(3, 21, { invoice: 'INV-1042', customerId: 'c2', customerName: 'داليا حسن', agentId: 'a2', agentName: 'سارة عادل', productId: 'p3', productName: 'طقم قطعتين كلاسيكي', total: 5400, profit: 1700, commission: 360 }),
    mk(2, 4, { invoice: 'INV-1043', customerId: 'c1', customerName: 'ليلى محمد', agentId: 'a1', agentName: 'نور سالم', productId: 'p2', productName: 'فستان سهرة ساتان', total: 7100, profit: 2400, commission: 480 }),
    mk(1, 17, { invoice: 'INV-1044', customerId: 'c4', customerName: 'مريم علي', agentId: 'a2', agentName: 'سارة عادل', productId: 'p1', productName: 'عباية مخملية ذهبية', total: 6800, profit: 2200, commission: 450 }),
    mk(0, 2, { invoice: 'INV-1045', customerId: 'c3', customerName: 'ريم خالد', agentId: 'a3', agentName: 'هاجر محمد', productId: 'p6', productName: 'قفطان مطرز', total: 2450, profit: 800, commission: 160 }),
    mk(0, 9, { invoice: 'INV-1046', customerId: 'c2', customerName: 'داليا حسن', agentId: 'a1', agentName: 'نور سالم', productId: 'p2', productName: 'فستان سهرة ساتان', total: 790, profit: 250, commission: 65, paid: 0, status: 'آجل' }),
    mk(0, 9, { invoice: 'INV-1047', customerId: 'c1', customerName: 'ليلى محمد', agentId: 'a1', agentName: 'نور سالم', productId: 'p1', productName: 'عباية مخملية ذهبية', total: 580, profit: 260, commission: 45, paid: 580 }),
    mk(0, 9, { invoice: 'INV-1048', customerId: 'c3', customerName: 'ريم خالد', agentId: 'a2', agentName: 'سارة عادل', productId: 'p3', productName: 'طقم قطعتين كلاسيكي', total: 1040, profit: 520, commission: 80, qty: 2, paid: 1040 }),
  ]

  const purchases = [
    { id: uid(), supplier: 'مورد الأناقة', productName: 'طقم قطعتين كلاسيكي', qty: 5, cost: 260, date: back(1, 10) },
    { id: uid(), supplier: 'بيت الحرير', productName: 'شال حريري مطبوع', qty: 10, cost: 90, date: back(0, 5) },
  ]

  const returns = [
    { id: uid(), invoice: 'INV-1040', customerName: 'ريم خالد', productName: 'شال حريري مطبوع', qty: 1, amount: 210, reason: 'مقاس غير مناسب', date: back(1, 22) },
  ]

  return {
    products, agents, customers, sales, purchases, returns,
    payments: [], payouts: [],
    supplierDebt: 12500,
    counter: 1049,
  }
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE)
    if (!raw) return seedData()
    const data = JSON.parse(raw)
    if (!data || !data.products || !data.sales) throw new Error('invalid data')
    data.products = data.products.map((p) => {
      if (Array.isArray(p.sizes)) return p
      const { size, ...rest } = p
      return { ...rest, sizes: size ? [size] : [] }
    })
    return data
  } catch {
    localStorage.removeItem(STORAGE)
    return seedData()
  }
}

/* ------------------------------------------------------------------ */
/*  Export helpers                                                     */
/* ------------------------------------------------------------------ */

function printDocument(title, html) {
  const w = window.open('', '_blank')
  if (!w) return
  w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${title}</title>
    <style>
      body{font-family:'Segoe UI',Tahoma,sans-serif;padding:36px;color:#16150F;max-width:760px;margin:auto}
      h1{font-size:22px;margin:0}
      table{width:100%;border-collapse:collapse;margin-top:20px}
      th,td{border-bottom:1px solid #E3DDCF;padding:10px 8px;text-align:right;font-size:12px}
      th{background:#F5F1E8;font-weight:600;color:#6b685c}
      .gold{color:#B08D4F}
      footer{margin-top:28px;text-align:center;font-size:10px;color:#8B887B}
    </style></head><body>${html}</body></html>`)
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 300)
}

function downloadCSV(filename, rows) {
  const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

function invoiceText(sale, customer) {
  return [
    `فاتورة ${sale.invoice} — طِراز`,
    `العميلة: ${customer?.name || sale.customerName || 'عميلة نقدية'}`,
    `القطعة: ${sale.productName}${sale.size ? ` (${sale.size})` : ''} × ${sale.qty}`,
    `الإجمالي: ${money(sale.total)}`,
    `المدفوع: ${money(sale.paid)}`,
    `المتبقي: ${money(sale.total - sale.paid)}`,
    'شكراً لتعاملكم معنا 🌙',
  ].join('\n')
}

function sendWhatsApp(sale, customer) {
  const phone = (customer?.phone || '').replace(/\D/g, '')
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(invoiceText(sale, customer))}`, '_blank', 'noopener')
}

function printSale(sale, db) {
  const customer = db.customers.find((c) => c.id === sale.customerId)
  const html = `
    <header style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #B08D4F;padding-bottom:16px">
      <div><h1>طِراز <span class="gold">للأزياء</span></h1><p class="gold" style="margin:4px 0 0;font-size:11px">إدارة متجر الأزياء</p></div>
      <div style="text-align:left"><strong>${sale.invoice}</strong><p style="margin:4px 0 0;font-size:11px;color:#8B887B">${sale.date}</p></div>
    </header>
    <table>
      <tr><th>العميلة</th><td>${customer?.name || sale.customerName || 'عميلة نقدية'}</td></tr>
      <tr><th>المسوقة</th><td>${sale.agentName || 'بدون'}</td></tr>
      <tr><th>القطعة</th><td>${sale.productName}</td></tr>
      <tr><th>المقاس</th><td>${sale.size || '—'}</td></tr>
      <tr><th>الكمية</th><td>${sale.qty}</td></tr>
      <tr><th>الإجمالي</th><td>${money(sale.total)}</td></tr>
      <tr><th>المدفوع</th><td>${money(sale.paid)}</td></tr>
      <tr><th>المتبقي</th><td>${money(sale.total - sale.paid)}</td></tr>
    </table>
    <footer>شكراً لتعاملكم معنا</footer>`
  printDocument(`فاتورة ${sale.invoice}`, html)
}

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */

export default function App() {
  const [db, setDb] = useState(loadData)
  const [page, setPage] = useState('home')
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')
  const toastTimer = useRef(0)

  const notify = (text) => {
    setToast(text)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 3200)
  }

  const mutate = (fn) =>
    setDb((prev) => {
      const draft = JSON.parse(JSON.stringify(prev))
      const result = fn(draft)
      const next = result === undefined ? draft : result
      localStorage.setItem(STORAGE, JSON.stringify(next))
      return next
    })

  const addProduct = (p) => {
    mutate((d) => { d.products.unshift({ ...p, id: uid() }) })
    notify('تمت إضافة القطعة إلى المخزون')
  }

  const addCustomer = (c) => {
    mutate((d) => { d.customers.unshift({ ...c, id: uid(), purchases: 0 }) })
    notify('تمت إضافة العميلة')
  }

  const addSale = (s) => {
    mutate((d) => {
      let product
      if (s.newProduct) {
        product = { ...s.newProduct, id: uid() }
        d.products.unshift(product)
      } else {
        product = d.products.find((p) => p.id === s.productId)
      }
      const agent = d.agents.find((a) => a.id === s.agentId)
      const customer = d.customers.find((c) => c.id === s.customerId)
      if (product) product.stock = Math.max(0, product.stock - s.qty)
      if (agent) { agent.salesTotal += s.total; agent.commissionDue += s.commission }
      if (customer) { customer.purchases += s.total; customer.balance += s.remaining }
      const record = { ...s }
      delete record.newProduct
      d.sales.unshift({
        ...record, id: uid(), invoice: `INV-${d.counter}`, date: todayKey(), returnedQty: 0,
        productId: product?.id, productName: product?.name || record.productName,
        agentName: agent?.name || 'بدون', customerName: customer?.name || 'عميلة نقدية',
      })
      d.counter += 1
    })
    notify('تم تسجيل البيع: خُصم المخزون وحُسبت العمولة')
  }

  const addPurchase = (p) => {
    mutate((d) => {
      let product
      if (p.newProduct) {
        product = { ...p.newProduct, id: uid(), stock: 0 }
        d.products.unshift(product)
      } else {
        product = d.products.find((item) => item.id === p.productId)
      }
      if (product) product.stock += p.qty
      d.supplierDebt += p.qty * p.cost
      d.purchases.unshift({ id: uid(), supplier: p.supplier, productName: product?.name, qty: p.qty, cost: p.cost, date: todayKey() })
    })
    notify('تم تسجيل فاتورة الشراء وزاد المخزون')
  }

  const addReturn = (r) => {
    mutate((d) => {
      const sale = d.sales.find((s) => s.id === r.saleId)
      if (!sale) return
      const ratio = r.qty / sale.qty
      const amount = Math.round(sale.total * ratio)
      const commissionBack = Math.round(sale.commission * ratio)
      const product = d.products.find((p) => p.id === sale.productId)
      if (product) product.stock += r.qty
      const agent = d.agents.find((a) => a.id === sale.agentId)
      if (agent) {
        agent.commissionDue = Math.max(0, agent.commissionDue - commissionBack)
        agent.salesTotal = Math.max(0, agent.salesTotal - amount)
      }
      const customer = d.customers.find((c) => c.id === sale.customerId)
      if (customer) customer.balance = Math.max(0, customer.balance - amount)
      sale.returnedQty = (sale.returnedQty || 0) + r.qty
      d.returns.unshift({
        id: uid(), invoice: sale.invoice, customerName: sale.customerName,
        productName: sale.productName, qty: r.qty, amount, reason: r.reason, date: todayKey(),
      })
    })
    notify('تم تسجيل المرتجع وأُعيدت القطع للمخزون')
  }

  const addPayment = (p) => {
    mutate((d) => {
      if (p.kind === 'customer') {
        const c = d.customers.find((x) => x.id === p.targetId)
        if (!c) return
        const amount = Math.min(p.amount, c.balance)
        c.balance -= amount
        d.payments.unshift({ id: uid(), kind: 'customer', name: c.name, amount, date: todayKey() })
      } else {
        const amount = Math.min(p.amount, d.supplierDebt)
        d.supplierDebt -= amount
        d.payments.unshift({ id: uid(), kind: 'supplier', name: 'الموردون', amount, date: todayKey() })
      }
    })
    notify('تم تسجيل السداد')
  }

  const payoutAgent = (p) => {
    mutate((d) => {
      const a = d.agents.find((x) => x.id === p.agentId)
      if (!a) return
      const amount = Math.min(p.amount, a.commissionDue)
      a.commissionDue -= amount
      a.paid += amount
      d.payouts.unshift({ id: uid(), name: a.name, amount, date: todayKey() })
    })
    notify('تم صرف العمولة')
  }

  const resetData = () => {
    localStorage.removeItem(STORAGE)
    window.location.reload()
  }

  const primary = {
    products: ['إضافة قطعة', 'product'],
    sales: ['بيع جديد', 'sale'],
    purchases: ['شراء جديد', 'purchase'],
    returns: ['مرتجع جديد', 'return'],
    customers: ['إضافة عميلة', 'customer'],
    debt: ['تسجيل سداد', 'payment'],
  }[page]

  const modals = {
    product: { title: 'إضافة قطعة جديدة', body: <ProductForm onSave={addProduct} onClose={() => setModal(null)} /> },
    sale: { title: 'تسجيل عملية بيع', body: <SaleForm db={db} onSave={addSale} onClose={() => setModal(null)} /> },
    purchase: { title: 'فاتورة شراء من المورد', body: <PurchaseForm db={db} onSave={addPurchase} onClose={() => setModal(null)} /> },
    return: { title: 'تسجيل مرتجع', body: <ReturnForm db={db} onSave={addReturn} onClose={() => setModal(null)} /> },
    customer: { title: 'إضافة عميلة', body: <CustomerForm onSave={addCustomer} onClose={() => setModal(null)} /> },
    payment: { title: 'تسجيل سداد', body: <PaymentForm db={db} initial={modal?.payload} onSave={addPayment} onClose={() => setModal(null)} /> },
    payout: { title: 'صرف عمولة مسوقة', body: <PayoutForm db={db} initial={modal?.payload} onSave={payoutAgent} onClose={() => setModal(null)} /> },
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M16 3 29 16 16 29 3 16Z" />
              <path d="M16 9.5 22.5 16 16 22.5 9.5 16Z" />
              <circle cx="16" cy="16" r="2.2" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <div>
            <div className="brand-name">طِراز</div>
            <div className="brand-sub">إدارة متجر الأزياء</div>
          </div>
        </div>

        <nav className="nav" aria-label="التنقل الرئيسي">
          {NAV.map(([key, label, icon]) => (
            <button key={key} type="button" className={page === key ? 'active' : ''} onClick={() => setPage(key)} aria-current={page === key ? 'page' : undefined}>
              <Icon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="profile">
          <div className="avatar">م</div>
          <div>
            <div className="profile-name">منى أحمد</div>
            <div className="profile-role">مديرة المتجر</div>
          </div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <div className="date">{TODAY_LABEL}</div>
            <h1 className="page-title">{PAGE_TITLES[page]}</h1>
          </div>
          <div className="top-actions">
            <button type="button" className="btn btn-outline btn-icon-only" aria-label="التنبيهات">
              <Icon name="bell" />
              <span className="dot" />
            </button>
            {primary && (
              <button type="button" className="btn btn-primary" onClick={() => setModal({ type: primary[1] })}>
                <Icon name="plus" size={16} />
                <span>{primary[0]}</span>
              </button>
            )}
          </div>
        </header>

        {page === 'home' && <Home db={db} go={setPage} />}
        {page === 'products' && <Products db={db} onAdd={() => setModal({ type: 'product' })} />}
        {page === 'sales' && <Sales db={db} onNew={() => setModal({ type: 'sale' })} />}
        {page === 'purchases' && <Purchases db={db} onNew={() => setModal({ type: 'purchase' })} />}
        {page === 'returns' && <Returns db={db} onNew={() => setModal({ type: 'return' })} />}
        {page === 'customers' && <Customers db={db} onAdd={() => setModal({ type: 'customer' })} />}
        {page === 'debt' && <Debt db={db} onPay={(payload) => setModal({ type: 'payment', payload })} />}
        {page === 'agents' && <Agents db={db} onPayout={(payload) => setModal({ type: 'payout', payload })} />}
        {page === 'users' && <Users onReset={resetData} />}
      </main>

      {modal && (
        <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(null) }}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={modals[modal.type]?.title}>
            <div className="modal-head">
              <h2>{modals[modal.type]?.title}</h2>
              <button type="button" className="close" onClick={() => setModal(null)} aria-label="إغلاق">×</button>
            </div>
            {modals[modal.type]?.body}
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status">✓ {toast}</div>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Shared UI                                                          */
/* ------------------------------------------------------------------ */

function Metric({ label, value, delta, tone }) {
  const dir = delta == null ? null : delta >= 0 ? 'up' : 'down'
  return (
    <div className={`metric${tone ? ` tone-${tone}` : ''}`}>
      <div className="metric-label">{label}<span className="metric-dot" /></div>
      <div className="metric-value">{value}</div>
      {delta != null && (
        <div className={`metric-delta ${dir}`}>
          {dir === 'up' ? '↑' : '↓'} {Math.abs(delta)}% عن الشهر السابق
        </div>
      )}
    </div>
  )
}

function EmptyState({ title, text, onAdd, addLabel }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon name="products" size={26} /></div>
      <h3>{title}</h3>
      <p>{text}</p>
      {onAdd && <button type="button" className="btn btn-primary" onClick={onAdd}><Icon name="plus" size={16} />{addLabel}</button>}
    </div>
  )
}

function Chart({ sales }) {
  const groups = Array.from({ length: 6 }, (_, i) => {
    const idx = NOW_MONTH_INDEX - (5 - i)
    const list = sales.filter((s) => monthKey(s.date) === monthIndexOf(idx))
    return {
      label: monthLabelOf(idx),
      total: list.reduce((n, s) => n + s.total, 0),
      profit: list.reduce((n, s) => n + s.profit, 0),
    }
  })
  const max = Math.max(1, ...groups.map((g) => g.total))
  const tick = (v) => `${Math.round(v / 1000)}k`

  return (
    <div className="chart-wrap">
      <div className="chart">
        <div className="chart-y">
          <span>{tick(max)}</span>
          <span>{tick(max / 2)}</span>
          <span>0</span>
        </div>
        <div className="chart-plot">
          {groups.map((g) => (
            <div className="bar-group" key={g.label}>
              <div className="bar alt" style={{ height: `${(g.profit / max) * 100}%` }} title={`ربح: ${money(g.profit)}`} />
              <div className="bar" style={{ height: `${(g.total / max) * 100}%` }} title={`مبيعات: ${money(g.total)}`} />
              <span className="bar-label">{g.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="legend">
        <span><i className="swatch dark" />المبيعات</span>
        <span><i className="swatch gold" />الأرباح</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Home                                                               */
/* ------------------------------------------------------------------ */

function Home({ db, go }) {
  const tk = todayKey()
  const mk = monthKey(tk)
  const prev = PREV_MONTH_KEY

  const sum = (list, key) => list.reduce((n, s) => n + s[key], 0)
  const todaySales = sum(db.sales.filter((s) => s.date === tk), 'total')
  const monthSales = sum(db.sales.filter((s) => monthKey(s.date) === mk), 'total')
  const prevSales = sum(db.sales.filter((s) => monthKey(s.date) === prev), 'total')
  const delta = prevSales ? Math.round(((monthSales - prevSales) / prevSales) * 100) : null
  const profit = sum(db.sales, 'profit')
  const commissions = db.agents.reduce((n, a) => n + a.commissionDue, 0)
  const receivable = db.customers.reduce((n, c) => n + c.balance, 0)
  const low = db.products.filter((p) => p.stock <= 4)

  return (
    <>
      <section className="metrics">
        <Metric label="مبيعات اليوم" value={money(todaySales)} />
        <Metric label="مبيعات الشهر" value={money(monthSales)} delta={delta} />
        <Metric label="صافي الربح" value={money(profit)} />
        <Metric label="عمولات مستحقة" value={money(commissions)} tone="gold" />
      </section>

      <section className="grid-main">
        <div className="card">
          <div className="card-head">
            <div><div className="kicker">الأداء</div><h3 className="card-title">المبيعات والأرباح</h3></div>
            <span className="chip">آخر 6 أشهر</span>
          </div>
          <Chart sales={db.sales} />
        </div>

        <div className="card">
          <div className="card-head">
            <div><div className="kicker">نظرة مالية</div><h3 className="card-title">الديون المستحقة</h3></div>
            <button type="button" className="link" onClick={() => go('debt')}>عرض الكل</button>
          </div>
          <div className="debt-list">
            <div className="debt-row">
              <span className="debt-icon pay"><Icon name="purchases" size={16} /></span>
              <div><strong>ديون عليك للموردين</strong><small>مستحقة الدفع</small></div>
              <b>{money(db.supplierDebt)}</b>
            </div>
            <div className="debt-row">
              <span className="debt-icon receive"><Icon name="debt" size={16} /></span>
              <div><strong>ديون العملاء لك</strong><small>مستحقة التحصيل</small></div>
              <b>{money(receivable)}</b>
            </div>
          </div>
          <div className="debt-net">
            <span>صافي الموقف</span>
            <strong>{db.supplierDebt > receivable ? `${money(db.supplierDebt - receivable)} عليك` : `${money(receivable - db.supplierDebt)} لك`}</strong>
          </div>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <div className="card-head">
            <div><div className="kicker">المخزون</div><h3 className="card-title">قطع قاربت النفاد</h3></div>
            <button type="button" className="link" onClick={() => go('products')}>جميع القطع</button>
          </div>
          <div className="list">
            {low.length === 0 && <p className="muted pad">كل القطع بمخزون جيد.</p>}
            {low.slice(0, 4).map((p) => (
              <div className="list-row" key={p.id}>
                <ProductMedia product={p} small />
                <div className="list-main"><strong>{p.name}</strong><small>{sizesLabel(p.sizes)} · {p.color}</small></div>
                <span className={`chip ${p.stock <= 2 ? 'chip-red' : 'chip-gold'}`}>{p.stock} قطع</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div><div className="kicker">الفريق</div><h3 className="card-title">أفضل المسوقات</h3></div>
            <button type="button" className="link" onClick={() => go('agents')}>الجميع</button>
          </div>
          <div className="list">
            {[...db.agents].sort((a, b) => b.salesTotal - a.salesTotal).slice(0, 3).map((a) => {
              const level = levelOf(a)
              return (
                <div className="list-row" key={a.id}>
                  <div className="agent-avatar sm">{a.name[0]}</div>
                  <div className="list-main"><strong>{a.name}</strong><small>مبيعات {money(a.salesTotal)}</small></div>
                  <div className="list-side">
                    <span className={`chip ${level.name === 'ذهبي' ? 'chip-gold' : ''}`}>{level.name}</span>
                    <small>{money(a.commissionDue)}</small>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Products                                                           */
/* ------------------------------------------------------------------ */

function ProductMedia({ product, small }) {
  return (
    <div className={`product-media${small ? ' small' : ''}`}>
      {product.image
        ? <img src={product.image} alt={product.name} loading="lazy" />
        : <span className="monogram">{product.name.trim()[0]}</span>}
    </div>
  )
}

function Products({ db, onAdd }) {
  const [query, setQuery] = useState('')
  const list = db.products.filter((p) => `${p.name} ${(p.sizes || []).join(' ')} ${p.color}`.includes(query.trim()))

  return (
    <section className="card table-card">
      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث بالاسم أو المقاس أو اللون..." aria-label="بحث المنتجات" />
        </div>
        <span className="chip">{db.products.length} قطعة</span>
        <button type="button" className="btn btn-outline" onClick={onAdd}><Icon name="plus" size={16} />إضافة قطعة</button>
      </div>

      {list.length === 0 ? (
        <EmptyState title="لا توجد نتائج" text="جرّب كلمة بحث أخرى أو أضف قطعة جديدة" onAdd={onAdd} addLabel="إضافة قطعة" />
      ) : (
        <div className="product-grid">
          {list.map((p) => (
            <article className="product" key={p.id}>
              <div className="product-media-wrap">
                <ProductMedia product={p} />
                <span className={`chip floating ${p.stock <= 4 ? 'chip-red' : 'chip-green'}`}>
                  {p.stock <= 4 ? `مخزون محدود · ${p.stock}` : `${p.stock} قطعة`}
                </span>
              </div>
              <div className="product-body">
                <h3 className="product-name">{p.name}</h3>
                <div className="product-meta">{sizesLabel(p.sizes)} · {p.color}</div>
                <div className="product-row">
                  <span>سعر البيع</span>
                  <strong>{money(p.sell)}</strong>
                </div>
                <div className="product-foot">
                  <span>الشراء {money(p.buy)}</span>
                  <span className="gold-text">عمولة {money(p.commission)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Sales                                                              */
/* ------------------------------------------------------------------ */

function Sales({ db, onNew }) {
  const [query, setQuery] = useState('')
  const list = db.sales.filter((s) => `${s.invoice} ${s.customerName}`.includes(query.trim()))

  const total = db.sales.reduce((n, s) => n + s.total, 0)
  const due = db.sales.reduce((n, s) => n + (s.total - s.paid), 0)

  const exportCSV = () => downloadCSV('sales.csv', [
    ['رقم الفاتورة', 'التاريخ', 'العميلة', 'المسوقة', 'القطعة', 'المقاس', 'الكمية', 'الإجمالي', 'المدفوع', 'المتبقي', 'الحالة'],
    ...db.sales.map((s) => [s.invoice, s.date, s.customerName, s.agentName, s.productName, s.size || '', s.qty, s.total, s.paid, s.total - s.paid, s.status]),
  ])

  const printList = () => printDocument('تقرير المبيعات', `
    <h1>طِراز <span class="gold">· تقرير المبيعات</span></h1>
    <p style="font-size:11px;color:#8B887B">${TODAY_LABEL} · ${db.sales.length} عملية</p>
    <table>
      <tr><th>الإجمالي</th><th>المحصّل</th><th>المتبقي</th></tr>
      <tr><td>${money(total)}</td><td>${money(total - due)}</td><td>${money(due)}</td></tr>
    </table>
    <table>
      <tr><th>الفاتورة</th><th>العميلة</th><th>القطعة</th><th>الإجمالي</th><th>الحالة</th></tr>
      ${db.sales.map((s) => `<tr><td>${s.invoice}</td><td>${s.customerName}</td><td>${s.productName}${s.size ? ` · ${s.size}` : ''}</td><td>${money(s.total)}</td><td>${s.status}</td></tr>`).join('')}
    </table>`)

  return (
    <>
      <section className="metrics cols-3">
        <Metric label="عدد العمليات" value={db.sales.length} />
        <Metric label="إجمالي المبيعات" value={money(total)} />
        <Metric label="المتبقي على العملاء" value={money(due)} tone="gold" />
      </section>
    <section className="card table-card">
      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث برقم الفاتورة أو العميلة..." aria-label="بحث المبيعات" />
        </div>
        <div className="toolbar-end">
          <button type="button" className="btn btn-outline btn-sm" onClick={printList}><Icon name="print" size={14} />طباعة / PDF</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={exportCSV}>تصدير CSV</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onNew}><Icon name="plus" size={14} />بيع جديد</button>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState title="لا توجد مبيعات" text="سجّل أول عملية بيع لتبدأ" onAdd={onNew} addLabel="بيع جديد" />
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>الفاتورة</th><th>العميلة</th><th>المسوقة</th><th className="hide-sm">القطعة</th>
                <th>الإجمالي</th><th className="hide-sm">المتبقي</th><th>الحالة</th><th className="hide-sm">التاريخ</th><th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => {
                const customer = db.customers.find((c) => c.id === s.customerId)
                return (
                  <tr key={s.id}>
                    <td className="mono">{s.invoice}</td>
                    <td>{s.customerName}</td>
                    <td>{s.agentName}</td>
                    <td className="hide-sm">{s.productName}{s.size ? ` · ${s.size}` : ''}</td>
                    <td className="strong">{money(s.total)}</td>
                    <td className="hide-sm">{money(s.total - s.paid)}</td>
                    <td><span className={`chip ${s.status === 'مدفوعة' ? 'chip-green' : 'chip-red'}`}>{s.status}</span></td>
                    <td className="hide-sm muted">{s.date}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="icon-action" title="إرسال واتساب" onClick={() => sendWhatsApp(s, customer)}><Icon name="whatsapp" size={16} /></button>
                        <button type="button" className="icon-action" title="طباعة / PDF" onClick={() => printSale(s, db)}><Icon name="print" size={16} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Purchases / Returns                                                */
/* ------------------------------------------------------------------ */

function Purchases({ db, onNew }) {
  const total = db.purchases.reduce((n, p) => n + p.qty * p.cost, 0)
  const printList = () => printDocument('تقرير المشتريات', `
    <h1>طِراز <span class="gold">· تقرير المشتريات</span></h1>
    <p style="font-size:11px;color:#8B887B">${TODAY_LABEL} · ${db.purchases.length} فاتورة</p>
    <table>
      <tr><th>إجمالي المشتريات</th><th>ديون الموردين</th></tr>
      <tr><td>${money(total)}</td><td>${money(db.supplierDebt)}</td></tr>
    </table>
    <table>
      <tr><th>المورد</th><th>القطعة</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th><th>التاريخ</th></tr>
      ${db.purchases.map((p) => `<tr><td>${p.supplier}</td><td>${p.productName}</td><td>${p.qty}</td><td>${money(p.cost)}</td><td>${money(p.qty * p.cost)}</td><td>${p.date}</td></tr>`).join('')}
    </table>`)

  return (
    <>
      <section className="metrics cols-3">
        <Metric label="عدد الفواتير" value={db.purchases.length} />
        <Metric label="إجمالي المشتريات" value={money(total)} />
        <Metric label="ديون الموردين" value={money(db.supplierDebt)} tone="gold" />
      </section>
    <section className="card table-card">
      <div className="toolbar">
        <span className="chip">ديون الموردين: {money(db.supplierDebt)}</span>
        <div className="toolbar-end">
          <button type="button" className="btn btn-outline btn-sm" onClick={printList}><Icon name="print" size={14} />طباعة / PDF</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onNew}><Icon name="plus" size={14} />شراء جديد</button>
        </div>
      </div>
      {db.purchases.length === 0 ? (
        <EmptyState title="لا توجد مشتريات" text="سجّل فاتورة شراء من مورد لزيادة المخزون" onAdd={onNew} addLabel="شراء جديد" />
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>المورد</th><th>القطعة</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th><th>التاريخ</th></tr></thead>
            <tbody>
              {db.purchases.map((p) => (
                <tr key={p.id}>
                  <td>{p.supplier}</td><td>{p.productName}</td><td>{p.qty}</td>
                  <td>{money(p.cost)}</td><td className="strong">{money(p.qty * p.cost)}</td><td className="muted">{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
    </>
  )
}

function Returns({ db, onNew }) {
  const total = db.returns.reduce((n, r) => n + r.amount, 0)
  const pieces = db.returns.reduce((n, r) => n + r.qty, 0)
  const printList = () => printDocument('تقرير المرتجعات', `
    <h1>طِراز <span class="gold">· تقرير المرتجعات</span></h1>
    <p style="font-size:11px;color:#8B887B">${TODAY_LABEL} · ${db.returns.length} مرتجع</p>
    <table>
      <tr><th>قيمة المرتجعات</th><th>القطع المعادة</th></tr>
      <tr><td>${money(total)}</td><td>${pieces}</td></tr>
    </table>
    <table>
      <tr><th>الفاتورة</th><th>العميلة</th><th>القطعة</th><th>الكمية</th><th>المبلغ</th><th>السبب</th><th>التاريخ</th></tr>
      ${db.returns.map((r) => `<tr><td>${r.invoice}</td><td>${r.customerName}</td><td>${r.productName}</td><td>${r.qty}</td><td>${money(r.amount)}</td><td>${r.reason}</td><td>${r.date}</td></tr>`).join('')}
    </table>`)

  return (
    <>
      <section className="metrics cols-3">
        <Metric label="عدد المرتجعات" value={db.returns.length} />
        <Metric label="قيمة المرتجعات" value={money(total)} />
        <Metric label="قطع أُعيدت للمخزون" value={pieces} tone="gold" />
      </section>
    <section className="card table-card">
      <div className="toolbar">
        <span className="chip">{db.returns.length} مرتجع</span>
        <div className="toolbar-end">
          <button type="button" className="btn btn-outline btn-sm" onClick={printList}><Icon name="print" size={14} />طباعة / PDF</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onNew}><Icon name="plus" size={14} />مرتجع جديد</button>
        </div>
      </div>
      {db.returns.length === 0 ? (
        <EmptyState title="لا توجد مرتجعات" text="عند إرجاع قطعة تُضاف للمخزون ويُحدَّث حساب العميلة والعمولة" onAdd={onNew} addLabel="مرتجع جديد" />
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>الفاتورة</th><th>العميلة</th><th>القطعة</th><th>الكمية</th><th>المبلغ</th><th>السبب</th><th>التاريخ</th></tr></thead>
            <tbody>
              {db.returns.map((r) => (
                <tr key={r.id}>
                  <td className="mono">{r.invoice}</td><td>{r.customerName}</td><td>{r.productName}</td>
                  <td>{r.qty}</td><td className="strong">{money(r.amount)}</td><td className="muted">{r.reason}</td><td className="muted">{r.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Customers / Debt / Agents / Users / Reports                        */
/* ------------------------------------------------------------------ */

function Customers({ db, onAdd }) {
  const lastSale = (id) => db.sales.find((s) => s.customerId === id)?.date || '—'
  const printList = () => printDocument('كشف العميلات', `
    <h1>طِراز <span class="gold">· كشف العميلات</span></h1>
    <p style="font-size:11px;color:#8B887B">${TODAY_LABEL} · ${db.customers.length} عميلة</p>
    <table>
      <tr><th>العميلة</th><th>الهاتف</th><th>إجمالي المشتريات</th><th>الرصيد المتبقي</th></tr>
      ${db.customers.map((c) => `<tr><td>${c.name}</td><td dir="ltr">${c.phone}</td><td>${money(c.purchases)}</td><td>${money(c.balance)}</td></tr>`).join('')}
    </table>`)

  return (
    <section className="card table-card">
      <div className="toolbar">
        <span className="chip">{db.customers.length} عميلة</span>
        <div className="toolbar-end">
          <button type="button" className="btn btn-outline btn-sm" onClick={printList}><Icon name="print" size={14} />طباعة / PDF</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onAdd}><Icon name="plus" size={14} />إضافة عميلة</button>
        </div>
      </div>
      <div className="table-scroll">
        <table className="table">
          <thead><tr><th>العميلة</th><th>الهاتف</th><th>إجمالي المشتريات</th><th>الرصيد المتبقي</th><th>آخر عملية</th></tr></thead>
          <tbody>
            {db.customers.map((c) => (
              <tr key={c.id}>
                <td><div className="cell-user"><span className="agent-avatar xs">{c.name[0]}</span>{c.name}</div></td>
                <td className="mono" dir="ltr">{c.phone}</td>
                <td>{money(c.purchases)}</td>
                <td>{c.balance > 0 ? <span className="chip chip-red">{money(c.balance)}</span> : <span className="chip chip-green">مسدد</span>}</td>
                <td className="muted">{lastSale(c.id)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Debt({ db, onPay }) {
  const debtors = db.customers.filter((c) => c.balance > 0)
  const receivable = db.customers.reduce((n, c) => n + c.balance, 0)
  const printStatement = () => printDocument('كشف الديون', `
    <h1>طِراز <span class="gold">· كشف الديون</span></h1>
    <p style="font-size:11px;color:#8B887B">${TODAY_LABEL}</p>
    <table>
      <tr><th>البيان</th><th>المبلغ</th></tr>
      <tr><td>ديون العملاء (لك)</td><td>${money(receivable)}</td></tr>
      <tr><td>ديون الموردين (عليك)</td><td>${money(db.supplierDebt)}</td></tr>
    </table>
    <table>
      <tr><th>العميلة</th><th>الهاتف</th><th>المتبقي</th></tr>
      ${db.customers.filter((c) => c.balance > 0).map((c) => `<tr><td>${c.name}</td><td dir="ltr">${c.phone}</td><td>${money(c.balance)}</td></tr>`).join('')}
    </table>`)
  return (
    <>
      <div className="page-tools">
        <button type="button" className="btn btn-outline btn-sm" onClick={printStatement}><Icon name="print" size={14} />طباعة كشف الديون</button>
      </div>
    <section className="grid-2">
      <div className="card">
        <div className="card-head"><div><div className="kicker">مستحقات لك</div><h3 className="card-title">ديون العملاء</h3></div><span className="chip chip-gold">{money(db.customers.reduce((n, c) => n + c.balance, 0))}</span></div>
        <div className="list">
          {debtors.length === 0 && <p className="muted pad">لا توجد ديون على العملاء.</p>}
          {debtors.map((c) => (
            <div className="list-row" key={c.id}>
              <div className="agent-avatar sm">{c.name[0]}</div>
              <div className="list-main"><strong>{c.name}</strong><small dir="ltr">{c.phone}</small></div>
              <b>{money(c.balance)}</b>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => onPay({ kind: 'customer', targetId: c.id })}>سداد</button>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-head"><div><div className="kicker">مستحق عليك</div><h3 className="card-title">ديون الموردين</h3></div><span className="chip chip-red">{money(db.supplierDebt)}</span></div>
        <div className="list">
          <div className="list-row">
            <span className="debt-icon pay"><Icon name="purchases" size={16} /></span>
            <div className="list-main"><strong>الموردون</strong><small>رصيد إجمالي</small></div>
            <b>{money(db.supplierDebt)}</b>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onPay({ kind: 'supplier' })} disabled={db.supplierDebt <= 0}>سداد</button>
          </div>
        </div>
        <div className="card-sub">
          <div className="kicker">آخر السدادات</div>
          {db.payments.length === 0 && <p className="muted">لم تُسجَّل دفعات بعد.</p>}
          {db.payments.slice(0, 4).map((p) => (
            <div className="mini-row" key={p.id}><span>{p.name}</span><span className="muted">{p.date}</span><b>{money(p.amount)}</b></div>
          ))}
        </div>
      </div>
    </section>
    </>
  )
}

function Agents({ db, onPayout }) {
  const due = db.agents.reduce((n, a) => n + a.commissionDue, 0)
  const printList = () => printDocument('تقرير العمولات', `
    <h1>طِراز <span class="gold">· العمولات</span></h1>
    <p style="font-size:11px;color:#8B887B">${TODAY_LABEL} · مستحق ${money(due)}</p>
    <table>
      <tr><th>المسوقة</th><th>المستوى</th><th>المبيعات</th><th>مستحق</th><th>مدفوع</th></tr>
      ${db.agents.map((a) => `<tr><td>${a.name}</td><td>${levelOf(a).name}</td><td>${money(a.salesTotal)}</td><td>${money(a.commissionDue)}</td><td>${money(a.paid)}</td></tr>`).join('')}
    </table>`)

  return (
    <>
      <div className="page-tools">
        <button type="button" className="btn btn-outline btn-sm" onClick={printList}><Icon name="print" size={14} />طباعة العمولات</button>
      </div>
    <section className="agent-grid">
      {db.agents.map((a) => {
        const level = levelOf(a)
        return (
          <article className="card agent-card" key={a.id}>
            <div className="agent-avatar">{a.name[0]}</div>
            <h3>{a.name}</h3>
            <span className={`chip ${level.name === 'ذهبي' ? 'chip-gold' : level.name === 'فضي' ? 'chip-silver' : 'chip-bronze'}`}>{level.name}{level.bonus ? ` · +${level.bonus}%` : ''}</span>
            <div className="agent-stats">
              <div><span>المبيعات</span><strong>{money(a.salesTotal)}</strong></div>
              <div><span>عمولة مستحقة</span><strong>{money(a.commissionDue)}</strong></div>
              <div><span>المدفوع</span><strong>{money(a.paid)}</strong></div>
            </div>
            <div className="progress" aria-hidden="true"><span style={{ width: `${Math.min(100, (a.salesTotal / 30000) * 100)}%` }} /></div>
            <small className="muted">المستوى التالي عند 30,000 ج.م من المبيعات</small>
            <button type="button" className="btn btn-outline" onClick={() => onPayout({ agentId: a.id })} disabled={a.commissionDue <= 0}>صرف العمولة</button>
          </article>
        )
      })}
    </section>
    </>
  )
}

const ROLE_MATRIX = [
  ['المخزون والمنتجات', true, false, false],
  ['تسجيل المبيعات', true, true, true],
  ['المشتريات', true, false, true],
  ['المرتجعات', true, false, true],
  ['صرف العمولات', true, false, false],
  ['الديون والسداد', true, false, true],
  ['التقارير المالية', true, false, false],
  ['إدارة الحسابات', true, false, false],
]

function Users({ onReset }) {
  return (
    <section className="grid-2">
      <div className="card">
        <div className="card-head"><div><div className="kicker">الفريق</div><h3 className="card-title">أعضاء المتجر</h3></div><span className="chip">3 مستخدمين</span></div>
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>المستخدم</th><th>الدور</th><th>الحالة</th></tr></thead>
            <tbody>
              {[['منى أحمد', 'التاجر · مديرة', 'نشطة'], ['نور سالم', 'مسوقة', 'نشطة'], ['عمر محمود', 'مندوب', 'نشط']].map(([name, role, status]) => (
                <tr key={name}>
                  <td><div className="cell-user"><span className="agent-avatar xs">{name[0]}</span>{name}</div></td>
                  <td>{role}</td>
                  <td><span className="chip chip-green">{status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card-sub">
          <p className="muted">تسجيل الدخول والدعوات الفعلية للأعضاء تتطلب ربط الخادم والخدمة السحابية.</p>
          <button type="button" className="link danger" onClick={onReset}>إعادة تعيين البيانات التجريبية</button>
        </div>
      </div>

      <div className="card">
        <div className="card-head"><div><div className="kicker">الصلاحيات</div><h3 className="card-title">مصفوفة الأدوار</h3></div></div>
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>القسم</th><th>تاجر</th><th>مسوقة</th><th>مندوب</th></tr></thead>
            <tbody>
              {ROLE_MATRIX.map(([area, owner, agent, rep]) => (
                <tr key={area}>
                  <td>{area}</td>
                  {[owner, agent, rep].map((ok, i) => (
                    <td key={i}><span className={`perm ${ok ? 'yes' : 'no'}`}>{ok ? '✓' : '✕'}</span></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Forms                                                              */
/* ------------------------------------------------------------------ */

function Field({ label, children, full, hint, required }) {
  return (
    <label className={`field${full ? ' full' : ''}`}>
      <span className="field-label">{label}{required && <b className="req">*</b>}</span>
      {children}
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  )
}

function ProductForm({ onSave, onClose }) {
  const [form, setForm] = useState({ name: '', sizes: 'S, M, L', color: 'أسود', image: '', buy: '', sell: '', commission: '', stock: '1' })
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const profit = (Number(form.sell) || 0) - (Number(form.buy) || 0)

  const submit = (e) => {
    e.preventDefault()
    onSave({
      name: form.name.trim(),
      sizes: parseSizes(form.sizes),
      color: form.color.trim(),
      stock: Number(form.stock) || 0,
      buy: Number(form.buy) || 0,
      sell: Number(form.sell) || 0,
      commission: Number(form.commission) || 0,
      image: form.image.trim(),
    })
    onClose()
  }

  return (
    <form className="form" onSubmit={submit}>
      <fieldset className="form-section">
        <legend>بيانات القطعة</legend>
        <Field label="اسم القطعة" required full>
          <input required value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="مثال: فستان سهرة" />
        </Field>
        <Field label="المقاسات" hint="افصل بينها بفاصلة: S, M, L">
          <input value={form.sizes} onChange={(e) => set('sizes', e.target.value)} placeholder="S, M, L" />
        </Field>
        <Field label="اللون"><input value={form.color} onChange={(e) => set('color', e.target.value)} /></Field>
        <Field label="رابط الصورة (اختياري)" full>
          <input type="url" value={form.image} onChange={(e) => set('image', e.target.value)} placeholder="https://..." />
        </Field>
      </fieldset>

      <fieldset className="form-section">
        <legend>التسعير والمخزون</legend>
        <Field label="سعر الشراء" required>
          <input type="number" min="0" step="any" required value={form.buy} onChange={(e) => set('buy', e.target.value)} />
        </Field>
        <Field label="سعر البيع" required>
          <input type="number" min="0" step="any" required value={form.sell} onChange={(e) => set('sell', e.target.value)} />
        </Field>
        <Field label="عمولة المسوقة / المندوب">
          <input type="number" min="0" step="any" value={form.commission} onChange={(e) => set('commission', e.target.value)} />
        </Field>
        <Field label="الكمية في المخزون">
          <input type="number" min="0" value={form.stock} onChange={(e) => set('stock', e.target.value)} />
        </Field>
        <div className="summary full">
          <div><span>سعر البيع</span><strong>{money(Number(form.sell) || 0)}</strong></div>
          <div><span>الربح للقطعة</span><strong className={profit < 0 ? 'danger-text' : 'gold-text'}>{money(profit)}</strong></div>
          <div><span>عدد المقاسات</span><strong>{parseSizes(form.sizes).length}</strong></div>
        </div>
      </fieldset>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">حفظ القطعة</button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>إلغاء</button>
      </div>
    </form>
  )
}

function SaleForm({ db, onSave, onClose }) {
  const [isNew, setIsNew] = useState(db.products.length === 0)
  const [productId, setProductId] = useState(db.products[0]?.id || '')
  const [size, setSize] = useState('')
  const [agentId, setAgentId] = useState(db.agents[0]?.id || '')
  const [customerId, setCustomerId] = useState(db.customers[0]?.id || '')
  const [qty, setQty] = useState(1)
  const [payment, setPayment] = useState('نقداً')
  const [paid, setPaid] = useState('')
  const [item, setItem] = useState({ name: '', sizes: 'M', color: 'أسود', buy: '', sell: '', commission: '', stock: '' })

  const product = db.products.find((p) => p.id === productId)
  const agent = db.agents.find((a) => a.id === agentId)
  const sizeOptions = isNew ? parseSizes(item.sizes) : product?.sizes || []
  const chosenSize = sizeOptions.includes(size) ? size : sizeOptions[0] || ''
  const bonus = agent ? levelOf(agent).bonus : 0
  const unitPrice = isNew ? Number(item.sell) || 0 : product?.sell || 0
  const unitCommission = isNew ? Number(item.commission) || 0 : product?.commission || 0
  const available = isNew ? Number(item.stock) || 0 : product?.stock || 0
  const total = unitPrice * qty
  const commission = Math.round(unitCommission * qty * (1 + bonus / 100))
  const profit = isNew ? (unitPrice - (Number(item.buy) || 0)) * qty : (product ? (product.sell - product.buy) * qty : 0)
  const paidValue = payment === 'نقداً' ? total : Math.min(Number(paid || 0), total)
  const remaining = total - paidValue
  const overStock = qty > available
  const invalidNew = isNew && (!item.name.trim() || unitPrice <= 0)
  const set = (key, value) => setItem((prev) => ({ ...prev, [key]: value }))

  const toggleNew = () => {
    if (!isNew && !item.stock) set('stock', String(qty))
    setIsNew(!isNew)
  }

  const submit = (e) => {
    e.preventDefault()
    if (overStock || qty < 1 || invalidNew) return
    const base = {
      customerId, agentId, size: chosenSize, qty, total, commission, profit,
      paid: paidValue, remaining, status: remaining > 0 ? 'آجل' : 'مدفوعة',
    }
    if (isNew) {
      onSave({
        ...base,
        newProduct: {
          name: item.name.trim(), sizes: parseSizes(item.sizes), color: item.color.trim(),
          stock: Number(item.stock) || 0, buy: Number(item.buy) || 0,
          sell: unitPrice, commission: unitCommission, image: '',
        },
      })
    } else {
      if (!product) return
      onSave({ ...base, productId })
    }
    onClose()
  }

  return (
    <form className="form" onSubmit={submit}>
      <Field label="العميلة">
        <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">عميلة نقدية</option>
          {db.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="المسوقة / المندوب">
        <select value={agentId} onChange={(e) => setAgentId(e.target.value)}>
          <option value="">بدون مسوقة</option>
          {db.agents.map((a) => <option key={a.id} value={a.id}>{a.name} · {levelOf(a).name}</option>)}
        </select>
      </Field>

      {!isNew ? (
        <>
          <Field label="القطعة" full>
            <select value={productId} onChange={(e) => setProductId(e.target.value)}>
              {db.products.map((p) => <option key={p.id} value={p.id}>{p.name} — {money(p.sell)} (متاح {p.stock})</option>)}
            </select>
          </Field>
          {sizeOptions.length > 0 && (
            <Field label="المقاس">
              <select value={chosenSize} onChange={(e) => setSize(e.target.value)}>
                {sizeOptions.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          )}
          <div className="field"><span className="field-label">المتاح بالمخزون</span><div className="field-static">{available} قطعة</div></div>
        </>
      ) : (
        <div className="new-item">
          <div className="new-item-head"><span>صنف جديد</span><span className="chip chip-gold">يُضاف للمخزون تلقائياً</span></div>
          <Field label="اسم القطعة" full><input required value={item.name} onChange={(e) => set('name', e.target.value)} placeholder="مثال: فستان سهرة" /></Field>
          <Field label="المقاسات" hint="افصل بفاصلة: S, M, L"><input value={item.sizes} onChange={(e) => set('sizes', e.target.value)} /></Field>
          <Field label="اللون"><input value={item.color} onChange={(e) => set('color', e.target.value)} /></Field>
          <Field label="سعر الشراء"><input type="number" min="0" step="any" value={item.buy} onChange={(e) => set('buy', e.target.value)} /></Field>
          <Field label="سعر البيع"><input type="number" min="0" step="any" required value={item.sell} onChange={(e) => set('sell', e.target.value)} /></Field>
          <Field label="العمولة"><input type="number" min="0" step="any" value={item.commission} onChange={(e) => set('commission', e.target.value)} /></Field>
          <Field label="الكمية بالمخزون"><input type="number" min="0" value={item.stock} onChange={(e) => set('stock', e.target.value)} /></Field>
        </div>
      )}

      <button type="button" className="link new-toggle" onClick={toggleNew}>
        {isNew ? 'اختيار قطعة موجودة' : '＋ إضافة صنف جديد'}
      </button>

      <Field label="الكمية"><input type="number" min="1" value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} /></Field>
      <Field label="طريقة الدفع">
        <select value={payment} onChange={(e) => setPayment(e.target.value)}>
          <option>نقداً</option>
          <option>آجل / دين</option>
        </select>
      </Field>
      {payment !== 'نقداً' && (
        <Field label="المبلغ المدفوع مقدمًا" full>
          <input type="number" min="0" max={total} value={paid} onChange={(e) => setPaid(e.target.value)} placeholder="0" />
        </Field>
      )}

      <div className="summary full">
        <div><span>سعر القطعة</span><strong>{money(unitPrice)}</strong></div>
        <div><span>الإجمالي</span><strong>{money(total)}</strong></div>
        <div><span>العمولة{bonus ? ` (+${bonus}%)` : ''}</span><strong className="gold-text">{money(commission)}</strong></div>
        <div><span>المتبقي</span><strong className={remaining > 0 ? 'danger-text' : ''}>{money(remaining)}</strong></div>
      </div>

      {overStock && <p className="error full">الكمية المطلوبة أكبر من المخزون المتاح ({available}).</p>}
      {invalidNew && <p className="error full">أكمل اسم الصنف وسعر البيع.</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={overStock || invalidNew}>حفظ البيع</button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>إلغاء</button>
      </div>
    </form>
  )
}

function PurchaseForm({ db, onSave, onClose }) {
  const [isNew, setIsNew] = useState(db.products.length === 0)
  const [productId, setProductId] = useState(db.products[0]?.id || '')
  const product = db.products.find((p) => p.id === productId)
  const [qty, setQty] = useState(5)
  const [cost, setCost] = useState(product?.buy || 0)
  const [item, setItem] = useState({ name: '', sizes: 'M', color: 'أسود', sell: '', commission: '' })
  const set = (key, value) => setItem((prev) => ({ ...prev, [key]: value }))
  const sellPrice = isNew ? Number(item.sell) || 0 : product?.sell || 0
  const expectedProfit = (sellPrice - cost) * qty
  const invalidNew = isNew && (!item.name.trim() || sellPrice <= 0)

  const submit = (e) => {
    e.preventDefault()
    if (invalidNew) return
    const d = new FormData(e.currentTarget)
    const payload = { supplier: d.get('supplier').trim(), qty, cost }
    if (isNew) {
      payload.newProduct = {
        name: item.name.trim(), sizes: parseSizes(item.sizes), color: item.color.trim(),
        sell: sellPrice, commission: Number(item.commission) || 0,
        buy: cost, image: '',
      }
    } else {
      payload.productId = productId
    }
    onSave(payload)
    onClose()
  }

  return (
    <form className="form" onSubmit={submit}>
      <Field label="المورد" full><input name="supplier" required defaultValue="مورد الأناقة" /></Field>

      {!isNew ? (
        <Field label="القطعة" full>
          <select value={productId} onChange={(e) => { setProductId(e.target.value); const p = db.products.find((x) => x.id === e.target.value); setCost(p?.buy || 0) }}>
            {db.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
      ) : (
        <div className="new-item">
          <div className="new-item-head"><span>صنف جديد</span><span className="chip chip-gold">يُضاف للمخزون تلقائياً</span></div>
          <Field label="اسم القطعة" full><input required value={item.name} onChange={(e) => set('name', e.target.value)} placeholder="مثال: فستان سهرة" /></Field>
          <Field label="المقاسات" hint="افصل بفاصلة: S, M, L"><input value={item.sizes} onChange={(e) => set('sizes', e.target.value)} /></Field>
          <Field label="اللون"><input value={item.color} onChange={(e) => set('color', e.target.value)} /></Field>
          <Field label="سعر البيع" hint="لحساب الربح" required><input type="number" min="0" step="any" required value={item.sell} onChange={(e) => set('sell', e.target.value)} /></Field>
          <Field label="العمولة"><input type="number" min="0" step="any" value={item.commission} onChange={(e) => set('commission', e.target.value)} /></Field>
        </div>
      )}

      <button type="button" className="link new-toggle" onClick={() => setIsNew((v) => !v)}>
        {isNew ? 'اختيار قطعة موجودة' : '＋ إضافة صنف جديد'}
      </button>

      <Field label="الكمية"><input type="number" min="1" value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} /></Field>
      <Field label="سعر الشراء للوحدة"><input type="number" min="0" step="any" value={cost} onChange={(e) => setCost(Number(e.target.value) || 0)} /></Field>
      <div className="summary full">
        <div><span>سعر الشراء</span><strong>{money(cost)}</strong></div>
        <div><span>سعر البيع</span><strong>{money(sellPrice)}</strong></div>
        <div><span>الإجمالي</span><strong>{money(qty * cost)}</strong></div>
        <div><span>الربح المتوقع</span><strong className={expectedProfit < 0 ? 'danger-text' : 'gold-text'}>{money(expectedProfit)}</strong></div>
        <div><span>المخزون بعد الإضافة</span><strong>{(isNew ? 0 : product?.stock || 0) + qty} قطعة</strong></div>
      </div>
      {invalidNew && <p className="error full">أكمل اسم الصنف وسعر البيع.</p>}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={invalidNew}>حفظ المشتريات</button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>إلغاء</button>
      </div>
    </form>
  )
}

function ReturnForm({ db, onSave, onClose }) {
  const eligible = db.sales.filter((s) => s.qty - (s.returnedQty || 0) > 0)
  const [saleId, setSaleId] = useState(eligible[0]?.id || '')
  const [qty, setQty] = useState(1)
  const sale = eligible.find((s) => s.id === saleId)
  const maxQty = sale ? sale.qty - (sale.returnedQty || 0) : 0
  const amount = sale ? Math.round((sale.total / sale.qty) * qty) : 0

  const submit = (e) => {
    e.preventDefault()
    const reason = new FormData(e.currentTarget).get('reason')
    if (!sale || qty < 1 || qty > maxQty) return
    onSave({ saleId, qty, reason })
    onClose()
  }

  if (eligible.length === 0) return <div className="pad"><EmptyState title="لا توجد مبيعات قابلة للإرجاع" text="سجّل عملية بيع أولاً." /></div>

  return (
    <form className="form" onSubmit={submit}>
      <Field label="فاتورة البيع" full>
        <select value={saleId} onChange={(e) => { setSaleId(e.target.value); setQty(1) }}>
          {eligible.map((s) => <option key={s.id} value={s.id}>{s.invoice} · {s.customerName} · {s.productName} (المتاح {s.qty - (s.returnedQty || 0)})</option>)}
        </select>
      </Field>
      <Field label="الكمية المرتجعة"><input type="number" min="1" max={maxQty} value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} /></Field>
      <Field label="سبب الإرجاع"><input name="reason" required defaultValue="مقاس غير مناسب" /></Field>
      <div className="summary full">
        <div><span>قيمة المرتجع</span><strong>{money(amount)}</strong></div>
        <div><span>تُعاد للعميلة</span><strong>{money(amount)}</strong></div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={qty > maxQty}>تسجيل المرتجع</button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>إلغاء</button>
      </div>
    </form>
  )
}

function CustomerForm({ onSave, onClose }) {
  const submit = (e) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    onSave({ name: d.get('name').trim(), phone: d.get('phone').trim(), balance: 0 })
    onClose()
  }
  return (
    <form className="form" onSubmit={submit}>
      <Field label="اسم العميلة" full><input name="name" required /></Field>
      <Field label="رقم الهاتف" full><input name="phone" required inputMode="tel" placeholder="010 0000 0000" /></Field>
      <div className="form-actions"><button type="submit" className="btn btn-primary">حفظ</button></div>
    </form>
  )
}

function PaymentForm({ db, initial, onSave, onClose }) {
  const [kind, setKind] = useState(initial?.kind || 'customer')
  const [targetId, setTargetId] = useState(initial?.targetId || db.customers.find((c) => c.balance > 0)?.id || '')
  const max = kind === 'customer' ? (db.customers.find((c) => c.id === targetId)?.balance || 0) : db.supplierDebt
  const [amount, setAmount] = useState(max)

  const submit = (e) => {
    e.preventDefault()
    const value = Math.min(Number(amount), max)
    if (value <= 0) return
    onSave({ kind, targetId, amount: value })
    onClose()
  }

  return (
    <form className="form" onSubmit={submit}>
      <Field label="نوع السداد">
        <select value={kind} onChange={(e) => { setKind(e.target.value); setAmount(e.target.value === 'customer' ? (db.customers.find((c) => c.id === targetId)?.balance || 0) : db.supplierDebt) }}>
          <option value="customer">تحصيل من عميلة</option>
          <option value="supplier">سداد لمورد</option>
        </select>
      </Field>
      {kind === 'customer' ? (
        <Field label="العميلة">
          <select value={targetId} onChange={(e) => { setTargetId(e.target.value); setAmount(db.customers.find((c) => c.id === e.target.value)?.balance || 0) }}>
            {db.customers.filter((c) => c.balance > 0).map((c) => <option key={c.id} value={c.id}>{c.name} · {money(c.balance)}</option>)}
          </select>
        </Field>
      ) : <div className="field"><span>إجمالي ديون الموردين</span><strong className="field-static">{money(db.supplierDebt)}</strong></div>}
      <Field label="المبلغ" full><input type="number" min="0" max={max} value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
      <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={max <= 0}>حفظ السداد</button></div>
    </form>
  )
}

function PayoutForm({ db, initial, onSave, onClose }) {
  const agent = db.agents.find((a) => a.id === (initial?.agentId || db.agents[0]?.id))
  const [agentId, setAgentId] = useState(agent?.id || '')
  const current = db.agents.find((a) => a.id === agentId)
  const [amount, setAmount] = useState(current?.commissionDue || 0)

  const submit = (e) => {
    e.preventDefault()
    const value = Math.min(Number(amount), current?.commissionDue || 0)
    if (value <= 0) return
    onSave({ agentId, amount: value })
    onClose()
  }

  return (
    <form className="form" onSubmit={submit}>
      <Field label="المسوقة" full>
        <select value={agentId} onChange={(e) => { setAgentId(e.target.value); setAmount(db.agents.find((a) => a.id === e.target.value)?.commissionDue || 0) }}>
          {db.agents.map((a) => <option key={a.id} value={a.id}>{a.name} · مستحق {money(a.commissionDue)}</option>)}
        </select>
      </Field>
      <Field label="المبلغ المصروف" full><input type="number" min="0" max={current?.commissionDue || 0} value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
      <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={(current?.commissionDue || 0) <= 0}>صرف</button></div>
    </form>
  )
}
