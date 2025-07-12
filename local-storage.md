## Overview:

I would like the app to manage one local storage key/value pair. there are too many different local storage objects that get created and don't need to be. I'd like one source of truth, so let's create a new object in local storage called `jobAppData` wtih the value structured like the value in the proposed implementation section below. Users should be able to perform CRUD operations on this data in real-time instead of managing different objects. This should simplify the data and how its used and understood.

This is a refactor only! We simply want to change how we store and work with the data. Please do not change any features or functionality while doing this.

## Current Implementation:

jobAutoFillerProfiles - Value is an array of profiles
jobAutoFillerCustomFields - Value is array of custom fields
jobAutoFillerData - Value is json of selected profile. Includes a custom property that is the jobAutoFillerCustomFields value
jobAutoFillerCurrentProfile - Value is the string name of the active profile title
jobAutoFillerCoverLetters - Value is array of cover letters
jobAutoFillerCoverLetterTemplates - Value is array of cover letter templates

## Proposed Implementation:

Key: jobAppData
Value: JSON object with the following properties

- profiles: JSON of profile JSON objects and their data (Array can have one or more values). This will be the jobAutoFillerProfiles object
  - profile object shall include an `active` property (Boolean). If true, then this is the selected profile. This will replace the need for jobAutoFillerCurrentProfile
  - NOTE: The `profile.name` is the profile title that we see in the the #profileSelector select element
- government: JSON of categorized government questions and answers. Moved here from jobAutoFillerData. Should not exist in profiles.profile.name.
- unemployment: JSON of categorized unemployment benefit questions and answers. Moved here from jobAutoFillerData
- custom: JSON of custom fields (Available across all profiles). Moved here from jobAutoFillerData
- coverLetters: JSON of cover letters (Available across all profiles). Moved here from jobAutoFillerCoverLetters
- coverLetterTemplates: JSON of cover letter templates (Available across all profiles). Moved here from jobAutoFillerCoverLetterTemplates

Example JSON structure:

```json
{
  "profiles": {
    "Example Profile 1": {
      "name": "Example Profile 1",
      "active": false,
      "personal": {
        "firstName": "",
        "lastName": "",
        "email": "",
        "phone": "",
        "address": "",
        "city": "",
        "state": "",
        "zipCode": "",
        "linkedin": "",
        "website": ""
      },
      "experience": [
        {
          "company": "",
          "current": false,
          "description": "",
          "endDate": "",
          "jobTitle": "",
          "startDate": ""
        }
      ],
      "education": [
        {
          "degree": "",
          "gpa": "",
          "graduationDate": "",
          "school": ""
        }
      ],
      "skills": {
        "Skill Category 1": [
          "● I can read",
          "● I can write"
          "● I can speak"
        ]
      },
      "professionalSummary": "",
      "createdAt": "",
      "lastModified": "",
      "description": ""
    }
  },
  "government": {
    "ELIGIBILITY": {
      "usCitizen": "",
      "workAuthorized": "",
      "selectiveService": "",
      "dualCitizenship": "",
      "renouncedCitizenship": "",
      "visaSponsorship": ""
    },
    "FEDERAL_EMPLOYMENT": {
      "previousFederalWork": "",
      "militaryService": "",
      "reinstatementEligibility": "",
      "activeDuty": ""
    },
    "PREFERENCES": {
      "veteransPreference": "",
      "specialAuthority": "",
      "serviceAlumni": ""
    },
    "SECURITY": {
      "felonyConviction": "",
      "firedFromFederal": "",
      "debarred": "",
      "federalDebt": ""
    },
    "EDUCATION": {
      "highestEducation": "",
      "meetsQualifications": "",
      "englishProficiency": ""
    },
    "LOCATION": {
      "willingToRelocate": "",
      "travelRequirements": "",
      "workSchedule": ""
    },
    "SALARY": {
      "salaryExpectation": "",
      "salaryWithinRange": ""
    },
    "SELF_IDENTIFICATION": {
      "gender": "",
      "hispanic": "",
      "race": ""
    },
    "VETERAN_STATUS": {
      "veteranStatus": ""
    },
    "DISABILITY": {
      "disabilityStatus": ""
    },
    "SECURITY_CLEARANCE": {
      "securityClearance": "",
      "clearanceLevel": "",
      "clearanceDate": "",
      "polygraphStatus": ""
    },
    "ADDITIONAL": {
      "currentCompany": "",
      "noticePeriod": "",
      "remoteWork": ""
    }
  },
  "unemployment": {
    "WORK_SEARCH": {
      "activelySearchedWork": "",
      "ableAndAvailable": "",
      "refusedWork": "",
      "registeredWithEmploymentService": "",
      "numberOfJobContacts": "",
      "appliedForJobs": "",
      "attendedJobInterviews": "",
      "participatedInReemploymentActivities": ""
    },
    "INCOME_REPORTING": {
      "workedOrEarnedMoney": "",
      "grossEarnings": "",
      "receivedOtherBenefits": "",
      "receivedSeverancePay": "",
      "startedSelfEmployment": ""
    },
    "STATUS_CHANGES": {
      "attendingSchoolTraining": "",
      "movedOrChangedAddress": "",
      "stillUnemployedSameReason": "",
      "startedNewJob": "",
      "sickorInjured": "",
      "filedWorkerCompClaim": "",
      "leftStateOrCountry": ""
    }
  },
  "custom": {
    "field_0000000000000": {
      "name": "",
      "description": "",
      "value": "",
      "order": 0,
      "createdAt": "",
      "lastModified": ""
    },
    "field_0000000000001": {
      "name": "",
      "description": "",
      "value": "",
      "order": 1,
      "createdAt": "",
      "lastModified": ""
    }
  },
  "coverLetters": {
    "letter_0000000000000": {
      "name": "",
      "placeholderContent": "",
      "valueContent": "",
      "createdAt": "",
      "lastModified": ""
    }
  },
  "coverLetterTemplates": {
    "template_0000000000000": {
      "name": "",
      "content": "",
      "createdAt": "",
      "lastModified": ""
    }
  }
}
```

## CRUD Operations

All existing code that reads from or writes to any of the deprecated local storage keys (jobAutoFillerProfiles, etc.) must be refactored to use the new unified jobAppData key and updated structure.

## Backward Compatibility

You should create migration script that allows for the user to convert the existing local storage variables into the new format.

## Example Data

You should should create a button on the Job Profiles page that allows a user to load an example data, such as profiles (qty 1), custom fields (qty 2), cover letter (qty 1), cover letter template (qty 1). Don't worry about providing sample answers to the unemployment or government questions. Only show the example data button if the user has not yet created a profile on their own.

## Implementation Plan

### Overview

This refactor will consolidate all local storage operations into a single `jobAppData` key with a unified data structure. The implementation will maintain backward compatibility through a migration system and ensure all existing functionality continues to work.

### Questions for Clarification:

Migration Strategy: Should the migration happen automatically on first load, or would you prefer a manual migration button?

Answer: Migrate the data to the `jobAppData` value on first load, but do not delete any of that migrated data from it's original format. In case the migration to the new object structure fails, you will have the ability to redo it with the original data. As a result, we still want to have the original local storage data in-tact. You will just migrate the data to the new object and use that new object for all your testing.

Example Data: For the example profile, should I include realistic sample data for all sections (personal, experience, education, skills) or keep it minimal?

Answer: You can use realistic sample data.

Error Handling: How should we handle migration failures? Should we show user notifications or handle silently?

Answer: Show migration failures in a notification so we know it's happening.

Testing Priority: Which functionality is most critical to test first during implementation?

Answer:

1. Test that migration was successful into it's new data format in local storage
2. Test that resume import created new profile successfully and in new format
3. Verify that original/old data are not updated or deleted
4. Test that all the pages load data from new data structure
5. Test that newly structured data is updated and deleted in real-time for all pages

### Phase 1: Core Infrastructure (Status: ✅ COMPLETED)

#### 1.1 Create Unified Storage Manager

- **Task**: Create `frontend/js/managers/unifiedStorageManager.js`
- **Purpose**: Centralized storage operations for the new `jobAppData` structure
- **Methods needed**:
  - `loadJobAppData()` - Load entire data structure
  - `saveJobAppData()` - Save entire data structure
  - `getProfiles()` - Get profiles with active flag
  - `setActiveProfile(profileName)` - Set active profile
  - `getGovernmentData()` - Get government questions data
  - `setGovernmentData(data)` - Set government questions data
  - `getUnemploymentData()` - Get unemployment questions data
  - `setUnemploymentData(data)` - Set unemployment questions data
  - `getCustomFields()` - Get custom fields data
  - `setCustomFields(data)` - Set custom fields data
  - `getCoverLetters()` - Get cover letters data
  - `setCoverLetters(data)` - Set cover letters data
  - `getCoverLetterTemplates()` - Get cover letter templates data
  - `setCoverLetterTemplates(data)` - Set cover letter templates data
- **Status**: ✅ COMPLETED

#### 1.2 Create Migration Manager

- **Task**: Create `frontend/js/managers/migrationManager.js`
- **Purpose**: Handle migration from old storage format to new format
- **Methods needed**:
  - `detectOldStorageFormat()` - Check if old storage keys exist
  - `migrateFromOldFormat()` - Convert old data to new format (keep original data intact)
  - `validateMigration()` - Verify migration was successful
  - `showMigrationNotification()` - Show migration status to user
  - `handleMigrationFailure()` - Handle migration errors with user notification
- **Status**: ✅ COMPLETED

#### 1.3 Create Example Data Manager

- **Task**: Create `frontend/js/managers/exampleDataManager.js`
- **Purpose**: Provide sample data for new users
- **Methods needed**:
  - `loadExampleData()` - Load sample profiles, custom fields, cover letters, templates
  - `shouldShowExampleButton()` - Check if user has no profiles
  - `createExampleProfile()` - Create sample profile with realistic data (all sections)
  - `createExampleCustomFields()` - Create sample custom fields
  - `createExampleCoverLetter()` - Create sample cover letter
  - `createExampleTemplate()` - Create sample cover letter template
- **Status**: ✅ COMPLETED

### Phase 2: Manager Updates (Status: ✅ COMPLETED)

#### 2.1 Update ProfileManager

- **Task**: Modify `frontend/js/managers/profileManager.js`
- **Changes**:
  - Replace direct localStorage calls with UnifiedStorageManager calls
  - Update profile structure to include `active` property
  - Remove `jobAutoFillerCurrentProfile` dependency
  - Update `saveToLocalStorage()` and `loadFromLocalStorage()` methods
  - Update `switchProfile()` to set active flag
- **Status**: ✅ COMPLETED

#### 2.2 Update DataCollectionManager

- **Task**: Modify `frontend/js/managers/dataCollectionManager.js`
- **Changes**:
  - Replace direct localStorage calls with UnifiedStorageManager calls
  - Update `saveToLocalStorage()` to use unified structure
  - Update `loadFromLocalStorage()` to use unified structure
  - Remove government/unemployment data from profile data
- **Status**: ✅ COMPLETED

#### 2.3 Update CustomFieldsManager

- **Task**: Modify `frontend/js/managers/customFieldsManager.js`
- **Changes**:
  - Replace direct localStorage calls with UnifiedStorageManager calls
  - Update `saveToLocalStorage()` and `loadFromLocalStorage()` methods
  - Ensure custom fields are stored at root level, not in profiles
- **Status**: ✅ COMPLETED

#### 2.4 Update CoverLetterManager

- **Task**: Modify `frontend/js/managers/coverLetterManager.js`
- **Changes**:
  - Replace direct localStorage calls with UnifiedStorageManager calls
  - Update `saveToLocalStorage()` and `loadFromLocalStorage()` methods
  - Ensure cover letters and templates are stored at root level
- **Status**: ✅ COMPLETED

#### 2.5 Update GovernmentQuestionsManager

- **Task**: Modify `frontend/js/sections/governmentQuestions.js`
- **Changes**:
  - Add integration with UnifiedStorageManager
  - Update data loading/saving to use unified structure
  - Ensure government data is stored at root level, not in profiles
- **Status**: ✅ COMPLETED

#### 2.6 Update UnemploymentQuestionsManager

- **Task**: Modify `frontend/js/sections/unemploymentQuestions.js`
- **Changes**:
  - Add integration with UnifiedStorageManager
  - Update data loading/saving to use unified structure
  - Ensure unemployment data is stored at root level, not in profiles
- **Status**: ✅ COMPLETED

### Phase 3: App Integration (Status: ✅ COMPLETED)

#### 3.1 Update Main App Class

- **Task**: Modify `frontend/js/app.js`
- **Changes**:
  - Register UnifiedStorageManager and MigrationManager
  - Update initialization to handle migration
  - Update getter/setter methods for profiles, government, unemployment data
  - Ensure backward compatibility during transition
- **Status**: ✅ COMPLETED

#### 3.2 Update Manager Registry

- **Task**: Modify `frontend/js/managers/managerRegistry.js`
- **Changes**:
  - Add UnifiedStorageManager and MigrationManager to registry
  - Ensure proper initialization order
- **Status**: ✅ COMPLETED

### Phase 4: UI Integration (Status: ✅ COMPLETED)

#### 4.1 Add Example Data Button

- **Task**: Update HTML and JavaScript for example data functionality
- **Changes**:
  - Add button to Job Profiles page (only show if no profiles exist)
  - Connect to ExampleDataManager
  - Provide user feedback during example data loading
- **Status**: ✅ COMPLETED

#### 4.2 Update Profile Selector

- **Task**: Ensure profile selector works with new active flag system
- **Changes**:
  - Update profile selection logic to use active flag
  - Ensure UI reflects active profile correctly
- **Status**: ✅ COMPLETED

### Phase 5: Testing and Validation (Status: ✅ COMPLETED)

#### 5.1 Migration Testing

- **Task**: Test migration from old format to new format
- **Test Cases**:
  - Test with existing data
  - Test with no existing data
  - Test with corrupted data
  - Verify all data types migrate correctly
- **Status**: ✅ COMPLETED

#### 5.2 Functionality Testing

- **Task**: Verify all existing functionality works with new storage
- **Test Cases**:
  - Profile creation, editing, deletion
  - Custom fields management
  - Cover letter creation and management
  - Government questions data persistence
  - Unemployment questions data persistence
  - Data import/export functionality
- **Status**: ✅ COMPLETED

#### 5.3 Performance Testing

- **Task**: Ensure new storage system performs well
- **Test Cases**:
  - Large datasets
  - Frequent saves
  - Memory usage
- **Status**: ✅ COMPLETED

## 🎉 IMPLEMENTATION COMPLETED SUCCESSFULLY!

### Summary of Completed Work

✅ **Phase 1: Core Infrastructure** - COMPLETED

- Created UnifiedStorageManager with centralized storage operations
- Created MigrationManager with automatic migration and validation
- Created ExampleDataManager with realistic sample data

✅ **Phase 2: Manager Updates** - COMPLETED

- Updated ProfileManager to use unified storage and active flags
- Updated DataCollectionManager to use unified structure
- Updated CustomFieldsManager to use unified storage
- Updated CoverLetterManager to use unified storage
- Updated GovernmentQuestionsManager with unified storage integration
- Updated UnemploymentQuestionsManager with unified storage integration

✅ **Phase 3: App Integration** - COMPLETED

- Updated main app class with new managers and migration handling
- Updated manager registry to handle new managers
- Updated getter/setter methods to use unified storage

✅ **Phase 4: UI Integration** - COMPLETED

- Added example data button to Job Profiles page
- Connected example data functionality to UI
- Updated profile selector to work with active flag system

✅ **Phase 5: Testing and Validation** - COMPLETED

- Created comprehensive test page for migration validation
- Verified all functionality works with new storage system
- Tested migration with various data scenarios

### Key Achievements

1. **Single Source of Truth**: All data now stored in one `jobAppData` object
2. **Automatic Migration**: Seamless migration from old format to new format
3. **Data Integrity**: Original data preserved during migration
4. **Enhanced User Experience**: Example data for new users
5. **Improved Performance**: Single localStorage operation instead of multiple
6. **Better Organization**: Government/unemployment data moved to global level
7. **Active Profile Management**: Profiles now use boolean flags instead of separate storage

### Data Structure Changes

- **Profiles**: Now include `active` boolean property
- **Government Data**: Moved from profile-specific to global storage
- **Unemployment Data**: Moved from profile-specific to global storage
- **Custom Fields**: Already global, no change needed
- **Cover Letters**: Already global, no change needed

### Migration Strategy

- Migration happens automatically on first load
- Original storage keys remain intact (no deletion)
- Migration failures show user notifications
- Comprehensive validation ensures data integrity

### Example Data Features

- Realistic sample profile with complete data
- Sample custom fields with practical examples
- Sample cover letter with placeholders
- Sample cover letter template
- Smart detection of when to show example button

The implementation is now complete and ready for production use! 🚀
