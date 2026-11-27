import { apiService } from './api-service'

const getSummary = async () => await apiService.get('/Maintenance/Summary')

const deleteAllPatients = async () => await apiService.delete('/Maintenance/DeleteAllPatients')

const resetSystemData = async () => await apiService.delete('/Maintenance/ResetSystemData')

export const maintenanceApi = {
  getSummary,
  deleteAllPatients,
  resetSystemData,
}
