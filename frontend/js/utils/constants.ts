// Export-related checkbox IDs
export const EXPORT_CHECKBOX_IDS: string[] = [
  'exportPersonal',
  'exportExperience',
  'exportEducation',
  'exportSkills',
  'exportGovernment',
  'exportUnemployment',
  'exportCustomFields',
  'exportCoverLetters',
  'exportTemplates',
];

export const EXPORT_ID = {
  PERSONAL: 'exportPersonal',
  EXPERIENCE: 'exportExperience',
  EDUCATION: 'exportEducation',
  SKILLS: 'exportSkills',
  GOVERNMENT: 'exportGovernment',
  UNEMPLOYMENT: 'exportUnemployment',
  CUSTOM_FIELDS: 'exportCustomFields',
  COVER_LETTERS: 'exportCoverLetters',
  TEMPLATES: 'exportTemplates',
} as const;

export const UNEMPLOYMENT_FIELD_IDS: string[] = [
  'activelySearchedWork',
  'ableAndAvailable',
  'refusedWork',
  'registeredWithEmploymentService',
  'workedOrEarnedMoney',
  'grossEarnings',
  'attendingSchoolTraining',
  'receivedOtherBenefits',
  'movedOrChangedAddress',
  'stillUnemployedSameReason',
  'startedNewJob',
  'sickorInjured',
  'numberOfJobContacts',
  'appliedForJobs',
  'attendedJobInterviews',
  'participatedInReemploymentActivities',
  'receivedSeverancePay',
  'startedSelfEmployment',
  'filedWorkerCompClaim',
  'leftStateOrCountry',
];

// Unemployment benefits organized by category
export const UNEMPLOYMENT_FIELD_CATEGORIES = {
  WORK_SEARCH: [
    'activelySearchedWork',
    'ableAndAvailable',
    'refusedWork',
    'registeredWithEmploymentService',
    'numberOfJobContacts',
    'appliedForJobs',
    'attendedJobInterviews',
    'participatedInReemploymentActivities',
  ],
  INCOME_REPORTING: [
    'workedOrEarnedMoney',
    'grossEarnings',
    'receivedOtherBenefits',
    'receivedSeverancePay',
    'startedSelfEmployment',
  ],
  STATUS_CHANGES: [
    'attendingSchoolTraining',
    'movedOrChangedAddress',
    'stillUnemployedSameReason',
    'startedNewJob',
    'sickorInjured',
    'filedWorkerCompClaim',
    'leftStateOrCountry',
  ],
} as const;

// Flattened array of all unemployment field IDs for backward compatibility
export const UNEMPLOYMENT_FIELD_IDS_FLAT: string[] = Object.values(
  UNEMPLOYMENT_FIELD_CATEGORIES,
).flat();

// Government questions organized by category
export const GOVERNMENT_FIELD_CATEGORIES = {
  ELIGIBILITY: [
    'usCitizen',
    'workAuthorized',
    'selectiveService',
    'dualCitizenship',
    'renouncedCitizenship',
    'visaSponsorship',
  ],
  FEDERAL_EMPLOYMENT: [
    'previousFederalWork',
    'militaryService',
    'reinstatementEligibility',
    'activeDuty',
  ],
  PREFERENCES: ['veteransPreference', 'specialAuthority', 'serviceAlumni'],
  SECURITY: ['felonyConviction', 'firedFromFederal', 'debarred', 'federalDebt'],
  EDUCATION: ['highestEducation', 'meetsQualifications', 'englishProficiency'],
  LOCATION: ['willingToRelocate', 'travelRequirements', 'workSchedule'],
  SALARY: ['salaryExpectation', 'salaryWithinRange'],
  SELF_IDENTIFICATION: ['gender', 'hispanic', 'race'],
  VETERAN_STATUS: ['veteranStatus'],
  DISABILITY: ['disabilityStatus'],
  SECURITY_CLEARANCE: ['securityClearance', 'clearanceLevel', 'clearanceDate', 'polygraphStatus'],
  ADDITIONAL: ['currentCompany', 'noticePeriod', 'remoteWork'],
} as const;

// Flattened array of all government field IDs for backward compatibility
export const GOVERNMENT_FIELD_IDS: string[] = Object.values(GOVERNMENT_FIELD_CATEGORIES).flat();

export const PERSONAL_FIELD_IDS: string[] = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'address',
  'city',
  'state',
  'zipCode',
  'linkedin',
  'website',
];
