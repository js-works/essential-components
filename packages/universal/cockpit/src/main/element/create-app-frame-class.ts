import type { AppFrameClass, AppFrameClassConfig } from '../index.js';
import { AppFrameElementBase } from './app-frame-element-base.js';

export { createAppFrameClass };

/**
 * A new element class with the given config. The app registers it itself, under a tag name of its choice:
 * `customElements.define('app-frame', createAppFrameClass({ theme }))`. Every call creates a new class, because a
 * registry accepts each class only once.
 */
function createAppFrameClass(config: AppFrameClassConfig = {}): AppFrameClass {
  return class extends AppFrameElementBase {
    constructor() {
      super(config);
    }
  };
}
