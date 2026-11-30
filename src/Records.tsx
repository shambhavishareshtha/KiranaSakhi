import { createContext, useContext, useId, useState, type FormEvent, type ReactNode } from 'react'
import type { Customer, Save, Shop } from './records-api'
import { recordsCopy, type RecordsCopy } from './records-copy'
import type { Language, Section } from './translations'
import './records.css'

type Props = { shop: Shop; language: Language; save: Save }
type Fields = Record<string, string>
const Validation = createContext({ message: recordsCopy.en.validation, announce: (_message: string) => {} })
const fields = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Fields
const quantity = (value: number) => String(value / 1000)
const inputMoney = (value: number) => (value / 100).toFixed(2)
const money = (value: number, language: Language) => new Intl.NumberFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: Number(value % 100 !== 0),
}).format(value / 100)
const labelFor = (customer: Customer) => [customer.name, customer.address || customer.phone, customer.id.slice(0, 8)].filter(Boolean).join(' · ')

function Field({ name, label, type = 'text', value, optional, decimals, max, onChange }: {
  name: string; label: string; type?: string; value?: string; optional?: boolean
  decimals?: 2 | 3; max?: string; onChange?: (value: string) => void
}) {
  const id = useId()
  return <div className="record-field">
    <label htmlFor={id}>{label}</label>
    <input id={id} name={name} type={type} required={!optional} defaultValue={onChange ? undefined : value}
      value={onChange ? value : undefined} inputMode={decimals ? 'decimal' : undefined}
      maxLength={name === 'unit' ? 24 : name === 'phone' ? 30 : name === 'address' ? 300 : 120}
      min={type === 'number' ? 1 : undefined} max={max} pattern={decimals ? `[0-9]{1,7}([.][0-9]{1,${decimals}})?` : undefined}
      onChange={onChange ? (event) => onChange(event.target.value) : undefined}/>
  </div>
}

function Select({ label, name, value, onChange, children }: {
  label: string; name: string; value?: string; onChange?: (value: string) => void; children: ReactNode
}) {
  const id = useId()
  return <div className="record-field"><label htmlFor={id}>{label}</label>
    <select id={id} name={name} value={value} onChange={onChange ? (event) => onChange(event.target.value) : undefined} required>{children}</select>
  </div>
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="surface record-panel"><h2>{title}</h2>{children}</section>
}

function Button({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return <button className={'button ' + (onClick ? 'outline' : 'primary')} type={onClick ? 'button' : 'submit'} onClick={onClick}>{children}</button>
}

function Form({ children, button, submit, reset = true }: {
  children: ReactNode; button: string; submit: (values: Fields, form: HTMLFormElement) => Promise<boolean>; reset?: boolean
}) {
  const { message, announce } = useContext(Validation)
  const [invalid, setInvalid] = useState(false)
  async function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      setInvalid(true)
      announce(message)
      form.querySelector<HTMLElement>(':invalid')?.focus()
      return
    }
    setInvalid(false)
    if (await submit(fields(form), form) && reset) form.reset()
  }
  return <form className="record-form" onSubmit={handle} noValidate>{children}
    {invalid && <p role="alert" className="record-notice record-error">{message}</p>}
    <div><Button>{button}</Button></div>
  </form>
}

function Products({ shop, language, save }: Props) {
  const t = recordsCopy[language]
  const [search, setSearch] = useState('')
  const [choice, setChoice] = useState('')
  const product = shop.products.find(({ id }) => id === choice) ?? shop.products[0]
  const matches = shop.products.filter(({ name }) => name.toLowerCase().includes(search.trim().toLowerCase()))
  return <>
    <div className="record-columns">
      <Panel title={t.addProduct}><Form button={t.addProduct} submit={(data) => save('product', data)}>
        <Field name="name" label={t.name}/><Field name="unit" label={t.unit}/>
        <Field name="stock" label={t.stock} decimals={3}/><Field name="threshold" label={t.threshold} decimals={3}/>
      </Form></Panel>
      <Panel title={t.addPurchase}>{product && <Form button={t.addPurchase} submit={(data) => save('purchase', data)}>
        <Select name="productId" label={t.product} value={product.id} onChange={setChoice}>
          {shop.products.map((item) => <option value={item.id} key={item.id}>{item.name} · {item.unit}</option>)}
        </Select>
        <p className="record-help">{t.unit} · <strong>{product.unit}</strong></p>
        <Field name="quantity" label={t.quantity} decimals={3}/>
      </Form>}</Panel>
    </div>
    <Panel title={t.inventory}>
      <Field name="search" label={t.search} value={search} optional onChange={setSearch}/>
      {matches.length === 0 && <p>{t.noMatches}</p>}
      <ul className="record-list">{matches.map((item) => {
        const status = item.stock === 0 ? 'finished' : item.stock <= item.threshold ? 'low' : 'sufficient'
        return <li key={item.id} className="record-row">
          <div><strong>{item.name}</strong> <span className={'record-badge '+status}>{t[status]}</span>
            <p>{quantity(item.stock)} {item.unit} · {t.threshold} {quantity(item.threshold)} {item.unit}</p>
          </div>
          <Form key={item.stock} button={t.update} reset={false} submit={(data) => save('stock', { ...data, productId: item.id })}>
            <Field name="stock" label={t.stock + ' · ' + item.unit} value={quantity(item.stock)} decimals={3}/>
          </Form>
        </li>
      })}</ul>
    </Panel>
    <Panel title={t.purchases}>
      {!shop.purchases.length && <p>{t.noPurchases}</p>}
      <ul className="record-list">{[...shop.purchases].reverse().map((item) => <li key={item.id} className="record-row">
        <div><strong>{shop.products.find(({ id }) => id === item.productId)?.name}</strong> · {quantity(item.quantity)} {item.unit}
          <p>{item.date} · <span className={'record-badge '+item.status}>{t[item.status]}</span></p></div>
        {item.status === 'pending' && <div className="record-actions">
          <Button onClick={() => void save('receive', { id: item.id }, t.receive + ' · ' + quantity(item.quantity) + ' ' + item.unit + '\n' + t.confirm)}>{t.receive}</Button>
          <Button onClick={() => void save('cancel', { id: item.id })}>{t.cancelPurchase}</Button>
        </div>}
      </li>)}</ul>
    </Panel>
  </>
}

function DeliveryForm({ shop, customer, t, save }: { shop: Shop; customer: Customer; t: RecordsCopy; save: Save }) {
  const [items, setItems] = useState([0])
  const [next, setNext] = useState(1)
  return <Form button={t.addDelivery} submit={async (data) => {
    const ok = await save('delivery', { customerId: customer.id, address: data.address, due: data.due,
      items: items.map((id) => ({ name: data['item'+id], quantity: data['quantity'+id], unit: data['unit'+id] })) })
    if (ok) setItems([0])
    return ok
  }}>
    <Field name="address" label={t.address} value={customer.address}/>
    <Field name="due" label={t.due} type="date" value={shop.today}/>
    <span className="record-legend">{t.items}</span>
    {items.map((id) => <div className="record-item" key={id}>
      <Field name={'item'+id} label={t.itemName}/><Field name={'quantity'+id} label={t.quantity} decimals={3}/><Field name={'unit'+id} label={t.unit}/>
      {items.length > 1 && <Button onClick={() => setItems(items.filter((item) => item !== id))}>{t.removeItem}</Button>}
    </div>)}
    {items.length < 30 && <div><Button onClick={() => { setItems([...items, next]); setNext(next + 1) }}>{t.addItem}</Button></div>}
  </Form>
}

function Customers({ shop, language, save }: Props) {
  const t = recordsCopy[language]
  const [choice, setChoice] = useState('')
  const customer = shop.customers.find(({ id }) => id === choice) ?? shop.customers[0]
  const history = shop.ledger.filter((entry) => entry.customerId === customer?.id)
  const balance = history.reduce((total, entry) => total + (entry.type === 'credit' ? entry.amount : -entry.amount), 0)
  const deliveries = shop.deliveries.filter((entry) => entry.customerId === customer?.id)
  return <>
    <Panel title={t.addCustomer}><Form button={t.addCustomer} submit={(data) => save('customer', data)}>
      <Field name="name" label={t.name}/><Field name="phone" label={t.phone} type="tel" optional/><Field name="address" label={t.addressOptional} optional/>
    </Form></Panel>
    {customer && <Panel title={t.customer}>
      <Select name="customer" label={t.customer} value={customer.id} onChange={setChoice}>
        {shop.customers.map((item) => <option key={item.id} value={item.id}>{labelFor(item)}</option>)}
      </Select>
      <p className="record-help">{t.id} <code>{customer.id}</code></p>
      <div className="record-summary"><span>{t.balance}<strong>{money(balance, language)}</strong></span></div>
      <div className="record-columns" key={customer.id}>
        {(['credit', 'repayment'] as const).map((action) => <div key={action} className="record-inline">
          <h3>{t[action]}</h3>
          <Form button={t[action]} submit={(data) => save(action, { ...data, customerId: customer.id },
            t[action] + ' · ₹' + data.amount + '\n' + labelFor(customer) + '\n' + t.confirm)}>
            <Field name="amount" label={t.amount} decimals={2}/>
          </Form>
        </div>)}
      </div>
      <h3>{t.ledger}</h3>
      {!history.length && <p>{t.noLedger}</p>}
      <ul className="record-list">{[...history].reverse().map((entry) => <li className="record-row" key={entry.id}>
        <span>{entry.date} · {entry.reversalOf ? t.reversal + ' · ' : ''}{t[entry.type]}</span><strong>{entry.type === 'credit' ? '+' : '−'}{money(entry.amount, language)}</strong>
      </li>)}</ul>
    </Panel>}
    {customer && <>
      <Panel title={t.addDelivery}><DeliveryForm key={customer.id} shop={shop} t={t} customer={customer} save={save}/></Panel>
      <Panel title={t.deliveries}>
        {!deliveries.length && <p>{t.noDeliveries}</p>}
        <ul className="record-list">{[...deliveries].reverse().map((item) => <li key={item.id} className="record-row">
          <div><strong>{t.due} · {item.due}</strong> <span className={'record-badge '+item.status}>{t[item.status]}</span>
            <p>{item.address}</p><p>{item.items.map((line) => `${line.name} × ${quantity(line.quantity)} ${line.unit}`).join(' · ')}</p></div>
          {item.status === 'pending' && <Button onClick={() => void save('complete', { id: item.id })}>{t.complete}</Button>}
        </li>)}</ul>
      </Panel>
    </>}
  </>
}

function Employees({ shop, language, save }: Props) {
  const t = recordsCopy[language]
  const [choice, setChoice] = useState('')
  const [month, setMonth] = useState(shop.today.slice(0, 7))
  const employee = shop.employees.find(({ id }) => id === choice) ?? shop.employees[0]
  const attendance = shop.attendance.filter((item) => item.employeeId === employee?.id && item.date.startsWith(month))
  const payments = shop.payments.filter((item) => item.employeeId === employee?.id && item.month === month)
  const terms = shop.salaries.find((item) => item.employeeId === employee?.id && item.month === month) ?? employee
  const paid = payments.reduce((sum, item) => sum + item.amount, 0)
  return <>
    <Panel title={t.addEmployee}><Form button={t.addEmployee} submit={(data) => save('employee', data)}>
      <Field name="name" label={t.name}/><Field name="salary" label={t.salary} decimals={2}/><Field name="dueDay" label={t.dueDay} type="number" max="31"/>
    </Form></Panel>
    {employee && terms && <>
      <Panel title={t.employee}>
        <div className="record-columns">
          <Select name="employee" label={t.employee} value={employee.id} onChange={setChoice}>
            {shop.employees.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.id.slice(0, 8)}</option>)}
          </Select>
          <Field name="month" label={t.month} type="month" value={month} onChange={(value) => { if (value) setMonth(value) }}/>
        </div>
        <p className="record-help">{t.settingsNote}</p>
        <div className="record-summary">
          <span>{t.salaryForMonth}<strong>{money(terms.salary, language)}</strong>{t.dueLabel} {terms.dueDay}</span>
          <span>{t.paid}<strong>{money(paid, language)}</strong></span>
          <span>{t.remaining}<strong>{money(terms.salary - paid, language)}</strong></span>
        </div>
      </Panel>
      <div className="record-columns">
        <Panel title={t.salarySettings}><Form key={employee.id + employee.salary + employee.dueDay} reset={false} button={t.saveSettings}
          submit={(data) => save('settings', { ...data, employeeId: employee.id }, t.saveSettings + ' · ' + employee.name + ' · ₹' + data.salary + '\n' + t.confirm)}>
          <Field name="salary" label={t.salary} value={inputMoney(employee.salary)} decimals={2}/>
          <Field name="dueDay" label={t.dueDay} value={String(employee.dueDay)} type="number" max="31"/>
        </Form></Panel>
        <Panel title={t.payment}><Form key={employee.id + month} button={t.payment} submit={(data) => save('payment',
          { ...data, employeeId: employee.id, month }, t.payment + ' · ' + employee.name + ' · ' + month + ' · ₹' + data.amount + '\n' + t.confirm)}>
          <Field name="amount" label={t.amount} decimals={2}/>
        </Form>
          <h3>{t.paymentHistory}</h3>
          {!payments.length && <p>{t.noPayments}</p>}
          <ul className="record-list">{[...payments].reverse().map((item) => <li className="record-row" key={item.id}>
            <span>{item.date}{item.reversalOf && ' · ' + t.reversal}</span><strong>{money(item.amount, language)}</strong>
          </li>)}</ul>
        </Panel>
      </div>
      <Panel title={t.attendance}>
        <Form key={employee.id} button={t.saveAttendance} reset={false} submit={(data) => save('attendance', { ...data, employeeId: employee.id })}>
          <Field name="date" label={t.date} type="date" value={shop.today} max={shop.today}/>
          <Select name="status" label={t.status}><option value="present">{t.present}</option><option value="absent">{t.absent}</option></Select>
        </Form>
        <h3>{t.attendanceHistory}</h3>
        <p>{t.absences} · <strong>{attendance.filter((item) => item.status === 'absent').length}</strong></p>
        {!attendance.length && <p>{t.noAttendance}</p>}
        <ul className="record-list">{[...attendance].sort((a, b) => b.date.localeCompare(a.date)).map((item) =>
          <li className="record-row" key={item.id}><span>{item.date}</span><strong>{t[item.status]}</strong></li>
        )}</ul>
      </Panel>
    </>}
  </>
}

export function Records({ section, disabled, announce, ...props }: Props & {
  section: Exclude<Section, 'overview'>; disabled: boolean; announce: (message: string) => void
}) {
  const render = { products: Products, customers: Customers, employees: Employees }
  const SectionRecords = render[section]
  return <Validation.Provider value={{ message: recordsCopy[props.language].validation, announce }}>
    <fieldset className="records" disabled={disabled}><SectionRecords {...props}/></fieldset>
  </Validation.Provider>
}

