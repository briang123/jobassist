// Event handling types for the Job Application Assistant
import { CoverLetter, CustomField, ProfileData } from './data';

export interface FormEvent extends Event {
  target: HTMLFormElement;
}

export interface InputEvent extends Event {
  target: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
}

export interface FileInputEvent extends Event {
  target: HTMLInputElement & { files: FileList };
}

export interface KeyboardEvent extends Event {
  key: string;
  code: string;
  keyCode: number;
  which: number;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  repeat: boolean;
  isComposing: boolean;
  locale: string;
  location: number;
  getModifierState(key: string): boolean;
}

export interface MouseEvent extends Event {
  altKey: boolean;
  button: number;
  buttons: number;
  clientX: number;
  clientY: number;
  ctrlKey: boolean;
  metaKey: boolean;
  movementX: number;
  movementY: number;
  offsetX: number;
  offsetY: number;
  pageX: number;
  pageY: number;
  relatedTarget: EventTarget | null;
  screenX: number;
  screenY: number;
  shiftKey: boolean;
  x: number;
  y: number;
  getModifierState(key: string): boolean;
}

export interface DragEvent extends MouseEvent {
  dataTransfer: DataTransfer;
}

export interface ClipboardEvent extends Event {
  clipboardData: DataTransfer | null;
}

export interface FocusEvent extends Event {
  relatedTarget: EventTarget | null;
}

export interface ChangeEvent extends Event {
  target: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
}

export interface SubmitEvent extends Event {
  target: HTMLFormElement;
}

export interface CustomEvent extends Event {
  detail: unknown;
}

// Custom event types for the application
export interface ProfileChangeEvent extends CustomEvent {
  detail: {
    profileName: string;
    profileData: ProfileData;
  };
}

export interface DataUpdateEvent extends CustomEvent {
  detail: {
    section: string;
    data: Record<string, unknown>;
  };
}

export interface FileUploadEvent extends CustomEvent {
  detail: {
    file: File;
    type: 'resume' | 'cover-letter' | 'template';
  };
}

export interface ExportEvent extends CustomEvent {
  detail: {
    format: 'json' | 'pdf' | 'docx' | 'markdown';
    data: Record<string, unknown>;
  };
}

export interface ImportEvent extends CustomEvent {
  detail: {
    data: Record<string, unknown>;
    type: 'profile' | 'full-backup' | 'resume';
  };
}

export interface CoverLetterEvent extends CustomEvent {
  detail: {
    action: 'create' | 'edit' | 'delete' | 'duplicate' | 'export';
    letterId?: string;
    data?: CoverLetter;
  };
}

export interface CustomFieldEvent extends CustomEvent {
  detail: {
    action: 'create' | 'edit' | 'delete' | 'move';
    fieldId?: string;
    data?: CustomField;
  };
}

// Event handler types
export type EventHandler<T extends Event = Event> = (event: T) => void;
export type FormEventHandler = EventHandler<FormEvent>;
export type InputEventHandler = EventHandler<InputEvent>;
export type FileInputEventHandler = EventHandler<FileInputEvent>;
export type KeyboardEventHandler = EventHandler<KeyboardEvent>;
export type MouseEventHandler = EventHandler<MouseEvent>;
export type DragEventHandler = EventHandler<DragEvent>;
export type ClipboardEventHandler = EventHandler<ClipboardEvent>;
export type FocusEventHandler = EventHandler<FocusEvent>;
export type ChangeEventHandler = EventHandler<ChangeEvent>;
export type SubmitEventHandler = EventHandler<SubmitEvent>;
export type CustomEventHandler<T = unknown> = EventHandler<CustomEvent & { detail: T }>;

// Application-specific event handler types
export type ProfileChangeEventHandler = CustomEventHandler<ProfileChangeEvent['detail']>;
export type DataUpdateEventHandler = CustomEventHandler<DataUpdateEvent['detail']>;
export type FileUploadEventHandler = CustomEventHandler<FileUploadEvent['detail']>;
export type ExportEventHandler = CustomEventHandler<ExportEvent['detail']>;
export type ImportEventHandler = CustomEventHandler<ImportEvent['detail']>;
export type CoverLetterEventHandler = CustomEventHandler<CoverLetterEvent['detail']>;
export type CustomFieldEventHandler = CustomEventHandler<CustomFieldEvent['detail']>;
