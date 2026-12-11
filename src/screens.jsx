import { useState } from 'react'
import { Alert, Badge, Button, Modal, Select, Textarea, TextInput } from '@mantine/core'
import { Activity, ArrowUpRight, CalendarDays, ChevronRight, Clock3, CreditCard, Film, Gift, GraduationCap, HeartPulse, MapPin, Plus, Search, Shield, Ticket, UserRound, UsersRound, Wrench, Plane } from 'lucide-react'
import { categories, chargeStatus, formatDate, money, offers, units, visibleEvents } from './demo'
import { Empty, initials, LinkButton, PageHeader, Panel, Status } from './ui'

const longDate = { day: '2-digit', month: 'long', year: 'numeric' }
const offerIcons = [Wrench, Film, Plane, GraduationCap]

function EventRow({ item, action }) {
  return <button type="button" className="record event-row" onClick={action}>
    <span className="date-tile"><b>{formatDate(item.date, { day: '2-digit' })}</b><small>{formatDate(item.date, { month: 'short' }).replace('.', '')}</small></span>
    <span className="record-text"><strong>{item.title}</strong><small>{item.category} · {units[item.unit].name} · {item.time}</small></span>
    <ChevronRight size={17} />
  </button>
}

export function Dashboard({ member, state, go }) {
  const command = member.role === 'command'
  const inUnit = state.members.filter((item) => item.unit === member.unit)
  const noEmergency = inUnit.filter((item) => !item.emergency).length
  const noEmail = inUnit.filter((item) => !item.email).length
  const events = visibleEvents(state.events, member).filter((event) => new Date(event.date + 'T23:59:59') >= new Date())
  const charges = state.charges.filter((charge) => charge.member === member.id && !charge.paid)
  const metrics = [
    { label: command ? 'Integrantes na divisão' : 'Contato de emergência', value: command ? inUnit.length : member.emergency ? 'Completo' : 'Pendente', description: command ? units[member.unit].name : member.emergency ? 'Contato cadastrado' : 'Complete seu cadastro', icon: command ? UsersRound : HeartPulse, page: command ? 'command' : 'emergency', color: 'amber' },
    { label: 'Cobranças em aberto', value: money(charges.reduce((total, item) => total + item.value, 0)), description: charges.some((item) => chargeStatus(item) === 'Vencido') ? 'Há cobrança vencida' : 'Meus pagamentos', icon: CreditCard, page: 'finance', color: 'slate' },
    { label: 'Próximos eventos', value: events.length, description: 'Ação Social, Bonde e Pub', icon: CalendarDays, page: 'agenda', color: 'teal' },
    { label: 'Benefícios disponíveis', value: offers.length, description: 'Clube de vantagens', icon: Gift, page: 'benefits', color: 'violet' },
  ]

  return <>
    <section className="welcome">
      <div className="welcome-content"><span className="hero-context"><span /> {units[member.unit].name} <i>·</i> {command ? 'Comando de Divisão' : 'Integrante'}</span>
        <h1>Olá, {member.nickname}.</h1>
        <p>{command ? 'Acompanhe as pendências da sua divisão e organize a agenda.' : 'Acompanhe sua agenda, seus pagamentos e as vantagens de fazer parte do Lokas MC.'}</p>
        <Button className="gold-button" variant="filled" rightSection={<ArrowUpRight size={17} />} onClick={() => go(command ? 'command' : 'agenda')}>{command ? 'Abrir Comando' : 'Ver agenda'}</Button>
      </div>
      <img className="hero-crest" src="/brasao-192.png" alt="" />
    </section>
    <div className="metrics">{metrics.map(({ label, value, description, icon: Icon, page, color }) =>
      <button type="button" className="metric" key={label} onClick={() => go(page)}>
        <span className={`icon-tile ${color}`}><Icon size={19} strokeWidth={1.8} /></span><ChevronRight className="metric-chevron" size={16} />
        <span className="metric-label">{label}</span><strong>{value}</strong><small>{description}</small>
      </button>)}</div>
    <div className="dashboard-grid">
      <Panel title="Para você fazer">
        {command && <>
          <button type="button" className="record" onClick={() => go('command', { filter: 'emergency' })}><span className="icon-tile amber"><HeartPulse size={18} /></span><span className="record-text"><strong>Contatos de emergência</strong><small>{noEmergency} {noEmergency === 1 ? 'integrante sem contato' : 'integrantes sem contato'}</small></span><ChevronRight size={17} /></button>
          <button type="button" className="record" onClick={() => go('command', { filter: 'email' })}><span className="icon-tile slate"><UserRound size={18} /></span><span className="record-text"><strong>E-mails de acesso</strong><small>{noEmail} {noEmail === 1 ? 'integrante sem e-mail' : 'integrantes sem e-mail'}</small></span><ChevronRight size={17} /></button>
        </>}
        {!member.emergency && <button type="button" className="record" onClick={() => go('emergency')}><span className="icon-tile amber"><HeartPulse size={18} /></span><span className="record-text"><strong>Preencha seu contato de emergência</strong><small>Dados da sua ficha de integrante</small></span><ChevronRight size={17} /></button>}
        {charges.length > 0 && <button type="button" className="record" onClick={() => go('finance')}><span className="icon-tile slate"><CreditCard size={18} /></span><span className="record-text"><strong>{charges.some((item) => chargeStatus(item) === 'Vencido') ? 'Consulte seus pagamentos vencidos' : 'Consulte sua próxima mensalidade'}</strong><small>Veja o vencimento e o boleto demonstrativo</small></span><ChevronRight size={17} /></button>}
        {!command && member.emergency && charges.length === 0 && <Empty text="Você está em dia com as pendências." />}
      </Panel>
      <Panel title="Na agenda" action={<LinkButton onClick={() => go('agenda')}>Ver agenda</LinkButton>}>
        {events.slice(0, 3).map((item) => <EventRow key={item.id} item={item} action={() => go('agenda', { eventId: item.id })} />)}
        {!events.length && <Empty text="Nenhum evento próximo." />}
      </Panel>
    </div>
  </>
}

export function Command({ member, state, filter, go }) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [tab, setTab] = useState('members')
  const inUnit = state.members.filter((item) => item.unit === member.unit)
  const totals = [
    { id: 'all', label: 'Integrantes', value: inUnit.length },
    { id: 'emergency', label: 'Sem emergência', value: inUnit.filter((item) => !item.emergency).length },
    { id: 'email', label: 'Sem e-mail', value: inUnit.filter((item) => !item.email).length },
  ]
  const filtered = inUnit.filter((item) => {
    const matches = `${item.name} ${item.nickname} ${item.function}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR').trim())
    return matches && (filter === 'emergency' ? !item.emergency : filter === 'email' ? !item.email : true)
  })
  const logs = state.audit.filter((item) => item.unit === member.unit)

  return <>
    <PageHeader title="Comando de Divisão" description={`${units[member.unit].name} · ${units[member.unit].region}`} />
    <div className="command-summary">
      <div className="unit-card"><span className="icon-tile amber"><Shield size={22} /></span><div><strong>{units[member.unit].name}</strong><small>Responsável: {state.members.find((item) => item.id === units[member.unit].lead)?.name}</small></div></div>
      {totals.map((item) => <button type="button" key={item.id} className={`command-stat ${(filter || 'all') === item.id ? 'selected' : ''}`} aria-pressed={(filter || 'all') === item.id} onClick={() => { setTab('members'); go('command', { filter: item.id }) }}><b>{item.value}</b><span>{item.label}</span></button>)}
    </div>
    <div className="filters" aria-label="Visão do Comando">
      {[['members', 'Integrantes'], ['history', 'Histórico']].map(([id, label]) => <button type="button" key={id} aria-pressed={tab === id} className={`pill ${tab === id ? 'selected' : ''}`} onClick={() => setTab(id)}>{label}</button>)}
    </div>
    {tab === 'members' ? <Panel title="Integrantes da divisão" action={<TextInput aria-label="Buscar integrante" placeholder="Buscar integrante" leftSection={<Search size={16} />} value={search} onChange={(event) => setSearch(event.currentTarget.value)} />}>
      {filtered.map((item) => <button className="record" type="button" key={item.id} onClick={() => setSelected(item.id)}><span className="avatar light">{initials(item.name)}</span><span className="record-text"><strong>{item.name}</strong><small>{item.function}</small></span><Status>{item.email && item.emergency ? 'Completo' : 'Pendente'}</Status><ChevronRight size={17} /></button>)}
      {!filtered.length && <Empty text="Nenhuma integrante encontrada para este filtro." />}
    </Panel> : <Panel title="Histórico da divisão">
      {logs.map((item) => <div className="record" key={item.id}><span className="icon-tile slate"><Activity size={18} /></span><span className="record-text"><strong>{item.action}</strong><small>{item.by} · {new Date(item.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small></span></div>)}
      {!logs.length && <Empty text="As alterações no cadastro e na agenda aparecem aqui." />}
    </Panel>}
    <Modal opened={Boolean(selected)} onClose={() => setSelected(null)} title="Ficha da integrante" centered>
      {inUnit.filter((item) => item.id === selected).map((item) => <div key={item.id} className="detail-stack"><h2>{item.name}</h2><p>{item.function} · {units[item.unit].name}</p><dl className="detail-list"><dt>E-mail de acesso</dt><dd>{item.email || 'Pendente'}</dd><dt>Contato de emergência</dt><dd>{item.emergency ? 'Cadastrado' : 'Pendente'}</dd></dl></div>)}
    </Modal>
  </>
}

export function Agenda({ member, state, selectedId, publish }) {
  const [filter, setFilter] = useState('Todos')
  const [search, setSearch] = useState('')
  const [details, setDetails] = useState(selectedId)
  const [editing, setEditing] = useState(false)
  const all = visibleEvents(state.events, member)
  const display = all.filter((item) => (filter === 'Todos' || item.category === filter) && `${item.title} ${item.location} ${units[item.unit].name}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR').trim()))
  const item = all.find((event) => event.id === details)
  function submit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    if (![form.title, form.location, form.description].every((value) => value.trim())) return
    publish({ ...form, title: form.title.trim(), location: form.location.trim(), description: form.description.trim(), id: crypto.randomUUID(), unit: member.unit })
    setEditing(false)
    setFilter('Todos')
    setSearch('')
  }

  return <>
    <PageHeader title="Agenda" description="Ações sociais, bondes e encontros do clube." action={member.role === 'command' && <Button color="dark" leftSection={<Plus size={18} />} onClick={() => setEditing(true)}>Novo evento</Button>} />
    <div className="toolbar"><div className="filters" aria-label="Categoria dos eventos">{['Todos', ...categories].map((name) => <button className={`pill ${name === filter ? 'selected' : ''}`} type="button" key={name} onClick={() => setFilter(name)} aria-pressed={name === filter}>{name}</button>)}</div>
      <TextInput placeholder="Buscar evento" aria-label="Buscar evento" leftSection={<Search size={17} />} value={search} onChange={(event) => setSearch(event.currentTarget.value)} />
    </div>
    <Panel title="Eventos">{display.map((event) => <EventRow key={event.id} item={event} action={() => setDetails(event.id)} />)}{!display.length && <Empty text="Nenhum evento encontrado." />}</Panel>
    <Modal opened={Boolean(item)} onClose={() => setDetails(null)} title="Detalhes do evento" centered>
      {item && <div className="detail-stack"><Badge color="yellow" variant="light">{item.category}</Badge><h2>{item.title}</h2><p>{item.description}</p><div className="detail-line"><Clock3 size={18} />{formatDate(item.date, longDate)} · {item.time}</div><div className="detail-line"><MapPin size={18} />{item.location}</div><div className="detail-line"><Shield size={18} />{units[item.unit].name}</div></div>}
    </Modal>
    <Modal opened={editing} onClose={() => setEditing(false)} title="Publicar evento" centered>
      <form onSubmit={submit} className="form-stack">
        <TextInput name="title" label="Nome do evento" required maxLength={90} />
        <Select name="category" data={categories} defaultValue="Bonde" allowDeselect={false} label="Categoria" required />
        <div className="form-grid"><TextInput name="date" type="date" label="Data" required /><TextInput name="time" type="time" label="Horário" required /></div>
        <TextInput name="location" label="Local" required maxLength={120} />
        <Textarea name="description" label="Descrição" required maxLength={500} />
        <Select name="audience" label="Visibilidade" data={[{ value: 'division', label: 'Minha divisão' }, { value: 'club', label: 'Todo o clube' }]} defaultValue="division" allowDeselect={false} required />
        <Button type="submit" color="dark">Publicar evento</Button>
      </form>
    </Modal>
  </>
}

export function Finance({ member, state }) {
  const [filter, setFilter] = useState('Todos')
  const [openedId, setOpenedId] = useState(null)
  const [showBoleto, setShowBoleto] = useState(false)
  const mine = state.charges.filter((charge) => charge.member === member.id)
  const opened = mine.find((charge) => charge.id === openedId)
  const due = mine.filter((charge) => !charge.paid)
  const rows = mine.filter((charge) => filter === 'Todos' || (filter === 'Histórico' ? charge.paid : filter === 'A vencer' ? chargeStatus(charge) === 'Em aberto' : chargeStatus(charge) === 'Vencido'))
  return <>
    <PageHeader title="Financeiro" description="Consulte suas mensalidades e outros pagamentos." />
    <div className="finance-total"><span className="icon-tile amber"><CreditCard size={23} /></span><span><small>Total em aberto</small><strong>{money(due.reduce((total, charge) => total + charge.value, 0))}</strong></span><span className="finance-due">{due.length} {due.length === 1 ? 'cobrança pendente' : 'cobranças pendentes'}</span></div>
    <div className="filters" aria-label="Situação da cobrança">{['Todos', 'A vencer', 'Vencidos', 'Histórico'].map((label) => <button className={`pill ${label === filter ? 'selected' : ''}`} type="button" key={label} onClick={() => setFilter(label)} aria-pressed={label === filter}>{label}</button>)}</div>
    <Panel title="Meus pagamentos">
      {rows.map((charge) => <button key={charge.id} type="button" className="record" onClick={() => { setOpenedId(charge.id); setShowBoleto(false) }}><span className="icon-tile slate"><CreditCard size={18} /></span><span className="record-text"><strong>{charge.label}</strong><small>Vencimento · {formatDate(charge.date, longDate)}</small></span><span className="charge-summary"><strong>{money(charge.value)}</strong><Status>{chargeStatus(charge)}</Status></span><ChevronRight size={17} /></button>)}
      {!rows.length && <Empty text="Nenhum pagamento nesta visão." />}
    </Panel>
    <Modal opened={Boolean(opened)} onClose={() => setOpenedId(null)} title="Detalhes da cobrança" centered>
      {opened && <div className="detail-stack"><Status>{chargeStatus(opened)}</Status><h2>{opened.label}</h2><dl className="detail-list"><dt>Vencimento</dt><dd>{formatDate(opened.date, longDate)}</dd><dt>Valor</dt><dd>{money(opened.value)}</dd></dl>
        {!opened.paid && !showBoleto && <Button color="dark" onClick={() => setShowBoleto(true)}>Consultar boleto fictício</Button>}
        {showBoleto && <Alert title="Boleto de demonstração" color="yellow">Referência {opened.id.toUpperCase()} · {money(opened.value)}. Este exemplo é apenas visual e não pode ser pago.</Alert>}
      </div>}
    </Modal>
  </>
}

export function Benefits({ state, member, redeem }) {
  const [category, setCategory] = useState('Todas')
  const [search, setSearch] = useState('')
  const [area, setArea] = useState('Todas')
  const [selected, setSelected] = useState(null)
  const redeemed = state.redemptions[member.id] ?? []
  const matching = offers.filter((item) => (category === 'Todas' || item.category === category) && (area === 'Todas' || item.area === area)
    && `${item.title} ${item.partner}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR').trim()))

  return <>
    <PageHeader title="Benefícios" description="Explore as ofertas do clube de vantagens." />
    <section className="benefit-feature"><div><span>Em destaque</span><h2>Revisão da sua moto</h2><p>15% de desconto na Oficina Rota 18.</p><Button className="gold-button" onClick={() => setSelected(offers[0])}>Ver oferta</Button></div><Wrench size={105} strokeWidth={0.7} aria-hidden="true" /></section>
    <div className="toolbar benefit-tools"><TextInput placeholder="Buscar benefício ou parceiro" aria-label="Buscar benefício" leftSection={<Search size={18} />} value={search} onChange={(event) => setSearch(event.currentTarget.value)} /><Select aria-label="Localidade" value={area} onChange={setArea} data={['Todas', 'São Paulo', 'Online']} allowDeselect={false} /></div>
    <div className="filters" aria-label="Categoria da oferta">{['Todas', ...offers.map((offer) => offer.category)].map((label) => <button className={`pill ${label === category ? 'selected' : ''}`} aria-pressed={label === category} type="button" key={label} onClick={() => setCategory(label)}>{label}</button>)}</div>
    <div className="offer-grid">{matching.map((offer) => {
      const Icon = offerIcons[offers.indexOf(offer)]
      return <button type="button" key={offer.id} className="offer" onClick={() => setSelected(offer)}><span className={`offer-image ${offer.tone}`}><Icon size={44} strokeWidth={1.5} /></span><span className="offer-body"><small>{offer.partner} · {offer.area}</small><strong>{offer.title}</strong><span className="offer-value">{offer.value}{redeemed.includes(offer.id) && <Status>Resgatado</Status>}<ChevronRight size={17} /></span></span></button>
    })}</div>
    {!matching.length && <Panel><Empty text="Nenhum benefício encontrado." /></Panel>}
    <Modal opened={Boolean(selected)} onClose={() => setSelected(null)} title="Detalhe do benefício" centered>
      {selected && <div className="detail-stack"><Badge variant="light" color="yellow">{selected.value}</Badge><h2>{selected.title}</h2><p>{selected.partner} · {selected.area}</p><p>{selected.description}</p>
        {redeemed.includes(selected.id) ? <Alert title="Cupom fictício resgatado" icon={<Ticket size={18} />} color="teal">{selected.code}</Alert> : <Button color="dark" onClick={() => redeem(selected.id)}>Simular resgate</Button>}
      </div>}
    </Modal>
  </>
}

export function Account({ member, emergency, save }) {
  const contact = member.emergency
  const [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(Array.from(new FormData(event.currentTarget), ([key, value]) => [key, value.trim()]))
    if (Object.values(values).some((value) => !value)) { setError('Preencha todos os campos.'); return }
    if (values.phone.replace(/\D/g, '').length < 10) { setError('Informe um telefone com DDD.'); return }
    setError('')
    save(emergency ? { emergency: values } : values, emergency ? 'Contato de emergência atualizado' : 'Cadastro atualizado')
  }

  return <>
    <PageHeader title={emergency ? 'Emergência' : 'Meu cadastro'} description={emergency ? 'Mantenha atualizado o contato que pode ser acionado se você precisar.' : 'Consulte seu vínculo e atualize seus dados pessoais.'} />
    <Panel title={emergency ? 'Contato de emergência' : 'Dados pessoais'} className="account-panel" action={emergency && <Status>{contact ? 'Completo' : 'Pendente'}</Status>}>
      <form onSubmit={submit} className="form-stack account-form">
        {emergency ? <>
          <TextInput label="Nome do contato" name="name" defaultValue={contact?.name} maxLength={100} required />
          <TextInput label="Telefone com DDD" name="phone" type="tel" placeholder="(11) 90000-0000" defaultValue={contact?.phone} maxLength={24} required />
          <TextInput label="Relação com você" name="relation" placeholder="Ex.: irmã, mãe ou amiga" defaultValue={contact?.relation} maxLength={70} required />
        </> : <>
          <div className="profile-banner"><span className="avatar light">{initials(member.name)}</span><div><strong>{member.name}</strong><small>{units[member.unit].name} · {member.function}</small></div></div>
          <TextInput label="Nome completo" name="name" defaultValue={member.name} maxLength={100} required />
          <TextInput label="Como você quer ser chamada" name="nickname" defaultValue={member.nickname} maxLength={45} required />
          <TextInput label="Telefone" name="phone" type="tel" defaultValue={member.phone} maxLength={24} required />
          <TextInput label="E-mail de acesso" type="email" value={member.email} readOnly />
        </>}
        {error && <Alert color="red" role="alert">{error}</Alert>}
        <Button color="dark" type="submit">Salvar {emergency ? 'contato' : 'alterações'}</Button>
      </form>
    </Panel>
  </>
}
