import {
  APPLICATION_STATUSES,
  INTERVIEW_STATUSES,
  JOB_TYPES,
  REMINDER_STATUSES,
} from './constants.js';
import { isValidDateString } from './dateUtils.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return true;
  }
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeExternalUrl(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return false;
  }
  return isValidHttpUrl(value);
}

export function isValidEmail(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return true;
  }
  return EMAIL_REGEX.test(value.trim());
}

export function validateApplication(data) {
  const errors = {};

  if (!data.companyName || !data.companyName.trim()) {
    errors.companyName = 'Company name is required.';
  }

  if (!data.jobRole || !data.jobRole.trim()) {
    errors.jobRole = 'Job role is required.';
  }

  if (!data.jobType || !JOB_TYPES.includes(data.jobType)) {
    errors.jobType = 'Please select a valid job type.';
  }

  if (!isValidDateString(data.applicationDate)) {
    errors.applicationDate = 'Please select a valid application date.';
  }

  if (!data.status || !APPLICATION_STATUSES.includes(data.status)) {
    errors.status = 'Please select a valid status.';
  }

  if (!isValidHttpUrl(data.jobLink)) {
    errors.jobLink = 'Enter a valid URL starting with http:// or https://.';
  }

  if (!isValidHttpUrl(data.companyWebsite)) {
    errors.companyWebsite = 'Enter a valid URL starting with http:// or https://.';
  }

  if (!isValidEmail(data.contactEmail)) {
    errors.contactEmail = 'Enter a valid email address (e.g., recruiter@company.com).';
  }

  return errors;
}

export function validateInterview(data, validApplicationIds = new Set()) {
  const errors = {};

  if (!data.applicationId) {
    errors.applicationId = 'Please select an application.';
  } else if (validApplicationIds.size > 0 && !validApplicationIds.has(data.applicationId)) {
    errors.applicationId = 'Selected application no longer exists.';
  }

  if (!data.round || !data.round.trim()) {
    errors.round = 'Interview round is required.';
  }

  if (!isValidDateString(data.date)) {
    errors.date = 'Please select a valid interview date.';
  }

  if (!data.status || !INTERVIEW_STATUSES.includes(data.status)) {
    errors.status = 'Please select an interview status.';
  }

  if (
    data.meetingLinkOrLocation &&
    /^https?:\/\//i.test(data.meetingLinkOrLocation.trim()) &&
    !isValidHttpUrl(data.meetingLinkOrLocation)
  ) {
    errors.meetingLinkOrLocation = 'Enter a valid meeting URL or plain office address.';
  }

  return errors;
}

export function validateReminder(data, validApplicationIds = new Set()) {
  const errors = {};

  if (!data.applicationId) {
    errors.applicationId = 'Please select a related application.';
  } else if (validApplicationIds.size > 0 && !validApplicationIds.has(data.applicationId)) {
    errors.applicationId = 'Selected application no longer exists.';
  }

  if (!data.title || !data.title.trim()) {
    errors.title = 'Reminder title is required.';
  }

  if (!isValidDateString(data.date)) {
    errors.date = 'Please select a valid reminder date.';
  }

  if (!data.status || !REMINDER_STATUSES.includes(data.status)) {
    errors.status = 'Please select a valid reminder status.';
  }

  return errors;
}
