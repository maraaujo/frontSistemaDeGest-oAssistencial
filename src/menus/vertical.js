export default [
  { heading: 'Menus' },
  {
    name: 'Inicio',
    icon: 'mdi-home-outline',
    to: { name: 'home' },
  },
  {
    name: 'Dashboard',
    icon: 'mdi-view-dashboard-outline',
    to: { name: 'dashboard' },
  },
  {
    name: 'Próximos medicamentos',
    icon: 'mdi-clock-alert-outline',
    to: { name: 'patient-reminders' },
  },
  
  {
    name: 'Administração de medicamentos',
    icon: 'mdi-clock-outline',
    to: { name: 'patient-medicines' },  
  },
  {
    name: 'Agendamentos',
    icon: 'mdi-calendar-clock-outline',
    to: { name: 'appointments' },
  },
  {
    name: 'Paciente',
    icon: 'mdi-account-multiple-outline',
    to: { name: 'patients' },
  },
  {
    name: 'Medicamentos',
    icon: 'mdi-pill',
    to: { name: 'medicamentos' },
  },
  {
    name: 'Condições clínicas',
    icon: 'mdi-medical-bag',
    to: { name: 'condicoes-clinicas' },
  },
  {
    name: 'Departamentos',
    icon: 'mdi-office-building-outline',
    to: { name: 'departamentos' },
    access: 'institutionAdmin',
  },
  {
    name: 'Funcionários',
    icon: 'mdi-account-tie',
    to: { name: 'employees' },
    access: 'institutionAdmin',
  },
  {
    name: 'Histórico de medicação',
    icon: 'mdi-history',
    to: { name: 'administered-medicines-history' },
  },
  {
    name: 'Relatório do dia',
    icon: 'mdi-clipboard-text-clock-outline',
    to: { name: 'daily-medication-report' },
  },
  {
    name: 'Assistente Interno',
    icon: 'mdi-robot-outline',
    to: { name: 'internal-agent' },
  },
  { heading: 'Administração' },
  {
    name: 'Painel Administrativo',
    icon: 'mdi-view-dashboard-variant-outline',
    to: { name: 'admin-overview' },
    access: 'platformAdmin',
  },
  {
    name: 'Contas de acesso',
    icon: 'mdi-account-key-outline',
    to: { name: 'admin-accounts' },
    access: 'institutionAdmin',
  },

  {
    name: 'Logs de auditoria',
    icon: 'mdi-text-box-search-outline',
    to: { name: 'admin-logs' },
    access: 'platformAdmin',
  },
]
