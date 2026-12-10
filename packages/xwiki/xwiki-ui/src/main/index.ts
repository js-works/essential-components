import { createRestAttachmentService } from './core/rest.js';
import { createXWikiAttachmentManagerClass } from './element/create-attachment-manager-class.js';

export type * from './api/attachment-manager.js';
export type * from './api/i18n.js';
export type * from './api/texts.js';
export { createRestAttachmentService, createXWikiAttachmentManagerClass };
