import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Alert, Button, Group, MantineProvider, Modal, createTheme } from '@mantine/core'
import { CircleCheck } from 'lucide-react'
import '@mantine/core/styles.css'
import './styles.css'
import { initialState, repository } from './demo'
import { Login, Shell } from './ui'
import { Account, Agenda, Benefits, Command, Dashboard, Finance } from './screens'

const theme = createTheme({ fontFamily: 'Inter, system-ui, sans-serif', defaultRadius: 'md', primaryColor: 'dark' })
const defaultPage = { id: 'home', options: {} }

function App() {
  const [state, setState] = useState(repository.load)
  const [memberId, setMemberId] = useState(repository.getSession)
  const [page, setPage] = useState(defaultPage)
  const [feedback, setFeedback] = useState(null)
  const [resetting, setResetting] = useState(false)
  const member = state.members.find((item) => item.id === memberId)

  useEffect(() => {
    if (!feedback) return
    const timeout = setTimeout(() => setFeedback(null), 4500)
    return () => clearTimeout(timeout)
  }, [feedback])

  function go(id, options = {}) {
    const permitted = id !== 'command' || member?.role === 'command'
    setPage(permitted ? { id, options } : defaultPage)
    if (id !== page.id) window.scrollTo({ top: 0 })
  }

  function signIn(id) {
    repository.setSession(id)
    setMemberId(id)
    setPage(defaultPage)
    window.scrollTo({ top: 0 })
  }

  function signOut() {
    repository.setSession(null)
    setMemberId(null)
    setPage(defaultPage)
    setFeedback(null)
    window.scrollTo({ top: 0 })
  }

  function commit(next, message) {
    const stored = repository.save(next)
    setState(next)
    setFeedback(stored ? { message } : { message: 'Alteração aplicada nesta sessão. O armazenamento do navegador está indisponível.', warning: true })
  }

  function audit(action) {
    return { id: crypto.randomUUID(), unit: member.unit, action, by: member.name, at: new Date().toISOString() }
  }

  function saveProfile(patch, action) {
    const members = state.members.map((item) => item.id === member.id ? { ...item, ...patch } : item)
    commit({ ...state, members, audit: [audit(action), ...state.audit] }, action)
  }

  function publish(event) {
    if (member.role !== 'command' || event.unit !== member.unit) return
    commit({ ...state, events: [...state.events, event], audit: [audit(`Evento publicado: ${event.title}`), ...state.audit] }, 'Evento publicado na agenda.')
  }

  function redeem(offerId) {
    const redemptions = state.redemptions[member.id] ?? []
    if (redemptions.includes(offerId)) return
    commit({ ...state, redemptions: { ...state.redemptions, [member.id]: [...redemptions, offerId] } }, 'Benefício resgatado na demonstração.')
  }

  if (!member) return <Login onSignIn={signIn} />

  const screens = {
    home: <Dashboard member={member} state={state} go={go} />,
    command: member.role === 'command' && <Command member={member} state={state} filter={page.options.filter} go={go} />,
    agenda: <Agenda member={member} state={state} selectedId={page.options.eventId} publish={publish} />,
    finance: <Finance member={member} state={state} />,
    benefits: <Benefits member={member} state={state} redeem={redeem} />,
    profile: <Account key="profile" member={member} save={saveProfile} />,
    emergency: <Account key="emergency" member={member} emergency save={saveProfile} />,
  }

  return <Shell member={member} page={page.id} go={go} onLogout={signOut} onReset={() => setResetting(true)}>
    {screens[page.id] || screens.home}
    {feedback && <Alert className="toast" color={feedback.warning ? 'yellow' : 'teal'} icon={!feedback.warning && <CircleCheck size={18} />} withCloseButton closeButtonLabel="Fechar aviso" onClose={() => setFeedback(null)} role="status">{feedback.message}</Alert>}
    <Modal opened={resetting} onClose={() => setResetting(false)} title="Restaurar demonstração" centered>
      <p className="modal-copy">As alterações salvas neste navegador serão substituídas pelos dados iniciais da POC.</p>
      <Group justify="flex-end" mt="md">
        <Button variant="default" onClick={() => setResetting(false)}>Cancelar</Button>
        <Button color="dark" onClick={() => { setResetting(false); setPage(defaultPage); commit(initialState(), 'Dados de demonstração restaurados.') }}>Restaurar</Button>
      </Group>
    </Modal>
  </Shell>
}

createRoot(document.getElementById('root')).render(<MantineProvider theme={theme}><App /></MantineProvider>)
