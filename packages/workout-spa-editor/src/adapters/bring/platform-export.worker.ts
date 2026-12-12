import { createInThreadPlatformExportReader } from "./in-thread-platform-export-reader";
import type { ReaderWorkerAnswer } from "./worker-platform-export-reader";

type WorkerScope = {
  onmessage: ((event: MessageEvent<{ files: File[] }>) => void) | null;
  postMessage: (answer: ReaderWorkerAnswer | { failed: true }) => void;
};

const scope = self as unknown as WorkerScope;
const reader = createInThreadPlatformExportReader();

scope.onmessage = (event) => {
  reader
    .read(event.data.files, (progress) => scope.postMessage({ progress }))
    .then(
      (reading) => scope.postMessage({ reading }),
      () => scope.postMessage({ failed: true })
    );
};
