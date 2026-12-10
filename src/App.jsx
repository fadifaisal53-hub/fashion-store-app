import { useState } from 'react'
import './App.css'

const productsSeed = [
  { id: 1, name: 'عباية مخملية ذهبية', size: 'فري سايز', color: 'أسود', stock: 4, buy: 320, sell: 580, commission: 45, image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=500&q=80' },
  { id: 2, name: 'فستان سهرة ساتان', size: 'M', color: 'كريمي', stock: 2, buy: 410, sell: 790, commission: 65, image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=500&q=80' },
  { id: 3, name: 'طقم قطعتين كلاسيكي', size: 'L', color: 'بيج', stock: 8, buy: 260, sell: 520, commission: 40, image: 'https://images.unsplash.com/photo-1581044777550-4cfa607417b9?auto=format&fit=crop&w=500&q=80' },
]

const nav = [
  ['home', 'الرئيسية', '⌂'], ['products', 'المنتجات', '◆'], ['sales', 'المبيعات', '₪'], ['purchases', 'المشتريات', '↓'], ['returns', 'المرتجعات', '↩'], ['customers', 'العميلات', '♙'], ['debt', 'الديون والسداد', '◉'], ['agents', 'المسوقات', '★'], ['users', 'الحسابات', '⚙'], ['reports', 'التقارير', '▥'],
]

function format(n) { return new Intl.NumberFormat('ar-EG').format(n) }

export default function App() {
  const [page, setPage] = useState('home')
  const [products, setProducts] = useState(() => JSON.parse(localStorage.getItem('fashion-products') || 'null') || productsSeed)
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')

  const saveProducts = (next) => { setProducts(next); localStorage.setItem('fashion-products', JSON.stringify(next)) }
  const notify = (text) => { setToast(text); setTimeout(() => setToast(''), 2600) }

  const addProduct = (event) => {
    event.preventEvent?.()
    event.preventDefault()
    const d = new FormData(event.currentTarget)
    const item = {
      id: Date.now(), name: d.get('name'), size: d.get('size'), color: d.get('color'), stock: Number(d.get('stock')), buy: Number(d.get('buy')), sell: Number(d.get('sell')), commission: Number(d.get('commission')),
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=500&q=80'
    }
    saveProducts([item, ...products]); setModal(null); notify('تمت إضافة القطعة للمخزون')
  }

  return (
    <div className="app" dir="rtl">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">ن</div><div><strong>نور فاشن</strong><span>إدارة المتجر</span></div></div>
        <nav>{nav.map(([key, label, icon]) => <button key={key} className={page === key ? 'active' : ''} onClick={() => setPage(key)}><span className="nav-icon">{icon}</span>{label}</button>)}</nav>
        <div className="profile"><div className="avatar">م</div><div><strong>منى أحمد</strong><span>مديرة المتجر</span></div><button title="المزيد">⋮</button></div>
      </aside>

      <main>
        <header className="topbar"><div><span className="eyebrow">الخميس، 10 ديسمبر</span><h1>{{home:'الملخص اليومي', products:'المنتجات والمخزون', sales:'المبيعات', purchases:'المشتريات', returns:'المرتجعات', customers:'العميلات', debt:'الديون والسداد', agents:'المسوقات والمناديب', users:'الحسابات والصلاحيات', reports:'التقارير والتحليلات'}[page]}</h1></div><div className="top-actions"><button className="icon-btn">🔔<i /></button><button className="primary" onClick={() => setModal(page === 'products' ? 'product' : 'sale')}>＋ <span>{page === 'products' ? 'إضافة قطعة' : 'عملية جديدة'}</span></button></div></header>

        {page === 'home' && <Home products={products} setPage={setPage} />}
        {page === 'products' && <Products products={products} setModal={setModal} />}
        {page === 'sales' && <Sales setModal={setModal} />}
        {page === 'purchases' && <SimplePage title="فواتير المشتريات" subtitle="كل فواتير الموردين وحركة المخزون" action="شراء جديد" setModal={setModal} />}
        {page === 'returns' && <SimplePage title="المرتجعات" subtitle="مرتجعات المبيعات وإعادة القطع للمخزون" action="تسجيل مرتجع" setModal={setModal} />}
        {page === 'customers' && <Customers />}
        {page === 'debt' && <Debt />}
        {page === 'agents' && <Agents />}
        {page === 'users' && <Users />}
        {page === 'reports' && <Reports />}
      </main>

      {modal && <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && setModal(null)}><div className="modal"><div className="modal-head"><h2>{modal === 'product' ? 'إضافة قطعة جديدة' : 'تسجيل عملية بيع'}</h2><button onClick={() => setModal(null)}>×</button></div>{modal === 'product' ? <form onSubmit={addProduct} className="form-grid"><label>اسم القطعة<input name="name" required placeholder="مثال: فستان سهرة" /></label><label>المقاس<input name="size" required defaultValue="فري سايز" /></label><label>اللون<input name="color" required defaultValue="أسود" /></label><label>الكمية<input name="stock" type="number" min="0" required defaultValue="1" /></label><label>سعر الشراء<input name="buy" type="number" min="0" required /></label><label>سعر البيع<input name="sell" type="number" min="0" required /></label><label className="full">عمولة المسوقة / المندوب<input name="commission" type="number" min="0" required /></label><button className="primary full" type="submit">حفظ القطعة</button></form> : <SaleForm products={products} close={() => setModal(null)} notify={notify} />}</div></div>}
      {toast && <div className="toast">✓ {toast}</div>}
    </div>
  )
}

function Home({ products, setPage }) {
  const low = products.filter(p => p.stock <= 4)
  return <><section className="metrics"><Metric label="مبيعات اليوم" value="8,450" unit="ج.م" trend="↑ 12%" /><Metric label="مبيعات الشهر" value="46,280" unit="ج.م" trend="↑ 8%" /><Metric label="صافي الربح" value="12,640" unit="ج.م" trend="↑ 18%" /><Metric label="عمولات مستحقة" value="1,860" unit="ج.م" tone="gold" /></section>
  <section className="dashboard-grid"><div className="card chart-card"><div className="card-head"><div><span className="kicker">الأداء الشهري</span><h3>تحليل المبيعات والأرباح</h3></div><select><option>آخر 6 أشهر</option></select></div><Chart /></div>
  <div className="card debts-card"><div className="card-head"><div><span className="kicker">نظرة مالية</span><h3>الديون المستحقة</h3></div><button className="text-btn" onClick={() => setPage('debt')}>عرض الكل</button></div><DebtRow title="ديون عليك للموردين" amount="12,500" type="pay" /><DebtRow title="ديون العملاء لك" amount="8,240" type="receive" /><div className="mini-total"><span>صافي الموقف</span><strong>4,260 ج.م عليك</strong></div></div></section>
  <section className="bottom-grid"><div className="card"><div className="card-head"><div><span className="kicker">مخزون محدود</span><h3>قطع قارب نفادها</h3></div><button className="text-btn" onClick={() => setPage('products')}>جميع القطع</button></div>{low.map(p => <div className="stock-row" key={p.id}><img src={p.image} /><div><strong>{p.name}</strong><span>{p.size} · {p.color}</span></div><span className="stock-badge">{p.stock} قطع</span></div>)}</div>
  <div className="card"><div className="card-head"><div><span className="kicker">مؤشرات سريعة</span><h3>المستويات والأداء</h3></div></div><div className="rank-row"><div className="rank gold">ذهبي</div><div><strong>نور سالم</strong><span>مبيعات الشهر 18,400 ج.م</span></div><strong>750 ج.م عمولة</strong></div><div className="rank-row"><div className="rank silver">فضي</div><div><strong>سارة عادل</strong><span>مبيعات الشهر 11,200 ج.م</span></div><strong>520 ج.م عمولة</strong></div></div></section></>
}

function Metric({ label, value, unit, trend, tone }) { return <div className="metric"><div className="metric-head"><span>{label}</span><b className={tone || ''}>●</b></div><strong>{value}</strong><div className="metric-foot"><span>{unit}</span>{trend && <em>{trend} هذا الشهر</em>}</div></div> }

function Chart() { const bars=[52,68,48,78,64,88]; return <div className="chart"><div className="axis"><span>40k</span><span>30k</span><span>20k</span><span>10k</span><span>0</span></div><div className="bars">{bars.map((h,i)=><div className="bar-col" key={i}><div className="bar profit" style={{height:`${h*.55}%`}}/><div className="bar sales" style={{height:`${h}%`}}/><span>{['يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][i]}</span></div>)}</div></div> }
function DebtRow({title,amount,type}) { return <div className="debt-row"><div className={`debt-icon ${type}`}>{type==='pay'?'↓':'↑'}</div><div><strong>{title}</strong><span>{type==='pay'?'للموردين':'من العميلات'}</span></div><b>{amount} ج.م</b></div> }

function Products({ products, setModal }) { return <section className="card table-card"><div className="toolbar"><div className="search">⌕<input placeholder="ابحث باسم القطعة أو المقاس..." /></div><button className="outline">تصفية المسحوب ⇅</button><button className="primary" onClick={()=>setModal('product')}>＋ إضافة قطعة</button></div><div className="product-grid">{products.map(p=> <article className="product-card" key={p.id}><div className="product-image"><img src={p.image}/><span className={p.stock<=4?'warn':''}>{p.stock<=4?'مخزون محدود':`${p.stock} قطعة`}</span></div><div className="product-info"><h3>{p.name}</h3><p>{p.size} · {p.color}</p><div className="price"><span>سعر البيع</span><strong>{format(p.sell)} ج.م</strong></div><div className="product-foot"><span>الشراء {format(p.buy)} ج.م</span><b>عمولة {p.commission} ج.م</b></div></div></article>)}</div></section> }

function Sales({setModal}) { return <section className="card table-card"><div className="toolbar"><div className="search">⌕<input placeholder="ابحث برقم الفاتورة أو اسم العميلة..." /></div><button className="outline">تصفية</button><button className="outline">طباعة PDF</button></div><Table headers={['رقم الفاتورة','العميلة','المسوقة','الإجمالي','الحالة','التاريخ']} rows={[['INV-1048','ليلى محمد','نور سالم','1,370 ج.م','مدفوعة','اليوم'],['INV-1047','داليا حسن','سارة عادل','790 ج.م','دين','اليوم'],['INV-1046','ريم خالد','نور سالم','1,040 ج.م','مدفوعة','أمس']]}/></section> }

function Table({headers,rows}) { return <div className="table-wrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{j===4?<span className={`status ${c==='دين'?'debt-status':''}`}>{c}</span>:c}</td>)}</tr>)}</tbody></table></div> }

function SimplePage({title,subtitle,action,setModal}) { return <section className="card"><div className="simple-head"><div><span className="kicker">السجل المالي</span><h3>{title}</h3><p>{subtitle}</p></div><button className="primary" onClick={()=>setModal('sale')}>＋ {action}</button></div><div className="empty-state"><div>▦</div><h3>لا توجد عمليات حتى الآن</h3><p>يمكنك البدء بتسجيل أول عملية من الزر أعلاه</p></div></section> }

function Customers(){return <section className="card table-card"><div className="toolbar"><div className="search">⌕<input placeholder="ابحث بالاسم أو رقم الهاتف..." /></div><button className="primary">＋ إضافة عميلة</button></div><Table headers={['العميلة','رقم الهاتف','إجمالي المشتريات','الرصيد المتبقي','آخر عملية']} rows={[['ليلى محمد','010 2458 6391','12,480 ج.م','0 ج.م','اليوم'],['داليا حسن','011 7720 1944','5,320 ج.م','790 ج.م','أمس'],['ريم خالد','010 3912 5508','8,760 ج.م','0 ج.م','قبل يومين']]}/></section>}
function Debt(){return <section className="card table-card"><div className="toolbar"><h3>قائمة المدينين</h3><button className="primary">＋ تسجيل سداد</button></div><Table headers={['العميلة','رقم الهاتف','إجمالي الدين','آخر سداد','الإجراء']} rows={[['داليا حسن','011 7720 1944','790 ج.م','—','سداد'],['مريم علي','012 5001 8812','1,460 ج.م','15 نوفمبر','سداد']]}/></section>}
function Agents(){return <section className="agent-grid">{[['نور سالم','ذهبي','18,400','750'],['سارة عادل','فضي','11,200','520'],['هاجر محمد','برونزي','5,850','230']].map(a=> <article className="card agent-card" key={a[0]}><div className="agent-avatar">{a[0][0]}</div><h3>{a[0]}</h3><span className={`level ${a[1]}`}>{a[1]}</span><div className="agent-metrics"><div><span>المبيعات</span><strong>{a[2]} ج.م</strong></div><div><span>عمولة مستحقة</span><strong>{a[3]} ج.م</strong></div></div><button className="outline">عرض الحساب</button></article>)}</section>}
function Users(){return <section className="card table-card"><div className="toolbar"><h3>أعضاء الفريق</h3><button className="primary">＋ دعوة مستخدم</button></div><Table headers={['المستخدم','الدور','الحالة','آخر دخول','الإجراء']} rows={[['منى أحمد','مديرة / تاجر','نشط','الآن','تعديل'],['نور سالم','مسوقة','نشط','اليوم','تعديل'],['عمر محمود','مندوب','نشط','أمس','تعديل']]}/></section>}
function Reports(){return <><section className="metrics"><Metric label="إجمالي المبيعات" value="46,280" unit="ج.م"/><Metric label="إجمالي المشتريات" value="28,540" unit="ج.م"/><Metric label="المرتجعات" value="1,260" unit="ج.م"/><Metric label="صافي الأرباح" value="12,640" unit="ج.م" tone="gold"/></section><section className="card chart-card"><div className="card-head"><h3>تحليل شامل للأداء</h3><button className="outline">تنزيل PDF</button></div><Chart/></section></>}

function SaleForm({products,close,notify}) { return <form className="form-grid" onSubmit={(e)=>{e.preventDefault(); close(); notify('تم تسجيل البيع وتنزيل المخزون وحساب العمولة')}}><label>العميلة<select><option>ليلى محمد</option><option>داليا حسن</option><option>ريم خالد</option></select></label><label>المسوقة / المندوبة<select><option>نور سالم</option><option>سارة عادل</option><option>بدون</option></select></label><label className="full">القطعة<select>{products.map(p=><option key={p.id}>{p.name} — {p.sell} ج.م</option>)}</select></label><label>طريقة الدفع<select><option>نقداً</option><option>آجل / دين</option></select></label><label>المبلغ المدفوع<input type="number" defaultValue="0" min="0" /></label><button type="submit" className="primary full">حفظ البيع وإرسال الفاتورة واتساب</button></form> }
