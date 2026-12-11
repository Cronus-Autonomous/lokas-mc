const stateKey = 'lokas-poc-state-v1'
const sessionKey = 'lokas-poc-session-v1'

export const accounts = [
  { memberId: 'marina', email: 'integrante@lokas.demo', password: 'Lokas123!', label: 'Integrante' },
  { memberId: 'helena', email: 'comando@lokas.demo', password: 'Lokas123!', label: 'Comando de Divisão' },
]

export const units = {
  penha: { name: 'Divisão Penha', region: 'Regional Leste · SP', lead: 'helena' },
  santos: { name: 'Divisão Santos', region: 'Regional Litoral · SP', lead: 'iris' },
}

export const categories = ['Ação Social', 'Bonde', 'Pub']

function dayOffset(days) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + days)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function initialState() {
  return {
    members: [
      { id: 'marina', name: 'Marina Duarte', nickname: 'Marina', email: 'integrante@lokas.demo', phone: '(11) 90000-0101', unit: 'penha', role: 'member', function: 'Integrante', emergency: null },
      { id: 'helena', name: 'Helena Reis', nickname: 'Helena', email: 'comando@lokas.demo', phone: '(11) 90000-0102', unit: 'penha', role: 'command', function: 'Responsável da divisão', emergency: { name: 'Beatriz Reis', phone: '(11) 90000-0105', relation: 'Irmã' } },
      { id: 'renata', name: 'Renata Lima', nickname: 'Rê', email: '', phone: '(11) 90000-0103', unit: 'penha', role: 'member', function: 'Ação Social', emergency: { name: 'Célia Lima', phone: '(11) 90000-0106', relation: 'Mãe' } },
      { id: 'lais', name: 'Laís Queiroz', nickname: 'Laís', email: 'lais@lokas.demo', phone: '(11) 90000-0104', unit: 'penha', role: 'member', function: 'Integrante', emergency: { name: 'Patrícia Queiroz', phone: '(11) 90000-0107', relation: 'Irmã' } },
      { id: 'iris', name: 'Íris Campos', nickname: 'Íris', email: 'iris@lokas.demo', phone: '(13) 90000-0101', unit: 'santos', role: 'command', function: 'Responsável da divisão', emergency: null },
    ],
    events: [
      { id: 'bonde-1', title: 'Bonde da Leste', category: 'Bonde', unit: 'penha', date: dayOffset(5), time: '08:00', location: 'Penha, São Paulo · SP', description: 'Encontro no ponto de partida da divisão antes da saída em grupo.', audience: 'division' },
      { id: 'social-1', title: 'Manhã solidária', category: 'Ação Social', unit: 'penha', date: dayOffset(8), time: '10:00', location: 'Zona Leste, São Paulo · SP', description: 'Encontro de organização e entrega das doações arrecadadas pela divisão.', audience: 'club' },
      { id: 'pub-1', title: 'Pub das Lokas', category: 'Pub', unit: 'santos', date: dayOffset(13), time: '19:00', location: 'Santos · SP', description: 'Encontro das integrantes no litoral.', audience: 'club' },
    ],
    charges: [
      { id: 'c1', member: 'marina', label: 'Mensalidade', date: dayOffset(9), value: 65, paid: false },
      { id: 'c2', member: 'marina', label: 'Mensalidade anterior', date: dayOffset(-24), value: 65, paid: true },
      { id: 'c3', member: 'helena', label: 'Mensalidade', date: dayOffset(-4), value: 65, paid: false },
      { id: 'c4', member: 'helena', label: 'Contribuição · Ação Social', date: dayOffset(-17), value: 30, paid: true },
    ],
    redemptions: {},
    audit: [],
  }
}

export const offers = [
  { id: 'route', partner: 'Oficina Rota 18', category: 'Motociclismo', title: 'Revisão da sua moto', value: '15% OFF', area: 'São Paulo', tone: 'amber', description: 'Desconto em mão de obra de revisão preventiva, mediante agendamento.', code: 'DEMO-ROTA15' },
  { id: 'cine', partner: 'Cine Avenida', category: 'Cinema', title: 'Ingressos de cinema', value: 'R$ 22,90', area: 'Online', tone: 'violet', description: 'Ingresso individual para sessões selecionadas do parceiro fictício.', code: 'DEMO-CINE22' },
  { id: 'trip', partner: 'Horizonte Viagens', category: 'Viagens', title: 'Viaje com desconto', value: '12% OFF', area: 'Online', tone: 'teal', description: 'Desconto demonstrativo para reservar experiências e passeios.', code: 'DEMO-VIAJE12' },
  { id: 'safety', partner: 'Rota Segura', category: 'Educação', title: 'Pilotagem defensiva', value: 'Gratuito', area: 'Online', tone: 'slate', description: 'Acesso demonstrativo ao conteúdo introdutório de pilotagem defensiva.', code: 'DEMO-PILOTE' },
]

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export const repository = {
  load: () => read(stateKey) ?? initialState(),
  save: (state) => write(stateKey, state),
  getSession: () => read(sessionKey),
  setSession: (id) => write(sessionKey, id),
  signIn: (email, password) => accounts.find((account) => account.email === email.trim().toLowerCase() && account.password === password)?.memberId,
}

export function visibleEvents(events, member) {
  return events.filter((event) => event.audience === 'club' || event.unit === member.unit).sort((first, second) => (first.date + first.time).localeCompare(second.date + second.time))
}

export function chargeStatus(charge) {
  if (charge.paid) return 'Pago'
  return charge.date < dayOffset(0) ? 'Vencido' : 'Em aberto'
}

export function formatDate(date, options = { day: '2-digit', month: 'short' }) {
  return new Intl.DateTimeFormat('pt-BR', options).format(new Date(date + 'T12:00:00'))
}

export const money = (amount) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount)
