// Manager interfaces for the Job Application Assistant
import {
  CoverLetter,
  CustomField,
  Education,
  Experience,
  GovernmentData,
  PersonalInfo,
  ProfileData,
  SkillsData,
  UnemploymentData,
} from './data';

export interface Manager {
  [key: string]: unknown;
}

export interface ManagerRegistry {
  registerManager(name: string, manager: Manager): void;
  getManager(name: string): Manager | undefined;
  getAllManagers(): Record<string, Manager>;
}

export interface ProfileManager extends Manager {
  profiles: Record<string, ProfileData>;
  currentProfile: string | null;
  createProfile(
    profileName: string,
    personalData?: PersonalInfo,
    experience?: Experience[],
    education?: Education[],
    skills?: SkillsData,
    professionalSummary?: string,
  ): void;
  duplicateProfile(newName: string): void;
  deleteProfile(): void;
  switchProfile(profileName: string): void;
  saveProfileData(
    personal: PersonalInfo,
    experience: Experience[],
    education: Education[],
    skills: SkillsData,
    professionalSummary?: string,
  ): void;
  loadProfileData(): ProfileData;
  cleanupDefaultProfile(): void;
  saveToLocalStorage(): void;
  loadFromLocalStorage(): void;
}

export interface PersonalInfoManager extends Manager {
  collectPersonalData(): PersonalInfo;
  clearPersonalFields(): void;
  populatePersonalFields(personalData: PersonalInfo): void;
  mergePersonalData(
    existingData?: PersonalInfo,
    newData?: PersonalInfo,
    additionalData?: PersonalInfo,
  ): PersonalInfo;
}

export interface GovernmentQuestionsManager extends Manager {
  collectData(): GovernmentData;
  populateFields(data?: GovernmentData): void;
  clearFields(): void;
  getDataByCategory(category: string): Record<string, string>;
  validateData(): boolean;
  getExportSummary(): GovernmentData;
  hasFieldValue(fieldId: string): boolean;
  getFieldValue(fieldId: string): string;
  setFieldValue(fieldId: string, value: string): void;
  getFieldIdsForCategory(category: string): string[];
  getCategories(): string[];
  hasData(): boolean;
  getAllData(): GovernmentData;
  mergeData(sourceData: GovernmentData): void;
  reset(): void;
  exportData(): GovernmentData;
}

export interface UnemploymentQuestionsManager extends Manager {
  collectData(): UnemploymentData;
  populateFields(data?: UnemploymentData): void;
  clearFields(): void;
  getDataByCategory(category: string): Record<string, string>;
  validateData(): boolean;
  getExportSummary(): UnemploymentData;
  hasFieldValue(fieldId: string): boolean;
  getFieldValue(fieldId: string): string;
  setFieldValue(fieldId: string, value: string): void;
  getFieldIdsForCategory(category: string): string[];
  getCategories(): string[];
  hasData(): boolean;
  getAllData(): UnemploymentData;
  mergeData(sourceData: UnemploymentData): void;
  reset(): void;
  exportData(): UnemploymentData;
}

export interface CustomFieldsManager extends Manager {
  getAllCustomFields(): CustomField[];
  getCustomFieldsData(): Record<string, CustomField>;
  setCustomFieldsData(customFields: Record<string, CustomField>): void;
  addCustomField(fieldName: string, fieldDescription?: string): void;
  removeCustomField(fieldId: string): void;
  editCustomFieldName(fieldId: string, newName: string): void;
  editCustomFieldDescription(fieldId: string, newDescription: string): void;
  moveCustomFieldUp(fieldId: string): void;
  moveCustomFieldDown(fieldId: string): void;
  getFieldEntriesInOrder(): CustomField[];
  reorderFieldsFromEntries(fieldEntries: CustomField[]): void;
  collectCustomFieldsData(): Record<string, CustomField>;
  populateCustomFieldsData(): void;
  renderCustomFields(): void;
  createCustomField(): void;
  duplicateItem(fieldId: string): void;
  removeCustomFieldUI(fieldId: string): void;
  editCustomFieldNameUI(fieldId: string): void;
  editCustomFieldDescriptionUI(fieldId: string): void;
  moveCustomFieldUpUI(fieldId: string): void;
  moveCustomFieldDownUI(fieldId: string): void;
  editItem(fieldId: string): void;
  saveCurrentItem(): void;
  duplicateCurrentItem(): void;
  setupModalEventHandlers(): void;
  getCustomFieldPlaceholders(): string[];
  getCustomFieldValues(): Record<string, string>;
  saveToLocalStorage(): void;
  loadFromLocalStorage(): void;
}

export interface CoverLetterManager extends Manager {
  getAllCoverLetters(): CoverLetter[];
  getAllCoverLetterTemplates(): CoverLetter[];
  setCoverLetters(coverLetters: CoverLetter[]): void;
  setCoverLetterTemplates(templates: CoverLetter[]): void;
  createCoverLetter(): void;
  createCoverLetterFromTemplate(templateId: string): void;
  createTemplate(): void;
  toggleDefaultTemplate(templateId: string): void;
  removeTemplate(templateId: string): void;
  saveAsTemplate(letterId: string): void;
  removeCoverLetter(letterId: string): void;
  duplicateCoverLetter(letterId: string): void;
  refreshCoverLetterData(letterId: string): void;
  refreshAllCoverLetters(): void;
  showPreview(letterId: string): void;
  showEdit(letterId: string): void;
  copyToClipboard(element: HTMLElement): void;
  showPlaceholderPreview(): void;
  handleCoverLetterEditorKeydown(event: Event, letterId: string): void;
  handleCoverLetterEditorInput(event: Event, letterId: string): void;
  handleCoverLetterEditorKeyup(event: Event, letterId: string): void;
  saveCoverLetter(letterId: string, isTemplate?: boolean): void;
  createCoverLetterEditor(letter: CoverLetter, isTemplate?: boolean, letterId?: string): void;
  exportCoverLetter(letterId: string, format: string): void;
  editItem(type: string, itemId: string): void;
  setupModalEventHandlers(): void;
  autoSaveCurrentItem(): void;
  saveCurrentItem(): void;
  duplicateCurrentItem(): void;
  saveCurrentItemAsTemplate(): void;
  exportCurrentItem(format: string): void;
  duplicateItem(type: string, itemId: string): void;
  populateTemplateOptions(): void;
  replacePlaceholders(content: string): string;
  getGenericPlaceholderReplacements(): Record<string, string>;
  getAdvancedDynamicReplacements(profileData: ProfileData): Record<string, string>;
  calculateDuration(startDate: string, endDate?: string): string;
  calculateTotalExperience(experiences: Experience[]): string;
  formatYearsText(years: number): string;
  formatAddress(personal: PersonalInfo): string;
  formatContact(personal: PersonalInfo): string;
  generateDynamicCoverLetter(
    jobTitle: string,
    companyName: string,
    jobDescription?: string,
  ): string;
  extractJobKeywords(jobDescription: string): string[];
  findMatchingSkills(skills: SkillsData, jobKeywords: string[]): string[];
  buildDynamicTemplate(
    jobTitle: string,
    companyName: string,
    matchingSkills: string[],
    profileData: ProfileData,
  ): string;
  createSmartTemplate(): void;
  restorePlaceholders(content: string): string;
  getGenericPlaceholderRestorations(): Record<string, string>;
  getAvailablePlaceholders(): string[];
  showPlaceholderHelp(): void;
  getPlaceholderValues(): Record<string, string>;
  showPlaceholderPreview(): void;
  previewTemplateWithData(templateId: string): void;
  handleTemplateEditorInput(event: Event, templateId: string): void;
  handleTemplateEditorKeyup(event: Event, templateId: string): void;
  insertSmartTemplate(templateId: string): void;
  generateCoverLetterFromJob(jobTitle: string, companyName: string, jobDescription: string): void;
  refreshCoverLetterData(letterId: string): void;
  refreshAllCoverLetters(): void;
  addCustomPlaceholder(placeholder: string, value: string): void;
  removeCustomPlaceholder(placeholder: string): void;
  getCustomPlaceholders(): Record<string, string>;
  renderCoverLetters(): void;
  renderCoverLetterTemplates(): void;
  populateTemplateSelector(): void;
  exportCoverLetter(letterId: string, format: string): void;
  hasPlaceholders(content: string): boolean;
  togglePlaceholderView(letterId: string, isTemplate?: boolean): void;
  restorePlaceholders(content: string): string;
  escapeRegex(string: string): string;
  getCurrentIsoTimestamp(): string;
  saveCoverLetter(letterId: string, isTemplate?: boolean): void;
  createCoverLetterEditor(letter: CoverLetter, isTemplate?: boolean, letterId?: string): void;
  showPreview(letterId: string): void;
  handleCoverLetterEditorInput(event: Event, letterId: string): void;
  handleCoverLetterEditorKeyup(event: Event, letterId: string): void;
  handleCoverLetterEditorKeydown(event: Event, letterId: string): void;
  saveCoverLetter(letterId: string, isTemplate?: boolean): void;
  copyToClipboard(element: HTMLElement): void;
  exportCoverLetter(letterId: string, format: string): void;
  editItem(type: string, itemId: string): void;
  setupModalEventHandlers(): void;
  autoSaveCurrentItem(): void;
  saveCurrentItem(): void;
  duplicateCurrentItem(): void;
  saveCurrentItemAsTemplate(): void;
  exportCurrentItem(format: string): void;
  duplicateItem(type: string, itemId: string): void;
  populateTemplateOptions(): void;
}

export interface CustomPlaceholderManager extends Manager {
  showAddCustomPlaceholderDialog(): void;
  showManageCustomPlaceholdersDialog(): void;
}

export interface DataCollectionManager extends Manager {
  collectData(): void;
  collectExperienceData(): void;
  collectEducationData(): void;
  collectSkillsData(): void;
  collectGovernmentData(): void;
  collectUnemploymentData(): void;
  collectCustomFieldsData(): void;
  saveToLocalStorage(): void;
  loadFromLocalStorage(): void;
}

export interface DataImportExportManager extends Manager {
  importProfileData(event: Event): void;
  handleImportData(data: Record<string, unknown>): void;
  handleMultiProfileImport(data: Record<string, ProfileData>): void;
  handleSingleProfileImport(data: ProfileData): void;
  handleLegacyFormatImport(data: Record<string, unknown>): void;
  ensureUniqueProfileName(profileName: string): string;
  importSharedData(sharedData: Record<string, unknown>): void;
  importAdditionalData(data: Record<string, unknown>): void;
  finalizeImport(): void;
  uploadData(event: Event): void;
  handleUploadData(data: Record<string, unknown>): void;
  handleResumeImport(data: Record<string, unknown>): void;
  handleFullDataImport(data: Record<string, unknown>): void;
}

export interface EventBindingManager extends Manager {
  bindEvents(): void;
  bindTabNavigation(): void;
  bindProfileManagement(): void;
  bindSkillsAndEducation(): void;
  bindFileUpload(): void;
  bindCoverLetterManagement(): void;
  bindCustomFields(): void;
  bindImportExport(): void;
  bindProfileFields(): void;
  bindExperienceManagement(): void;
  setupAutoSave(): void;
  setupModalAccessibility(): void;
  setupJsonViewEvents(): void;
  setupUrlNavigation(): void;
  navigateToHash(): void;
}

export interface ExportManager extends Manager {
  init(): void;
  bindEvents(): void;
  copyCurrentProfileJson(): void;
  exportData(): void;
  exportChromeExtensionData(): void;
  exportResume(format: string, event: Event): void;
  populateExportProfileSelector(): void;
  updateExportPreview(): void;
  _downloadFile(blob: Blob, filename: string): void;
  _formatSkills(skillsObj: SkillsData): string;
  _getSelectedProfilesData(exportOptions: Record<string, boolean>): Record<string, ProfileData>;
}

export interface ImportManager extends Manager {
  uploadFile(event: Event): void;
  displayExtractedDataPreview(extractedData: Record<string, unknown>): void;
  applyExtractedData(section: string): void;
  applyAllExtractedData(): void;
  clearExtractedDataPreview(): void;
  applyExtractedResumeData(extractedData: Record<string, unknown>): void;
  updateProfileWithResumeData(extractedData: Record<string, unknown>): void;
  handleResumeImportChoice(action: string): void;
}

export interface ServerDataManager extends Manager {
  saveDataToServer(): void;
  loadDataFromServer(): void;
  loadSpecificFile(filename: string): void;
}

export interface UIUpdateCoordinator extends Manager {
  updateProfileUI(): void;
  updateDataUI(): void;
  updateFormUI(): void;
}

export interface UIUpdateManager extends Manager {
  updateDataPreview(): void;
  populateFields(): void;
  updateProfileDisplay(): void;
  updateProfileStats(): void;
  populateProfileSelector(): void;
  switchTab(tabName: string): void;
  addCopyButtonsToTextareas(): void;
  copyToClipboard(element: HTMLElement): void;
}

export interface ProfileOperations extends Manager {
  createProfile(): void;
  duplicateProfile(): void;
  deleteProfile(): void;
  switchProfile(profileName: string): void;
}
