import { apiService } from './api-service'

const getAll = async () => await apiService.get('/LoginAccount/GetAllLoginAccounts')

const getById = async id => await apiService.get(`/LoginAccount/GetLoginAccountById/${id}`)

const getMyAccount = async () => await apiService.get('/LoginAccount/GetMyAccount')

const create = async model => await apiService.post('/LoginAccount/CreateLoginAccount', model)

const update = async (id, model) => await apiService.put(`/LoginAccount/Update/${id}`, model)

const remove = async id => await apiService.delete(`/LoginAccount/DeleteLoginAccount/${id}`)

const login = async model => await apiService.post('/LoginAccount/Login', model)

const changePassword = async model => await apiService.post('/LoginAccount/ChangePassword', model)

export const loginAccountsApi = {
  getAll,
  getById,
  getMyAccount,
  create,
  update,
  remove,
  login,
  changePassword,
}
