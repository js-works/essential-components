import type { UploadFunction } from '@local/mantine-kit/upload';

export { fakeUpload };

// A made-up upload: nothing is sent, the progress is made up, the result a made-up id.
const fakeUpload: UploadFunction = ({ file, signal, onProgress }) =>
  new Promise((resolve, reject) => {
    let progress = 0;

    const timer = setInterval(() => {
      progress = Math.min(1, progress + 0.1);
      onProgress(progress);

      if (progress === 1) {
        clearInterval(timer);
        resolve(`id-${file.name}`);
      }
    }, 150);

    signal.addEventListener('abort', () => {
      clearInterval(timer);
      reject(signal.reason);
    });
  });
