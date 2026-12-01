export default [
  {
    name: 'Ínicio',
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
    name: 'Pacientes',
    icon: 'mdi-account-multiple-outline',
    to: { name: 'patients' },
  },
  {
    name: 'Funcionários',
    icon: 'mdi-account-tie',
    to: { name: 'employees' },
    access: 'institutionAdmin',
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
]
