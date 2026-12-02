// Funcionário inativo (saiu da instituição) continua no histórico, mas não pode ser escolhido em registros novos.
export const isActiveEmployee = employee => employee?.active !== false

// Props de item do Vuetify (usar com item-props="props"): o inativo aparece desabilitado, com o aviso "Inativo".
export const employeeItemProps = employee => isActiveEmployee(employee) ? {} : { disabled: true, subtitle: 'Inativo' }
