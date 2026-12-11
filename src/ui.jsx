import { useEffect, useState } from 'react'
import { Alert, Badge, Button, Paper, PasswordInput, TextInput } from '@mantine/core'
import { ArrowDownToLine, ArrowUpRight, CalendarDays, ChevronRight, CircleHelp, CreditCard, Gift, HeartPulse, House, LayoutGrid, LogOut, Menu, Shield, UserRound, UsersRound, X } from 'lucide-react'
import { accounts, repository, units } from './demo'

export const routes = {
  home: { label: 'Painel', icon: House },
  agenda: { label: 'Agenda', icon: CalendarDays },
  finance: { label: 'Financeiro', icon: CreditCard },
  benefits: { label: 'Benefícios', icon: Gift },
  command: { label: 'Comando', icon: Shield },
  profile: { label: 'Meu cadastro', icon: UserRound },
  emergency: { label: 'Emergência', icon: HeartPulse },
}

export function Brand() {
  return <div className="brand"><img src="/brasao-192.png" alt="" width="44" height="44" /><div><strong>LOKAS MC</strong><span>Área da integrante</span></div></div>
}

export function Login({ onSignIn }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    const memberId = repository.signIn(email, password)
    if (memberId) onSignIn(memberId)
    else setError('Confira o e-mail e a senha de demonstração.')
  }

  return <div className="login">
    <div className="login-identity">
      <Brand />
      <div className="login-art"><img src="/brasao-192.png" alt="Brasão Lokas MC" /><p>Lokas MC</p><span>Plataforma integrada</span></div>
      <span className="login-identity-footer">Painel · Agenda · Benefícios</span>
    </div>
    <main className="login-main">
      <div className="login-content">
        <Badge className="demo-badge" variant="light" color="yellow">Demonstração</Badge>
        <h1>Entrar no Lokas MC</h1>
        <p>Acesse sua área de integrante ou de Comando de Divisão.</p>
        <form onSubmit={submit} className="form-stack">
          <TextInput label="E-mail" type="email" autoComplete="username" placeholder="seu@email.com" required value={email} onChange={(event) => setEmail(event.currentTarget.value)} />
          <PasswordInput label="Senha" autoComplete="current-password" placeholder="Digite a senha" required value={password} onChange={(event) => setPassword(event.currentTarget.value)} />
          {error && <Alert color="red" role="alert">{error}</Alert>}
          <Button type="submit" color="dark" size="md">Entrar</Button>
        </form>
        <div className="demo-accounts">
          <strong>Contas para testar</strong>
          {accounts.map((account) => <button key={account.memberId} className="account-option" type="button" onClick={() => { setEmail(account.email); setPassword(account.password); setError('') }}>
            {account.memberId === 'helena' ? <Shield size={17} /> : <UserRound size={17} />}
            <span><b>{account.label}</b><small>{account.email}</small></span><ChevronRight size={16} />
          </button>)}
          <small>Senha de ambas as contas: <b>Lokas123!</b></small>
        </div>
      </div>
    </main>
  </div>
}

export function Shell({ member, page, go, onLogout, onReset, children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [installer, setInstaller] = useState(null)
  const [standalone, setStandalone] = useState(() => window.matchMedia('(display-mode: standalone)').matches || Boolean(navigator.standalone))
  const [showInstallHelp, setShowInstallHelp] = useState(false)
  const command = member.role === 'command'

  useEffect(() => {
    const beforeInstall = (event) => { event.preventDefault(); setInstaller(event) }
    const installed = () => { setInstaller(null); setStandalone(true) }
    window.addEventListener('beforeinstallprompt', beforeInstall)
    window.addEventListener('appinstalled', installed)
    return () => {
      window.removeEventListener('beforeinstallprompt', beforeInstall)
      window.removeEventListener('appinstalled', installed)
    }
  }, [])
  useEffect(() => {
    if (!menuOpen) return
    const escape = (event) => { if (event.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [menuOpen])

  function navigate(destination) {
    go(destination)
    setMenuOpen(false)
  }

  async function install() {
    setMenuOpen(false)
    if (!installer) { setShowInstallHelp(true); return }
    await installer.prompt()
    setInstaller(null)
  }

  function navItem(id) {
    const route = routes[id]
    return <button key={id} type="button" className={page === id ? 'nav-link active' : 'nav-link'} onClick={() => navigate(id)} aria-current={page === id ? 'page' : undefined}>
      <route.icon size={19} strokeWidth={1.8} /><span>{route.label}</span>
    </button>
  }

  return <div className="app-shell">
    {menuOpen && <button onClick={() => setMenuOpen(false)} className="scrim" aria-label="Fechar menu" />}
    <aside id="app-menu" className={menuOpen ? 'sidebar open' : 'sidebar'}>
      <Brand />
      <nav aria-label="Menu principal">
        <span className="nav-label">Plataforma</span>
        {['home', 'agenda', 'finance', 'benefits', ...(command ? ['command'] : [])].map(navItem)}
        <span className="nav-label">Minha conta</span>
        {['profile', 'emergency'].map(navItem)}
      </nav>
      <div className="sidebar-bottom">
        {!standalone && <button className="nav-link" onClick={install}><ArrowDownToLine size={18} /> Instalar app</button>}
        <button className="nav-link" onClick={() => { setMenuOpen(false); onReset() }}><CircleHelp size={18} /> Restaurar demonstração</button>
        <button className="nav-link" onClick={onLogout}><LogOut size={18} /> Sair</button>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="context">
          <button className="icon-button menu-toggle" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} aria-controls="app-menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
          <span className="context-emblem"><Shield size={18} /></span>
          <span><strong>{units[member.unit].name}</strong><small>{units[member.unit].region}</small></span>
        </div>
        <div className="user-context"><span className="top-demo">Demonstração</span><button type="button" className="profile-shortcut" onClick={() => navigate('profile')} aria-label="Abrir meu cadastro"><span className="avatar">{initials(member.name)}</span><span><strong>{member.nickname}</strong><small>{command ? 'Comando de Divisão' : 'Integrante'}</small></span></button></div>
      </header>
      <main className="content" id="conteudo">{children}
        {showInstallHelp && <Alert className="install-info" withCloseButton onClose={() => setShowInstallHelp(false)} color="yellow" title="Instalar Lokas MC" closeButtonLabel="Fechar instruções">No Android ou desktop, procure a opção de instalar no menu do navegador. No iPhone ou iPad, abra no Safari e use Compartilhar → Adicionar à Tela de Início.</Alert>}
      </main>
      <nav className="mobile-nav" aria-label="Atalhos">
        {['home', 'agenda', 'finance', 'benefits'].map(navItem)}
        <button type="button" className={menuOpen ? 'nav-link active' : 'nav-link'} onClick={() => setMenuOpen(!menuOpen)} aria-controls="app-menu" aria-expanded={menuOpen}><Menu size={19} /><span>Mais</span></button>
      </nav>
    </div>
  </div>
}

export function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

export function PageHeader({ title, description, action }) {
  return <div className="page-heading"><div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

export function Panel({ title, action, children, className = '' }) {
  return <Paper component="section" withBorder radius="lg" className={`panel ${className}`}>
    {title && <div className="panel-heading"><h2>{title}</h2>{action}</div>}
    {children}
  </Paper>
}

export function Empty({ text }) {
  return <div className="empty"><LayoutGrid size={24} aria-hidden="true" /><p>{text}</p></div>
}

export function LinkButton({ children, onClick }) {
  return <button onClick={onClick} type="button" className="text-link">{children}<ArrowUpRight size={15} aria-hidden="true" /></button>
}

export function Status({ children }) {
  const tone = { Pago: 'teal', Vencido: 'red', 'Em aberto': 'yellow', Completo: 'teal', Pendente: 'yellow', Resgatado: 'teal' }[children] ?? 'gray'
  return <Badge variant="light" color={tone} className="status">{children}</Badge>
}
