<template>
  <VRow>
    <VCol cols="12">
      <VCard>
        <VCardTitle class="d-flex align-center gap-3 pa-6">
          <VAvatar color="primary" variant="tonal">
            <VIcon icon="mdi-pill" />
          </VAvatar>

          <div>
            <div class="text-h5 font-weight-bold">
              Editar prescrição de medicamento
            </div>

            <div class="text-body-2 text-medium-emphasis">
              Atualize o medicamento vinculado à condição clínica de um acolhido.
            </div>
          </div>
        </VCardTitle>

        <VDivider />

        <VCardText class="pa-6">
          <VAlert
            v-if="loadError"
            type="warning"
            variant="tonal"
            class="mb-6"
          >
            {{ loadError }}
          </VAlert>

          <VForm ref="formRef" @submit.prevent="submit">
            <VRow>
              <VCol cols="12" md="4">
                <VSelect
                  v-model="model.patientId"
                  label="Acolhido"
                  :items="patientOptions"
                  item-title="title"
                  item-value="id"
                  :loading="loading"
                  :rules="requiredRules"
                  clearable
                  @update:model-value="onPatientSelected"
                />
              </VCol>

              <VCol cols="12" md="4">
                <VSelect
                  v-model="model.patientClinicalConditionId"
                  label="Condição clínica"
                  :items="patientConditionOptions"
                  item-title="title"
                  item-value="id"
                  :loading="loadingConditions"
                  :disabled="!model.patientId"
                  :rules="requiredRules"
                  clearable
                />
              </VCol>

              <VCol cols="12" md="4">
                <VSelect
                  v-model="model.medicineId"
                  label="Medicamento"
                  :items="medicineOptions"
                  item-title="title"
                  item-value="id"
                  :loading="loading"
                  :rules="requiredRules"
                  clearable
                />
              </VCol>

              <VCol cols="12" md="4">
                <VSelect
                  v-model="model.responsibleEmployeeId"
                  label="Responsável"
                  :items="employeeOptions"
                  item-title="title"
                  item-value="id"
                  :loading="loading"
                  :rules="requiredRules"
                  clearable
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="model.prescribedDosage"
                  label="Dosagem prescrita"
                  placeholder="Ex.: 1 comprimido"
                  :rules="requiredRules"
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="model.frequency"
                  label="Frequência"
                  placeholder="Ex.: A cada 8 horas"
                  :rules="requiredRules"
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="model.administrationTime"
                  label="Horário de administração"
                  type="time"
                  :rules="requiredRules"
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="model.startDate"
                  label="Data inicial"
                  type="date"
                  :rules="requiredRules"
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="model.endDate"
                  label="Data final"
                  type="date"
                  :rules="endDateRules"
                />
              </VCol>

              <VCol cols="12">
                <VTextarea
                  v-model="model.observations"
                  label="Observações"
                  placeholder="Informações adicionais sobre a prescrição"
                  rows="3"
                  auto-grow
                />
              </VCol>

              <VCol cols="12">
                <div class="d-flex justify-end gap-3">
                  <VBtn
                    variant="outlined"
                    color="secondary"
                    :disabled="saving"
                    @click="router.push({ name: 'patient-medicines' })"
                  >
                    Cancelar
                  </VBtn>

                  <VBtn
                    type="submit"
                    color="primary"
                    prepend-icon="mdi-content-save"
                    :loading="saving"
                    :disabled="loading"
                  >
                    Salvar alterações
                  </VBtn>
                </div>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>

<script setup>
import { employeesApi } from '@/api/employees-api'
import { medicinePatientClinicalConditionsApi } from '@/api/medicine-patient-clinical-conditions-api'
import { medicinesApi } from '@/api/medicines-api'
import { patientClinicalConditionsApi } from '@/api/patient-clinical-conditions-api'
import { patientsApi } from '@/api/patients-api'
import { ensureSuccessfulResponse } from '@/utils/apiResponse'
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import 'vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css'
import { toast } from 'vue3-toastify'

const router = useRouter()
const route = useRoute()

const formRef = ref()
const saving = ref(false)
const loading = ref(false)
const loadingConditions = ref(false)
const loadError = ref('')

const medicineOptions = ref([])
const patientOptions = ref([])
const patientConditionOptions = ref([])
const employeeOptions = ref([])

const model = reactive({
  id: null,
  patientId: null,
  medicineId: null,
  patientClinicalConditionId: null,
  prescribedDosage: '',
  frequency: '',
  administrationTime: '',
  responsibleEmployeeId: null,
  startDate: '',
  endDate: '',
  observations: '',
})

const requiredRules = [
  value => value !== null && value !== undefined && value !== '' || 'Campo obrigatório',
]

// Regra do campo data final: se preenchida, não pode ser anterior à data inicial.
const endDateRules = [
  value => !model.startDate || !value || new Date(value) >= new Date(model.startDate)
    || 'A data final deve ser igual ou posterior à data inicial',
]

/**
 * Converte uma data (Date ou texto) para "aaaa-mm-dd" no fuso local, formato
 * usado pelo input de data; vazio vira ''.
 */
const toDateOnly = value => {
  if (!value) return ''

  const date = value instanceof Date ? value : new Date(value)
  const offset = date.getTimezoneOffset() * 60_000

  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

/**
 * Converte um horário para "HH:mm" (formato do input de hora): se for texto, corta
 * os 5 primeiros caracteres; se for data, extrai a hora no fuso local.
 */
const toTimeInput = value => {
  if (!value) return ''

  if (typeof value === 'string')
    return value.slice(0, 5)

  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60_000

  return new Date(date.getTime() - offset).toISOString().slice(11, 16)
}

/**
 * Extrai uma lista da resposta da API tentando os formatos possíveis: array direto,
 * `data.data`, propriedades como `items`/`patients`/`medicines`/`employees` ou `$values`.
 * Retorna [] se nada for encontrado.
 */
const extractList = response => {
  const data = response?.data
  const nestedData = data?.data

  const list =
    Array.isArray(data)
      ? data
      : Array.isArray(nestedData)
        ? nestedData
        : nestedData?.items
          ?? nestedData?.patientClinicalConditions
          ?? nestedData?.patients
          ?? nestedData?.medicines
          ?? nestedData?.employees
          ?? data?.$values
          ?? []

  if (Array.isArray(list))
    return list

  return list?.$values ?? []
}

/**
 * Define o texto exibido para uma condição clínica do acolhido, usando o primeiro
 * nome/descrição disponível ou "Condição #id" como último recurso.
 */
const getConditionTitle = item => {
  // Na lista por acolhido, a API devolve o nome da condição direto no campo `clinicalCondition` (texto).
  if (typeof item.clinicalCondition === 'string' && item.clinicalCondition)
    return item.clinicalCondition

  return item.clinicalConditionName
    ?? item.clinicalCondition?.name
    ?? item.clinicalCondition?.description
    ?? item.name
    ?? item.description
    ?? `Condição #${item.id}`
}

/**
 * Busca as condições clínicas do acolhido informado (`patientClinicalConditionsApi.getByPatientId`)
 * e monta as opções do select. Sem acolhido, limpa a lista. Em erro, mostra toast.
 * @param {number} patientId Id do acolhido.
 */
const loadPatientConditions = async patientId => {
  if (!patientId) {
    patientConditionOptions.value = []
    return
  }

  loadingConditions.value = true

  try {
    const ret = await patientClinicalConditionsApi.getByPatientId(patientId)

    // A API devolve a lista de vínculos do acolhido; se vier um único objeto, vira lista de um item.
    const body = ret?.data?.data ?? ret?.data
    const conditions = Array.isArray(body) ? body : body?.$values ?? (body?.id ? [body] : [])

    patientConditionOptions.value = conditions.map(item => ({
      id: Number(item.id),
      title: getConditionTitle(item),
    }))
  } catch (error) {
    console.error(error)
    toast.error('Erro ao carregar condições clínicas do acolhido.')
  } finally {
    loadingConditions.value = false
  }
}

/**
 * Chamada ao trocar o acolhido: atualiza o modelo, limpa a condição clínica
 * escolhida e recarrega as condições do novo acolhido.
 */
const onPatientSelected = async patientId => {
  model.patientId = patientId
  model.patientClinicalConditionId = null

  await loadPatientConditions(patientId)
}

/**
 * Busca em paralelo medicamentos, funcionários e acolhidos e monta as opções dos
 * selects. Usa allSettled: preenche o que deu certo e, se alguma falhar, mostra aviso em `loadError`.
 */
const loadOptions = async () => {
  const requests = await Promise.allSettled([
    medicinesApi.getAll(),
    employeesApi.getAll(),
    patientsApi.getAll(),
  ])

  const [medicinesResult, employeesResult, patientsResult] = requests

  if (medicinesResult.status === 'fulfilled') {
    medicineOptions.value = extractList(medicinesResult.value).map(item => ({
      id: Number(item.id),
      title: item.name ?? item.description ?? `Medicamento #${item.id}`,
    }))
  }

  if (employeesResult.status === 'fulfilled') {
    employeeOptions.value = extractList(employeesResult.value).map(item => ({
      id: Number(item.id),
      title: item.name ?? item.fullName ?? `Responsável #${item.id}`,
    }))
  }

  if (patientsResult.status === 'fulfilled') {
    patientOptions.value = extractList(patientsResult.value).map(item => ({
      id: Number(item.id),
      title: item.name ?? item.fullName ?? `Acolhido #${item.id}`,
    }))
  }

  if (requests.some(result => result.status === 'rejected')) {
    loadError.value = 'Não foi possível carregar todas as opções. Tente atualizar a página.'
  }
}

/**
 * Busca a prescrição (medicamento programado) pelo id da rota e preenche o formulário,
 * convertendo datas e horário para o formato dos inputs. Lança erro se não encontrar.
 * @returns {Promise<object>} O registro retornado pela API.
 */
const loadMedicinePatientClinicalCondition = async () => {
  const response = await medicinePatientClinicalConditionsApi.getById(route.params.id)
  const record = response?.data?.data ?? response?.data

  if (!record)
    throw new Error('Registro não encontrado.')

  // A prescrição não guarda o acolhido: ela aponta para o vínculo "acolhido + condição clínica"
  // (patientClinicalConditionId), e é esse vínculo que diz de qual acolhido se trata. Se a API não
  // mandar o acolhido junto, busca o vínculo para descobrir.
  let patientId = Number(record.patientId ?? record.patientClinicalCondition?.patientId) || null

  if (!patientId && record.patientClinicalConditionId) {
    const linkResponse = await patientClinicalConditionsApi.getById(record.patientClinicalConditionId)
    const link = linkResponse?.data?.data ?? linkResponse?.data

    patientId = Number(link?.patientId) || null
  }

  record.patientId = patientId

  model.id = Number(record.id)
  model.patientId = patientId
  model.medicineId = Number(record.medicineId)
  model.patientClinicalConditionId = Number(record.patientClinicalConditionId)
  model.prescribedDosage = record.prescribedDosage ?? ''
  model.frequency = record.frequency ?? ''
  model.administrationTime = toTimeInput(record.administrationTime)
  model.responsibleEmployeeId = record.responsibleEmployeeId ? Number(record.responsibleEmployeeId) : null
  model.startDate = record.startDate ? toDateOnly(record.startDate) : ''
  model.endDate = record.endDate ? toDateOnly(record.endDate) : ''
  model.observations = record.observations ?? ''

  return record
}

/**
 * Carrega a tela de edição: primeiro a prescrição, depois as opções dos selects e as
 * condições do acolhido. Se a condição da prescrição não vier na lista, adiciona-a
 * manualmente para continuar selecionada. Em erro, preenche `loadError`.
 */
const loadData = async () => {
  loading.value = true
  loadError.value = ''

  try {
    const record = await loadMedicinePatientClinicalCondition()

    await loadOptions()

    await loadPatientConditions(record.patientId)

    const selectedConditionExists = patientConditionOptions.value.some(
      item => item.id === Number(record.patientClinicalConditionId)
    )

    if (!selectedConditionExists && record.patientClinicalConditionId) {
      patientConditionOptions.value.push({
        id: Number(record.patientClinicalConditionId),
        title: record.clinicalConditionName ?? `Condição #${record.patientClinicalConditionId}`,
      })
    }
  } catch (error) {
    console.error('Erro ao carregar a prescrição:', error)
    loadError.value = 'Não foi possível carregar os dados da prescrição.'
  } finally {
    loading.value = false
  }
}

/**
 * Valida o formulário e envia a prescrição atualizada para
 * `medicinePatientClinicalConditionsApi.update` (horário em HH:mm:ss, início = data
 * inicial + horário, fim = data final às 23:59:59). Se der certo, volta para a listagem.
 */
const submit = async () => {
  const validation = await formRef.value?.validate()

  if (!validation?.valid)
    return

  const administrationTime = model.administrationTime.length === 5
    ? `${model.administrationTime}:00`
    : model.administrationTime

  const payload = {
    id: Number(model.id),
    medicineId: Number(model.medicineId),
    patientClinicalConditionId: Number(model.patientClinicalConditionId),
    prescribedDosage: model.prescribedDosage.trim(),
    frequency: model.frequency.trim(),
    administrationTime,
    responsibleEmployeeId: Number(model.responsibleEmployeeId),
    startDate: `${model.startDate}T${administrationTime}`,
    endDate: model.endDate ? `${model.endDate}T23:59:59` : null,
    observations: model.observations.trim(),
  }

  saving.value = true

  try {
    const response = await medicinePatientClinicalConditionsApi.update(payload.id, payload)

    ensureSuccessfulResponse(response, 'Não foi possível atualizar a prescrição.')

    toast.success('Prescrição atualizada com sucesso.')

    await router.push({
      name: 'patient-medicines',
    })
  } catch (error) {
    console.error('Erro ao atualizar prescrição:', error)

    toast.error(
      error.response?.data?.errorMessage ??
      error.response?.data?.message ??
      error.message ??
      'Não foi possível atualizar a prescrição.'
    )
  } finally {
    saving.value = false
  }
}

// Ao abrir a tela, carrega a prescrição e as opções do formulário.
onMounted(loadData)
</script>
