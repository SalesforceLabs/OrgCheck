const REGISTRY_URL = 'https://registry.npmjs.org/@orgcheck%2fsfdx-plugin/latest';
const REQUEST_TIMEOUT_MS = 3000;
const MAX_RESPONSE_CHARS = 1000000;

/**
 * @description Check if the current version is the latest version
 * @param {string | undefined} currentVersion The current version
 * @returns {Promise<{ isSuccess: boolean, isLatest?: boolean, errorMessage?: string, latestVersion?: string }>} The result of the check
 */
export async function checkLatestVersion(currentVersion: string | undefined): Promise<{ isSuccess: boolean, isLatest?: boolean, errorMessage?: string, latestVersion?: string }> {
  try {
    // Match the current version with the regex pattern to get the three version numbers (major, minor and fix)
    const currentVersionMatch = currentVersion?.match(/^\d+\.\d+\.\d+$/);
    if (!currentVersionMatch) {
      return {
        isSuccess: false,
        errorMessage: `The current version has an invalid format (must be in the format x.y.z where x, y, and z are numbers).`
      };
    }
    // Check the lastest version
    const response = await globalThis.fetch(REGISTRY_URL, {
      method: 'GET',
      redirect: 'error',
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    // Check if the response was ok
    if (!response.ok) {
      return { 
        isSuccess: false,
        errorMessage: `Failed to check the latest version of the Org Check plugin due to network error: ${response.status} ${response.statusText}.`
      };
    }
    // Get the text of the response
    const text = await response.text();
    // Check if the response is not too long
    if (text.length > MAX_RESPONSE_CHARS) {
      return { 
        isSuccess: false,
        errorMessage: `The response from the NPM registry is too long (more than ${MAX_RESPONSE_CHARS} characters).`
      };
    }
    // Parse the text as a JSON structure and retrieve the version value
    let latestVersion: string | undefined;
    JSON.parse(text, (key, value) => {if (key === 'version') latestVersion = value; });
    if (!latestVersion) {
      return {  
        isSuccess: false,
        errorMessage: `The response from the NPM registry does not contain the version.`
      };
    }
    const latestVersionMatch = latestVersion?.match(/^\d+\.\d+\.\d+$/);
    if (!latestVersionMatch) {
      return {
        isSuccess: false,
        errorMessage: `The latest version has an invalid format (must be in the format x.y.z where x, y, and z are numbers).`
      };
    }
    // Convert the version numbers to objects (that will simplify the code readability after!)
    const current = { 
      major: parseInt(currentVersionMatch[0]), 
      minor: parseInt(currentVersionMatch[1]), 
      fix: parseInt(currentVersionMatch[2]) 
    };
    const latest = { 
      major: parseInt(latestVersionMatch[0]), 
      minor: parseInt(latestVersionMatch[1]), 
      fix: parseInt(latestVersionMatch[2]) 
    };
    // Compare the version numbers (major, minor and fix)
    // 1. Is the current version older than the latest version?
    if (
      current.major < latest.major ||
      (current.major === latest.major && current.minor < latest.minor) ||
      (current.major === latest.major && current.minor === latest.minor && current.fix < latest.fix)
    ) {
      // In this case, we can advise the user to update to the latest version
      return {
        isSuccess: true,
        isLatest: false,
        latestVersion: latestVersion
      };
    }
    // 2. Is the current version the same as the latest version?
    if (current.major === latest.major && current.minor === latest.minor && current.fix === latest.fix) {
      // In this case, the current version is the latest version
      // We can congratulate the user and inform that the current version is the latest version
      return {
        isSuccess: true,
        isLatest: true,
        latestVersion: latestVersion
      };
    }
    // 3. The current version is newer than the latest version (are we testing a development version?)
    return {
      isSuccess: false,
      errorMessage: `Strange, the current version is older than the latest version.`
    };
  } catch (error) {
    return { 
      isSuccess: false,
      errorMessage: `Failed to check the latest version of the Org Check plugin due to an unexpected error: ${error}.`
    };
  }
}