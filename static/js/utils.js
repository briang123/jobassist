// General utility functions for the app

/**
 * Get a profile title from extracted data, or use a fallback.
 * @param {object} extractedData
 * @param {string} fallbackName
 * @returns {string}
 */
export function getProfileTitleFromExtractedData(extractedData, fallbackName) {
  if (extractedData && extractedData.personal && extractedData.personal.title) {
    return extractedData.personal.title;
  }
  return fallbackName;
}
