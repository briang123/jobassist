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
  UnemploymentValidationResult,
  ValidationResult,
} from './data';

export interface Manager {
  [key: string]: unknown;
}

export interface ManagerRegistry {
  registerManager(name: string, manager: Manager): void;
  getManager(name: string): Manager | undefined;
  getAllManagers(): Record<string, Manager>;
}

// Updated Profile interface to match actual implementation
interface Profile {
  name: string;
  personal: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: SkillsData;
  professionalSummary: string;
  createdAt: string;
  lastModified: string;
  resumeFiles?: any[];
  description?: string;
  profileTitle?: string;
}

export interface ProfileManager extends Manager {
  // Private properties (not exposed in interface)
  // private profiles: Record<string, Profile>;
  // private currentProfile: string | null;

  // Public methods
  createProfile(
    profileName: string,
    personalData: PersonalInfo,
    experience: Experience[],
    education: Education[],
    skills: SkillsData,
    professionalSummary: string,
  ): void;
  duplicateProfile(newName: string): void;
  deleteProfile(): void;
  switchProfile(profileName: string): void;
  saveProfileData(
    personal: PersonalInfo,
    experience: Experience[],
    education: Education[],
    skills: SkillsData,
    professionalSummary: string,
  ): void;
  loadProfileData(): ProfileData;
  cleanupDefaultProfile(): void;
  saveToLocalStorage(): void;
  loadFromLocalStorage(): void;

  // Additional methods from actual implementation
  populateProfileSelector(selector: HTMLSelectElement | null): void;
  updateProfileDisplay(
    profileNameElement: HTMLElement | null,
    profileTitleElement: HTMLInputElement | null,
    profileDescriptionElement: HTMLTextAreaElement | null,
  ): void;
  updateProfileStats(
    experienceCount: HTMLElement | null,
    skillsCount: HTMLElement | null,
    resumeCount: HTMLElement | null,
    lastModified: HTMLElement | null,
  ): void;
  getCurrentProfile(): string | null;
  getProfiles(): Record<string, Profile>;
  getProfileNames(): string[];

  // Private methods (not exposed in interface)
  // private deepCopySkills(skills: SkillsData | null | undefined): SkillsData;
}

export interface PersonalInfoManager extends Manager {
  // Private properties (not exposed in interface)
  // private data: Partial<PersonalInfo>;

  collectPersonalData(): PersonalInfo;
  clearPersonalFields(): void;
  populatePersonalFields(personalData: Partial<PersonalInfo> | null | undefined): void;
  mergePersonalData(
    existingData?: Partial<PersonalInfo>,
    newData?: Partial<PersonalInfo>,
    additionalData?: Partial<PersonalInfo>,
  ): PersonalInfo;
}

export interface GovernmentQuestionsManager extends Manager {
  // Private properties (not exposed in interface)
  // private data: GovernmentData;
  // private categories: string[];
  // private allFieldIds: string[];

  collectData(): GovernmentData;
  populateFields(data?: GovernmentData): void;
  clearFields(): void;
  getDataByCategory(category: string): Record<string, string>;
  validateData(): ValidationResult; // Updated return type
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
  // Private properties (not exposed in interface)
  // private data: UnemploymentData;
  // private categories: string[];
  // private allFieldIds: string[];

  collectData(): UnemploymentData;
  populateFields(data?: UnemploymentData): void;
  clearFields(): void;
  getDataByCategory(category: string): Record<string, string>;
  validateData(): UnemploymentValidationResult; // Updated return type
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
  // Private properties (not exposed in interface)
  // private customFields: Record<string, CustomFieldData>;
  // private currentEditingField: string | null;

  // Updated return types to match actual implementation
  getAllCustomFields(): Record<string, CustomField>; // Changed from CustomField[]
  getCustomFieldsData(): Record<string, CustomField>;
  setCustomFieldsData(customFields: Record<string, CustomField>): void;
  addCustomField(fieldName: string, fieldDescription?: string): string; // Added return type
  removeCustomField(fieldId: string): boolean; // Added return type
  editCustomFieldName(fieldId: string, newName: string): boolean; // Added return type
  editCustomFieldDescription(fieldId: string, newDescription: string): boolean; // Added return type
  moveCustomFieldUp(fieldId: string): boolean; // Added return type
  moveCustomFieldDown(fieldId: string): boolean; // Added return type
  getFieldEntriesInOrder(): FieldEntry[]; // Added return type
  reorderFieldsFromEntries(fieldEntries: FieldEntry[]): void; // Added parameter type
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

// Added interface for FieldEntry to match CustomFieldsManager
interface FieldEntry {
  id: string;
  field: CustomField;
}

export interface CoverLetterManager extends Manager {
  // Private properties (not exposed in interface)
  // private app: JobAutoFiller;
  // private coverLetters: Record<string, CoverLetter>;
  // private coverLetterTemplates: Record<string, CoverLetter>;
  // private autocomplete: AutocompleteManager;

  // Updated return types to match actual implementation
  getAllCoverLetters(): Record<string, CoverLetter>; // Changed from CoverLetter[]
  getAllCoverLetterTemplates(): Record<string, CoverLetter>; // Changed from CoverLetter[]
  setCoverLetters(coverLetters: Record<string, CoverLetter>): void; // Updated parameter type
  setCoverLetterTemplates(templates: Record<string, CoverLetter>): void; // Updated parameter type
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
  migrateTemplates(): void; // Added missing method
  editCoverLetterName(letterId: string): void; // Added missing method
}

export interface CustomPlaceholderManager extends Manager {
  showAddCustomPlaceholderDialog(): void;
  showManageCustomPlaceholdersDialog(): void;
}

export interface DataCollectionManager extends Manager {
  // Private properties (not exposed in interface)
  // private app: JobAutoFiller;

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
  // Private properties (not exposed in interface)
  // private app: JobAutoFiller;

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
  // Private properties (not exposed in interface)
  // private app: JobAutoFiller;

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
  // Private properties (not exposed in interface)
  // private app: JobAutoFiller;
  // private lastJsonTree: unknown;

  init(): void;
  bindEvents(): void;
  copyCurrentProfileJson(): void;
  exportData(): void;
  exportChromeExtensionData(): void;
  exportResume(format: string, event: Event): void;
  populateExportProfileSelector(): void;
  updateExportPreview(): void;
  _downloadFile(blob: Blob, filename: string): void; // Made public to match interface
  _formatSkills(skillsObj: SkillsData): string; // Made public to match interface
  _getSelectedProfilesData(exportOptions: Record<string, boolean>): Record<string, ProfileData>; // Made public to match interface
}

export interface ImportManager extends Manager {
  // Private properties (not exposed in interface)
  // private app: JobAutoFiller;
  // private extractedResumeData: Record<string, unknown>;
  // private _pendingResumeFile: File | null;
  // private _pendingExtractedData: Record<string, unknown> | null;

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
  // Private properties (not exposed in interface)
  // private app: JobAutoFiller;

  saveDataToServer(): void;
  loadDataFromServer(): void;
  loadSpecificFile(filename: string): void;
}

export interface UIUpdateCoordinator extends Manager {
  // Private properties (not exposed in interface)
  // private app: JobAutoFiller;

  updateProfileUI(): void;
  updateDataUI(): void;
  updateFormUI(): void;
}

export interface UIUpdateManager extends Manager {
  // Private properties (not exposed in interface)
  // private app: JobAutoFiller;

  updateDataPreview(): void;
  populateFields(): void;
  updateProfileDisplay(): void;
  updateProfileStats(): void;
  populateProfileSelector(): void;
  switchTab(tabName: string): void;
  addCopyButtonsToTextareas(): void;
  copyToClipboard(element: HTMLElement): void;

  // Education methods
  addEducationEntry(): void;
  removeEducationEntry(button: HTMLButtonElement): void;
  renderEducationEntries(): void;
  setupEducationFieldListeners(): void;

  // Experience methods
  addExperienceEntry(): void;
  removeExperienceEntry(entryDiv: HTMLElement): void;
  renderExperienceEntries(): void;

  // Skills methods
  addSkillCategory(): void;
  removeSkillCategory(button: HTMLButtonElement): void;
  moveSkillCategoryUp(categoryId: string): void;
  moveSkillCategoryDown(categoryId: string): void;
}

export interface ProfileOperations extends Manager {
  // Private properties (not exposed in interface)
  // private app: JobAutoFiller;

  createProfile(): void;
  duplicateProfile(): void;
  deleteProfile(): void;
  switchProfile(profileName: string): void;
}
