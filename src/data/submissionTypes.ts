import { SubmissionType } from '../types';

export const SUBMISSION_LABELS: Record<SubmissionType, { bn: string; en: string }> = {
  complaint: { bn: 'অভিযোগ', en: 'Complaint' },
  advice: { bn: 'পরামর্শ', en: 'Advice' },
  opinion: { bn: 'মতামত', en: 'Opinion' },
};

export const SUBMISSION_TYPES: SubmissionType[] = ['complaint', 'advice', 'opinion'];
