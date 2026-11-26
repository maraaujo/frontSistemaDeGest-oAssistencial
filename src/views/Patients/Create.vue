<template>
  <VRow>
    <VCol cols="12">
      <VCard>
        <VCardTitle class="d-flex align-center gap-3 pa-6">
          <VAvatar
            color="primary"
            variant="tonal"
          >
            <VIcon icon="mdi-account-plus" />
          </VAvatar>

          <div>
            <div class="text-h5 font-weight-bold">
              Novo acolhido
            </div>
            <div class="text-body-2 text-medium-emphasis">
              Cadastre o acolhido, seus responsáveis, condições clínicas e medicamentos.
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

          <VForm
            ref="formRef"
            @submit.prevent="submit"
          >
            <VStepper
              v-model="currentStep"
              flat
            >
              <VStepperHeader>
                <template
                  v-for="(step, index) in steps"
                  :key="step.value"
                >
                  <VStepperItem
                    :value="step.value"
                    :title="step.title"
                    :icon="step.icon"
                    editable
                  />
                  <VDivider v-if="index < steps.length - 1" />
                </template>
              </VStepperHeader>

              <VDivider />

              <VStepperWindow v-model="currentStep">
                <VStepperWindowItem :value="1">
                  <div class="text-h6 mb-4 mt-4">
                    Dados do acolhido
                  </div>

                  <VRow>
                    <VCol
                      cols="12"
                      md="6"
                    >
                      <VTextField
                        v-model="model.name"
                        label="Nome completo"
                        :rules="requiredRules"
                      />
                    </VCol>

                    <VCol
                      cols="12"
                      md="3"
                    >
                      <VTextField
                        v-model="model.birthDate"
                        label="Data de nascimento"
                        type="date"
                        :rules="requiredRules"
                      />
                    </VCol>

                    <VCol
                      cols="12"
                      md="3"
                    >
                      <VSelect
                        v-model="model.gender"
                        label="Sexo"
                        :items="genderOptions"
                        :rules="requiredRules"
                      />
                    </VCol>

                    <VCol
                      cols="12"
                      md="6"
                    >
                      <VTextField
                        v-model="model.cpf"
                        label="CPF"
                        placeholder="000.000.000-00"
                        :rules="cpfRules()"
                      />
                    </VCol>

                    <VCol
                      cols="12"
                      md="6"
                    >
                      <VAutocomplete
                        v-model="model.bloodTypeId"
                        label="Tipo sanguíneo"
                        :items="bloodTypeOptions"
                        item-title="title"
                        item-value="id"
                        :loading="loadingOptions"
                        :rules="requiredRules"
                        clearable
                      />
                    </VCol>

                    <VCol cols="12">
                      <VTextarea
                        v-model="model.observations"
                        label="Observações"
                        rows="3"
                        auto-grow
                      />
                    </VCol>
                  </VRow>

                  <div class="d-flex justify-end gap-3 mt-4">
                    <VBtn
                      variant="outlined"
                      color="secondary"
                      :disabled="saving"
                      @click="router.push({ name: 'patients' })"
                    >
                      Cancelar
                    </VBtn>

                    <VBtn
                      color="primary"
                      append-icon="mdi-arrow-right"
                      @click="goNext"
                    >
                      Próximo
                    </VBtn>
                  </div>
                </VStepperWindowItem>

                <VStepperWindowItem :value="2">
                  <div class="d-flex align-center justify-space-between mb-4 mt-4">
                    <div>
                      <div class="text-h6">
                        Responsáveis
                      </div>
                      <div class="text-body-2 text-medium-emphasis">
                        Informar um responsável pelo acolhido é opcional.
                      </div>
                    </div>

                    <VBtn
                      color="primary"
                      variant="tonal"
                      prepend-icon="mdi-plus"
                      @click="addResponsible"
                    >
                      Adicionar responsável
                    </VBtn>
                  </div>

                  <VCard
                    v-for="(responsible, index) in model.responsibles"
                    :key="index"
                    variant="outlined"
                    class="mb-4"
                  >
                    <VCardTitle class="d-flex align-center justify-space-between text-subtitle-1">
                      Responsável {{ index + 1 }}
                      <VBtn
                        icon="mdi-delete-outline"
                        color="error"
                        variant="text"
                        size="small"
                        @click="removeResponsible(index)"
                      />
                    </VCardTitle>

                    <VCardText>
                      <VRow>
                        <VCol
                          cols="12"
                          md="6"
                        >
                          <VTextField
                            v-model="responsible.name"
                            label="Nome completo"
                            :rules="requiredRules"
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="3"
                        >
                          <VTextField
                            v-model="responsible.phone"
                            label="Telefone"
                            :rules="[...requiredRules, ...phoneRules()]"
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="3"
                        >
                          <VTextField
                            v-model="responsible.relationship"
                            label="Parentesco"
                            :rules="requiredRules"
                          />
                        </VCol>

                        <VCol cols="12">
                          <VTextField
                            v-model="responsible.address"
                            label="Endereço"
                            :rules="requiredRules"
                          />
                        </VCol>
                      </VRow>
                    </VCardText>
                  </VCard>

                  <div class="d-flex justify-space-between gap-3 mt-4">
                    <VBtn
                      variant="outlined"
                      color="secondary"
                      prepend-icon="mdi-arrow-left"
                      @click="goBack"
                    >
                      Voltar
                    </VBtn>

                    <VBtn
                      color="primary"
                      append-icon="mdi-arrow-right"
                      @click="goNext"
                    >
                      Próximo
                    </VBtn>
                  </div>
                </VStepperWindowItem>

                <VStepperWindowItem :value="3">
                  <div class="text-h6 mt-4">
                    Condições clínicas
                  </div>
                  <div class="text-body-2 text-medium-emphasis mb-4">
                    Adicione as condições clínicas do acolhido (opcional).
                  </div>

                  <VCard
                    variant="outlined"
                    class="mb-4"
                  >
                    <VCardText>
                      <VRow>
                        <VCol
                          cols="12"
                          md="4"
                        >
                          <VAutocomplete
                            v-model="selectedClinicalCondition"
                            label="Condição clínica"
                            :items="clinicalConditionOptions"
                            item-title="name"
                            item-value="id"
                            :loading="loadingOptions"
                            return-object
                            clearable
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="3"
                        >
                          <VTextField
                            v-model="conditionForm.diagnosisDate"
                            label="Data do diagnóstico"
                            type="date"
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="4"
                        >
                          <VTextField
                            v-model="conditionForm.observations"
                            label="Observações"
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="1"
                          class="d-flex align-center"
                        >
                          <VBtn
                            icon="mdi-plus"
                            color="primary"
                            variant="tonal"
                            @click="addClinicalCondition"
                          />
                        </VCol>
                      </VRow>
                    </VCardText>
                  </VCard>

                  <VDataTable
                    :headers="conditionHeaders"
                    :items="model.clinicalConditions"
                    no-data-text="Nenhuma condição clínica adicionada"
                    hide-default-footer
                  >
                    <template #[`item.actions`]="{ index }">
                      <VBtn
                        icon="mdi-delete-outline"
                        color="error"
                        variant="text"
                        size="small"
                        @click="removeClinicalCondition(index)"
                      />
                    </template>
                  </VDataTable>

                  <div class="d-flex justify-space-between gap-3 mt-4">
                    <VBtn
                      variant="outlined"
                      color="secondary"
                      prepend-icon="mdi-arrow-left"
                      @click="goBack"
                    >
                      Voltar
                    </VBtn>

                    <VBtn
                      color="primary"
                      append-icon="mdi-arrow-right"
                      @click="goNext"
                    >
                      Próximo
                    </VBtn>
                  </div>
                </VStepperWindowItem>

                <VStepperWindowItem :value="4">
                  <div class="text-h6 mt-4">
                    Medicamentos programados
                  </div>
                  <div class="text-body-2 text-medium-emphasis mb-4">
                    Adicione os medicamentos programados para o acolhido (opcional).
                  </div>

                  <VCard
                    variant="outlined"
                    class="mb-4"
                  >
                    <VCardText>
                      <VRow>
                        <VCol
                          cols="12"
                          md="4"
                        >
                          <VAutocomplete
                            v-model="selectedMedicine"
                            label="Medicamento"
                            :items="medicineOptions"
                            item-title="name"
                            item-value="id"
                            :loading="loadingOptions"
                            return-object
                            clearable
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="4"
                        >
                          <VAutocomplete
                            v-model="selectedMedicineClinicalCondition"
                            label="Condição clínica relacionada"
                            :items="model.clinicalConditions"
                            item-title="clinicalConditionName"
                            item-value="clinicalConditionId"
                            no-data-text="Adicione uma condição clínica na etapa anterior"
                            return-object
                            clearable
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="4"
                        >
                          <VAutocomplete
                            v-model="selectedEmployee"
                            label="Funcionário responsável"
                            :items="employeeOptions"
                            item-title="name"
                            item-value="id"
                            :loading="loadingOptions"
                            return-object
                            clearable
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="3"
                        >
                          <VTextField
                            v-model="medicineForm.prescribedDosage"
                            label="Dosagem prescrita"
                            placeholder="Ex.: 50mg"
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="3"
                        >
                          <VTextField
                            v-model="medicineForm.frequency"
                            label="Frequência"
                            placeholder="Ex.: 1 vez ao dia"
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="3"
                        >
                          <VTextField
                            v-model="medicineForm.administrationTime"
                            label="Horário de administração"
                            type="time"
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="3"
                        >
                          <VTextField
                            v-model="medicineForm.startDate"
                            label="Data inicial"
                            type="date"
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="3"
                        >
                          <VTextField
                            v-model="medicineForm.endDate"
                            label="Data final"
                            type="date"
                            clearable
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="8"
                        >
                          <VTextarea
                            v-model="medicineForm.observations"
                            label="Observações"
                            rows="2"
                            auto-grow
                          />
                        </VCol>

                        <VCol
                          cols="12"
                          md="1"
                          class="d-flex align-center"
                        >
                          <VBtn
                            icon="mdi-plus"
                            color="primary"
                            variant="tonal"
                            @click="addScheduledMedicine"
                          />
                        </VCol>
                      </VRow>
                    </VCardText>
                  </VCard>

                  <VDataTable
                    :headers="medicineHeaders"
                    :items="model.scheduledMedicines"
                    no-data-text="Nenhum medicamento adicionado"
                    hide-default-footer
                  >
                    <template #[`item.actions`]="{ index }">
                      <VBtn
                        icon="mdi-delete-outline"
                        color="error"
                        variant="text"
                        size="small"
                        @click="removeScheduledMedicine(index)"
                      />
                    </template>
                  </VDataTable>

                  <div class="d-flex justify-space-between gap-3 mt-4">
                    <VBtn
                      variant="outlined"
                      color="secondary"
                      prepend-icon="mdi-arrow-left"
                      @click="goBack"
                    >
                      Voltar
                    </VBtn>

                    <VBtn
                      type="submit"
                      color="primary"
                      prepend-icon="mdi-content-save"
                      :loading="saving"
                      :disabled="loadingOptions"
                    >
                      Salvar acolhido
                    </VBtn>
                  </div>
                </VStepperWindowItem>
              </VStepperWindow>
            </VStepper>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>

<script setup>
import { bloodTypesApi } from '@/api/blood-types-api'
import { clinicalConditionsApi } from '@/api/clinical-conditions-api'
import { employeesApi } from '@/api/employees-api'
import { medicinesApi } from '@/api/medicines-api'
import { patientsApi } from '@/api/patients-api'
import { ensureSuccessfulResponse } from '@/utils/apiResponse'
import { cpfRules, phoneRules } from '@/utils/validators'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import 'vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css'
import { toast } from 'vue3-toastify'

const router = useRouter()
const formRef = ref()
const saving = ref(false)
const loadingOptions = ref(false)
const loadError = ref('')

const currentStep = ref(1)

const steps = [
  { value: 1, title: 'Dados do acolhido', icon: 'mdi-account' },
  { value: 2, title: 'Responsáveis', icon: 'mdi-account-group' },
  { value: 3, title: 'Condições clínicas', icon: 'mdi-medical-bag' },
  { value: 4, title: 'Medicamentos', icon: 'mdi-pill' },
]

const bloodTypeOptions = ref([])
const clinicalConditionOptions = ref([])
const medicineOptions = ref([])
const employeeOptions = ref([])

const genderOptions = ['Feminino', 'Masculino', 'Outro']
const requiredRules = [value => value !== null && value !== undefined && value !== '' || 'Campo obrigatório']

const conditionHeaders = [
  { title: 'Condição', key: 'clinicalConditionName' },
  { title: 'Data do diagnóstico', key: 'diagnosisDate' },
  { title: 'Observações', key: 'observations' },
  { title: '', key: 'actions', sortable: false },
]

const medicineHeaders = [
  { title: 'Medicamento', key: 'medicineName' },
  { title: 'Condição clínica', key: 'clinicalConditionName' },
  { title: 'Dosagem', key: 'prescribedDosage' },
  { title: 'Frequência', key: 'frequency' },
  { title: 'Horário', key: 'administrationTime' },
  { title: 'Responsável', key: 'employeeName' },
  { title: 'Início', key: 'startDate' },
  { title: 'Fim', key: 'endDate' },
  { title: '', key: 'actions', sortable: false },
]

/**
 * Cria os objetos vazios
 */
const newResponsible = () => ({
  patientId: 0,
  name: '',
  phone: '',
  relationship: '',
  address: '',
})

const model = ref({
  id: 0,
  name: '',
  birthDate: '',
  document: '',
  gender: '',
  cpf: '',
  observations: '',
  bloodTypeId: null,
  responsibles: [],
  clinicalConditions: [],
  scheduledMedicines: [],
})

//aqui e onde eu vou colocar a função de adicionar
// um responsável, uma condição clínica e um medicamento programado,
//  além de remover cada um deles.
//  Também vou colocar a função de validar o formulário
//  e enviar os dados para a API.
const selectedClinicalCondition = ref(null)
const conditionForm = ref({ diagnosisDate: '', observations: '' })

const selectedMedicine = ref(null)
const selectedMedicineClinicalCondition = ref(null)
const selectedEmployee = ref(null)

const medicineForm = ref({
  prescribedDosage: '',
  frequency: '',
  administrationTime: '',
  startDate: '',
  endDate: '',
  observations: '',
})

/**
 * Extrai o conteúdo útil da resposta da API: usa `response.data.data` 
 */
const getData = response => response?.data?.data ?? response?.data

/**
 * Normaliza o valor recebido para um array: aceita array puro, o formato
 * `$values` do .NET ou um objeto único (vira array de um item); vazio vira [].
 */
const getList = value => {
  if (Array.isArray(value))
    return value

  if (value?.$values)
    return value.$values

  return value ? [value] : []
}

/**
 * Executa a validação do formulário (regras do Vuetify) e retorna true se os
 * campos estiverem válidos;
 */
const validateCurrentStep = async () => {
  if (!formRef.value)
    return false

  const { valid } = await formRef.value.validate()

  return valid
}

/**
 * Avança para a próxima etapa do cadastro, mas só se a validação do formulário
 * passar e ainda não estiver na última etapa.
 */
const goNext = async () => {
  const isValid = await validateCurrentStep()

  if (!isValid)
    return

  if (currentStep.value < steps.length)
    currentStep.value += 1
}

/**
 * Volta para a etapa anterior do cadastro (sem validar),
 *  desde que não esteja na primeira.
 */
const goBack = () => {
  if (currentStep.value > 1)
    currentStep.value -= 1
}

/**
 * Busca os tipos sanguíneos na API e preenche as opções do select ({ id, title }).
 */
const loadBloodTypes = async () => {
  try {
    const items = getList(getData(await bloodTypesApi.getAll()))

    //pega o valor da api e transforma em um array de objetos com id e title
    bloodTypeOptions.value = items.map(item => ({
      id: Number(item.id),
      title: item.name ?? item.description ?? `Tipo #${item.id}`,
    }))
  } catch (error) {
    console.error('Erro ao carregar tipos sanguíneos:', error)
    loadError.value = 'Não foi possível carregar os tipos sanguíneos.'
  }
}

/**
 * Busca as condições clínicas cadastradas e preenche as opções ({ id, name })
 * usadas na etapa "Condições clínicas".
 */
const loadClinicalConditions = async () => {
  try {
    const items = getList(getData(await clinicalConditionsApi.getAll()))

    clinicalConditionOptions.value = items.map(item => ({
      id: Number(item.id),
      name: item.name ?? `Condição #${item.id}`,
    }))
  } catch (error) {
    console.error('Erro ao carregar condições clínicas:', error)
    loadError.value = 'Não foi possível carregar as condições clínicas.'
  }
}

/**
 * Busca os medicamentos cadastrados e preenche as opções ({ id, name }) usadas
 * na etapa "Medicamentos".
 */
const loadMedicines = async () => {
  try {
    const items = getList(getData(await medicinesApi.getAll()))

    medicineOptions.value = items.map(item => ({
      id: Number(item.id),
      name: item.name ?? `Medicamento #${item.id}`,
    }))
  } catch (error) {
    console.error('Erro ao carregar medicamentos:', error)
    loadError.value = 'Não foi possível carregar os medicamentos.'
  }
}

/**
 * Busca os funcionários e preenche as opções ({ id, name }) para escolher o
 * responsável pela administração do medicamento. Em caso de erro, preenche `loadError`.
 */
const loadEmployees = async () => {
  try {
    const items = getList(getData(await employeesApi.getAll()))

    employeeOptions.value = items.map(item => ({
      id: Number(item.id),
      name: item.name ?? `Funcionário #${item.id}`,
    }))
  } catch (error) {
    console.error('Erro ao carregar funcionários:', error)
    loadError.value = 'Não foi possível carregar os funcionários.'
  }
}

/**
 * Adiciona um responsável em branco à lista de responsáveis do acolhido.
 */
const addResponsible = () => model.value.responsibles.push(newResponsible())

/**
 * Remove da lista o responsável na posição informada.
 * @param {number} index Posição do responsável na lista.
 */
const removeResponsible = index => model.value.responsibles.splice(index, 1)

/**
 * Adiciona a condição clínica selecionada (com data de diagnóstico e observações)
 * à lista local do acolhido e limpa os campos. Avisa se nenhuma condição foi escolhida.
 * Nada é enviado à API aqui; o envio acontece no `submit`.
 */
const addClinicalCondition = () => {
  if (!selectedClinicalCondition.value) {
    toast.warning('Selecione uma condição clínica.')

    return
  }
 // aqui eu criei um objeto chamado condition 
 // que vai armazenar as informações da condição clínica selecionada, 
 // incluindo o id, nome, data de diagnóstico e observações. 
 // Em seguida, adiciono esse objeto à lista de condições clínicas 
 // do modelo do paciente e limpo os campos do formulário para permitir 
 // a adição de novas condições clínicas.
  const condition = {
    id: 0,
    clinicalConditionId: selectedClinicalCondition.value.id,
    clinicalConditionName: selectedClinicalCondition.value.name,
    diagnosisDate: conditionForm.value.diagnosisDate,
    observations: conditionForm.value.observations,
  }

  model.value.clinicalConditions.push(condition)

  selectedClinicalCondition.value = null
  conditionForm.value = { diagnosisDate: '', observations: '' }
}

/**
 * Remove da lista local a condição clínica na posição informada.
 * @param {number} index Posição da condição na lista.
 */
const removeClinicalCondition = index => model.value.clinicalConditions.splice(index, 1)

/**
 * Adiciona à lista local um medicamento programado (medicamento, condição clínica
 * relacionada, dosagem, frequência, horário, responsável e período) e limpa o formulário.
 * Exige medicamento e condição clínica selecionados; o envio à API ocorre no `submit`.
 */
const addScheduledMedicine = () => {
  if (!selectedMedicine.value) {
    toast.warning('Selecione um medicamento.')

    return
  }

  if (!selectedMedicineClinicalCondition.value) {
    toast.warning('Selecione a condição clínica relacionada.')

    return
  }
// aqui eu criei um objeto chamado scheduledMedicine 
// que vai armazenar as informações do medicamento programado,
//  incluindo o id, id e nome do medicamento,
//  id e nome da condição clínica relacionada, dosagem prescrita,
//  frequência, horário de administração,
//  id e nome do funcionário responsável, data de início e fim do período e observações.
//  Em seguida, adiciono esse objeto à lista de medicamentos programados do modelo do paciente
//  e limpo os campos do formulário para permitir a adição de novos medicamentos programados.
  const scheduledMedicine = {
    id: 0,
    medicineId: selectedMedicine.value.id,
    medicineName: selectedMedicine.value.name,
    patientClinicalConditionId: 0,
    clinicalConditionId: selectedMedicineClinicalCondition.value.clinicalConditionId,
    clinicalConditionName: selectedMedicineClinicalCondition.value.clinicalConditionName,
    prescribedDosage: medicineForm.value.prescribedDosage,
    frequency: medicineForm.value.frequency,
    administrationTime: medicineForm.value.administrationTime,
    responsibleEmployeeId: selectedEmployee.value?.id ?? null,
    employeeName: selectedEmployee.value?.name ?? '',
    startDate: medicineForm.value.startDate,
    endDate: medicineForm.value.endDate || null,
    observations: medicineForm.value.observations,
  }

  model.value.scheduledMedicines.push(scheduledMedicine)

  selectedMedicine.value = null
  selectedMedicineClinicalCondition.value = null
  selectedEmployee.value = null
  medicineForm.value = {
    prescribedDosage: '',
    frequency: '',
    administrationTime: '',
    startDate: '',
    endDate: '',
    observations: '',
  }
}

/**
 * Remove da lista local o medicamento programado na posição informada.
 * @param {number} index Posição do medicamento na lista.
 */
const removeScheduledMedicine = index => model.value.scheduledMedicines.splice(index, 1)

/**
 * Valida o formulário e, se válido, monta o payload completo do acolhido
 * (dados, responsáveis, condições clínicas e medicamentos, com datas em ISO e
 * horário no formato HH:mm:ss) e envia para `patientsApi.create`.
 * Se der certo, mostra toast de sucesso e navega para a listagem de acolhidos;
 * se a validação falhar, volta para a etapa 1 e avisa o usuário.
 */
const submit = async () => {
  const validation = await formRef.value?.validate()

  if (!validation?.valid) {
    currentStep.value = 1
    toast.warning('Preencha todos os campos obrigatórios antes de salvar.')

    return
  }

  saving.value = true

  try {
    const payload = {
      id: 0,
      name: model.value.name.trim(),
      birthDate: new Date(`${model.value.birthDate}T00:00:00`).toISOString(),
      // O acolhido não tem telefone próprio (o contato é o dos responsáveis); o campo
      // segue vazio no envio só porque o DTO do backend ainda o declara.
      phone: '',
      document: model.value.document?.trim() || '',
      gender: model.value.gender,
      cpf: model.value.cpf?.trim() || '',
      observations: model.value.observations?.trim() || '',
      bloodTypeId: Number(model.value.bloodTypeId),
      responsibles: model.value.responsibles.map(responsible => ({
        patientId: 0,
        name: responsible.name.trim(),
        phone: responsible.phone.trim(),
        relationship: responsible.relationship.trim(),
        address: responsible.address.trim(),
      })),
      clinicalConditions: model.value.clinicalConditions.map(condition => ({
        patientId: 0,
        clinicalConditionId: condition.clinicalConditionId,
        diagnosisDate: condition.diagnosisDate ? new Date(`${condition.diagnosisDate}T00:00:00`).toISOString() : null,
        observations: condition.observations,
      })),
      scheduledMedicines: model.value.scheduledMedicines.map(medicine => ({
        id: 0,
        medicineId: medicine.medicineId,
        patientClinicalConditionId: 0,
        clinicalConditionId: medicine.clinicalConditionId,
        prescribedDosage: medicine.prescribedDosage,
        frequency: medicine.frequency,
        administrationTime: medicine.administrationTime?.length === 5 ? `${medicine.administrationTime}:00` : medicine.administrationTime,
        responsibleEmployeeId: Number(medicine.responsibleEmployeeId) || 0,
        // Datas no horário de parede (sem converter para UTC): o backend guarda o
        // horário local, e o fim do período vale até o último segundo do dia.
        startDate: medicine.startDate ? `${medicine.startDate}T00:00:00` : null,
        endDate: medicine.endDate ? `${medicine.endDate}T23:59:59` : null,
        observations: medicine.observations,
      })),
    }

    const response = await patientsApi.create(payload)

    ensureSuccessfulResponse(response, 'Não foi possível cadastrar o acolhido.')

    toast.success('Acolhido cadastrado com sucesso.')
    await router.push({ name: 'patients' })
  } catch (error) {
    console.error('Erro ao cadastrar acolhido:', error)
    toast.error(
      error.response?.data?.errorMessage
      ?? error.response?.data?.message
      ?? error.message
      ?? 'Não foi possível cadastrar o acolhido.',
    )
  } finally {
    saving.value = false
  }
}

// Ao abrir a tela, carrega em paralelo tipos sanguíneos, condições, medicamentos e funcionários.
onMounted(() => {
  loadingOptions.value = true

  Promise.all([loadBloodTypes(), loadClinicalConditions(), loadMedicines(), loadEmployees()])
    .finally(() => {
      loadingOptions.value = false
    })
})
</script>
