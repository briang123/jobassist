// Main type exports
export * from './data';
export * from './dom';
export * from './errors';
export * from './events';
export * from './managers';

// Re-export commonly used types
export type { Education, Experience, PersonalInfo, ProfileData, SkillsData } from './data';
export type { AppError, AsyncResult, ErrorHandler, Result } from './errors';
export type { Manager, ManagerRegistry } from './managers';
