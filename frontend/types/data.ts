// Data structure interfaces for the Job Application Assistant

export interface PersonalInfo {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  linkedin?: string;
  website?: string;
}

export interface Experience {
  id: string;
  jobTitle: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  achievements?: string[];
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  gpa?: string;
  description?: string;
}

export interface SkillsData {
  [category: string]: string;
}

export interface CustomField {
  id: string;
  name: string;
  description?: string;
  value: string;
  createdAt: string;
  updatedAt: string;
  order: number;
  lastModified: string;
}

export interface CoverLetter {
  id: string;
  name: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  isTemplate: boolean;
  isDefault?: boolean;
  placeholderContent?: string;
  valueContent?: string;
  lastModified: string;
}

export interface GovernmentData {
  // Eligibility & Citizenship
  usCitizen?: string;
  workAuthorized?: string;
  selectiveService?: string;
  dualCitizenship?: string;
  renouncedCitizenship?: string;
  visaSponsorship?: string;

  // Federal Employment History
  previousFederalWork?: string;
  militaryService?: string;
  reinstatementEligibility?: string;
  activeDuty?: string;

  // Preference & Status
  veteransPreference?: string;
  specialAuthority?: string;
  serviceAlumni?: string;

  // Security & Suitability
  felonyConviction?: string;
  firedFromFederal?: string;
  debarred?: string;
  federalDebt?: string;

  // Education & Qualifications
  highestEducation?: string;
  meetsQualifications?: string;
  englishProficiency?: string;

  // Location & Availability
  willingToRelocate?: string;
  travelRequirements?: string;
  workSchedule?: string;

  // Salary Information
  salaryExpectation?: string;
  salaryWithinRange?: string;

  // Voluntary Self-Identification
  gender?: string;
  hispanic?: string;
  race?: string;

  // Veteran Status
  veteranStatus?: string;

  // Disability Status
  disabilityStatus?: string;

  // Security Clearance
  securityClearance?: string;
  clearanceLevel?: string;
  clearanceDate?: string;
  polygraphStatus?: string;

  // Additional Information
  currentCompany?: string;
  noticePeriod?: string;
  remoteWork?: string;
  willingToRelocateAdditional?: string;
}

export interface UnemploymentData {
  // Work Search & Availability
  activelySearchedWork?: string;
  ableAndAvailable?: string;
  refusedWork?: string;
  registeredWithEmploymentService?: string;

  // Work & Income
  workedOrEarnedMoney?: string;
  grossEarnings?: string;
  attendingSchoolTraining?: string;
  receivedOtherBenefits?: string;

  // Status & Changes
  movedOrChangedAddress?: string;
  stillUnemployedSameReason?: string;
  startedNewJob?: string;
  sickorInjured?: string;

  // Job Search Activities
  numberOfJobContacts?: number;
  appliedForJobs?: string;
  attendedJobInterviews?: string;
  participatedInReemploymentActivities?: string;

  // Additional Certification
  receivedSeverancePay?: string;
  startedSelfEmployment?: string;
  filedWorkerCompClaim?: string;
  leftStateOrCountry?: string;
}

export interface ProfileData {
  personal: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: SkillsData;
  professionalSummary?: string;
  customFields?: CustomField[];
  government?: GovernmentData;
  unemployment?: UnemploymentData;
}

export interface ExtractedData {
  personal?: PersonalInfo;
  experience?: Experience[];
  education?: Education[];
  skills?: SkillsData;
  professionalSummary?: string;
}

export interface ProfileMetadata {
  id: string;
  name: string;
  title?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  experienceCount: number;
  skillsCount: number;
  lastModified: string;
}

// Validation result interfaces for government and unemployment questions
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface UnemploymentValidationResult {
  isValid: boolean;
  errors: string[];
}
