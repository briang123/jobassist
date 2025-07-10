// DOM element types for the Job Application Assistant

// Common DOM element types
export type HTMLElementType = HTMLElement;
export type HTMLInputElementType = HTMLInputElement;
export type HTMLTextAreaElementType = HTMLTextAreaElement;
export type HTMLSelectElementType = HTMLSelectElement;
export type HTMLFormElementType = HTMLFormElement;
export type HTMLButtonElementType = HTMLButtonElement;
export type HTMLDivElementType = HTMLDivElement;
export type HTMLSpanElementType = HTMLSpanElement;
export type HTMLLabelElementType = HTMLLabelElement;
export type HTMLTableElementType = HTMLTableElement;
export type HTMLTableRowElementType = HTMLTableRowElement;
export type HTMLTableCellElementType = HTMLTableCellElement;
export type HTMLAnchorElementType = HTMLAnchorElement;
export type HTMLImageElementType = HTMLImageElement;
export type HTMLModalElementType = HTMLElement & { show(): void; hide(): void };

// Application-specific element types
export type ProfileSelectorType = HTMLSelectElement;
export type ExperienceContainerType = HTMLDivElement;
export type EducationContainerType = HTMLDivElement;
export type SkillsContainerType = HTMLDivElement;
export type CustomFieldsContainerType = HTMLDivElement;
export type CoverLettersContainerType = HTMLDivElement;
export type TemplatesContainerType = HTMLDivElement;

// Form field types
export type PersonalInfoFields = {
  firstName: HTMLInputElement;
  lastName: HTMLInputElement;
  email: HTMLInputElement;
  phone: HTMLInputElement;
  address: HTMLInputElement;
  city: HTMLInputElement;
  state: HTMLInputElement;
  zipCode: HTMLInputElement;
  linkedin: HTMLInputElement;
  website: HTMLInputElement;
};

export type ExperienceFields = {
  jobTitle: HTMLInputElement;
  company: HTMLInputElement;
  location: HTMLInputElement;
  startDate: HTMLInputElement;
  endDate: HTMLInputElement;
  current: HTMLInputElement;
  description: HTMLTextAreaElement;
};

export type EducationFields = {
  degree: HTMLInputElement;
  institution: HTMLInputElement;
  location: HTMLInputElement;
  startDate: HTMLInputElement;
  endDate: HTMLInputElement;
  current: HTMLInputElement;
  gpa: HTMLInputElement;
  description: HTMLTextAreaElement;
};

export type SkillsFields = {
  [category: string]: HTMLTextAreaElement;
};

export type GovernmentFields = {
  usCitizen: HTMLSelectElement;
  workAuthorized: HTMLSelectElement;
  selectiveService: HTMLSelectElement;
  dualCitizenship: HTMLSelectElement;
  renouncedCitizenship: HTMLSelectElement;
  visaSponsorship: HTMLSelectElement;
  previousFederalWork: HTMLSelectElement;
  militaryService: HTMLSelectElement;
  reinstatementEligibility: HTMLSelectElement;
  activeDuty: HTMLSelectElement;
  veteransPreference: HTMLSelectElement;
  specialAuthority: HTMLSelectElement;
  serviceAlumni: HTMLSelectElement;
  felonyConviction: HTMLSelectElement;
  firedFromFederal: HTMLSelectElement;
  debarred: HTMLSelectElement;
  federalDebt: HTMLSelectElement;
  highestEducation: HTMLSelectElement;
  meetsQualifications: HTMLSelectElement;
  englishProficiency: HTMLSelectElement;
  willingToRelocate: HTMLSelectElement;
  travelRequirements: HTMLSelectElement;
  workSchedule: HTMLSelectElement;
  salaryExpectation: HTMLInputElement;
  salaryWithinRange: HTMLSelectElement;
  gender: HTMLSelectElement;
  hispanic: HTMLSelectElement;
  race: HTMLSelectElement;
  veteranStatus: HTMLSelectElement;
  disabilityStatus: HTMLSelectElement;
  securityClearance: HTMLSelectElement;
  clearanceLevel: HTMLSelectElement;
  clearanceDate: HTMLInputElement;
  polygraphStatus: HTMLSelectElement;
  currentCompany: HTMLInputElement;
  noticePeriod: HTMLSelectElement;
  remoteWork: HTMLSelectElement;
  willingToRelocateAdditional: HTMLSelectElement;
};

export type UnemploymentFields = {
  activelySearchedWork: HTMLSelectElement;
  ableAndAvailable: HTMLSelectElement;
  refusedWork: HTMLSelectElement;
  registeredWithEmploymentService: HTMLSelectElement;
  workedOrEarnedMoney: HTMLSelectElement;
  grossEarnings: HTMLInputElement;
  attendingSchoolTraining: HTMLSelectElement;
  receivedOtherBenefits: HTMLSelectElement;
  movedOrChangedAddress: HTMLSelectElement;
  stillUnemployedSameReason: HTMLSelectElement;
  startedNewJob: HTMLSelectElement;
  sickorInjured: HTMLSelectElement;
  numberOfJobContacts: HTMLInputElement;
  appliedForJobs: HTMLSelectElement;
  attendedJobInterviews: HTMLSelectElement;
  participatedInReemploymentActivities: HTMLSelectElement;
  receivedSeverancePay: HTMLSelectElement;
  startedSelfEmployment: HTMLSelectElement;
  filedWorkerCompClaim: HTMLSelectElement;
  leftStateOrCountry: HTMLSelectElement;
};

// Modal types
export type ModalType = HTMLElement & {
  show(): void;
  hide(): void;
  getElement(): HTMLElement;
};

export type CoverLetterModalType = ModalType & {
  setContent(content: string): void;
  getContent(): string;
  setTitle(title: string): void;
  getTitle(): string;
};

export type CustomFieldModalType = ModalType & {
  setFieldData(data: Record<string, string>): void;
  getFieldData(): Record<string, string>;
  setFieldName(name: string): void;
  getFieldName(): string;
  setFieldDescription(description: string): void;
  getFieldDescription(): string;
  setFieldValue(value: string): void;
  getFieldValue(): string;
};

// Toast notification types
export type ToastType = HTMLElement & {
  show(message: string, type?: 'success' | 'error' | 'warning' | 'info'): void;
  hide(): void;
  setMessage(message: string): void;
  setType(type: 'success' | 'error' | 'warning' | 'info'): void;
};

// Autocomplete types
export type AutocompleteType = HTMLElement & {
  show(items: string[], position: { x: number; y: number }): void;
  hide(): void;
  selectItem(index: number): void;
  navigate(direction: 'up' | 'down'): void;
  getSelectedIndex(): number;
  setItems(items: string[]): void;
};

// Tab types
export type TabType = HTMLElement & {
  activate(): void;
  deactivate(): void;
  isActive(): boolean;
  getContent(): HTMLElement;
  setContent(content: HTMLElement): void;
};

// Button types
export type ButtonType = HTMLButtonElement & {
  enable(): void;
  disable(): void;
  setLoading(loading: boolean): void;
  isDisabled(): boolean;
  isLoading(): boolean;
};

// Input types
export type InputType = HTMLInputElement & {
  setValue(value: string): void;
  getValue(): string;
  clear(): void;
  focus(): void;
  blur(): void;
  isValid(): boolean;
  setError(message: string): void;
  clearError(): void;
};

// Textarea types
export type TextareaType = HTMLTextAreaElement & {
  setValue(value: string): void;
  getValue(): string;
  clear(): void;
  focus(): void;
  blur(): void;
  isValid(): boolean;
  setError(message: string): void;
  clearError(): void;
  resize(): void;
};

// Select types
export type SelectType = HTMLSelectElement & {
  setValue(value: string): void;
  getValue(): string;
  clear(): void;
  addOption(value: string, text: string): void;
  removeOption(value: string): void;
  getOptions(): HTMLOptionElement[];
  isValid(): boolean;
  setError(message: string): void;
  clearError(): void;
};

// Table types
export type TableType = HTMLTableElement & {
  addRow(data: string[]): HTMLTableRowElement;
  removeRow(index: number): void;
  getRow(index: number): HTMLTableRowElement | null;
  getAllRows(): HTMLTableRowElement[];
  clear(): void;
  sort(columnIndex: number, direction: 'asc' | 'desc'): void;
};

// Utility types for DOM manipulation
export type ElementSelector = string | HTMLElement | null;
export type ElementArray = HTMLElement[];
export type ElementMap = Record<string, HTMLElement>;

// Event target types
export type EventTargetType = EventTarget;
export type NodeType = Node;
export type DocumentType = Document;
export type WindowType = Window;

// DOM query result types
export type QueryResult<T extends HTMLElement = HTMLElement> = T | null;
export type QueryResultArray<T extends HTMLElement = HTMLElement> = T[];
