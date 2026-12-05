import { runCompression, type CompressJob } from "./native-compress-core";
import { runReverse, type ReverseJob } from "./native-reverse-core";

export type CompressWorkerMessage =
  | { type: "progress"; value: number }
  | { type: "status"; text: string }
  | { type: "bytes"; value: number }
  | { type: "storage"; name: string }
  | { type: "done"; blob: Blob; storageName: string | null }
  | { type: "failed"; message: string };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<CompressJob | ReverseJob>) => void) | null;
  postMessage: (message: CompressWorkerMessage) => void;
};

scope.onmessage = (event) => {
  const send = scope.postMessage.bind(scope);
  const job = event.data;
  const events = {
    progress: (value: number) => send({ type: "progress", value }),
    status: (text: string) => send({ type: "status", text }),
    outputBytes: (value: number) => send({ type: "bytes", value }),
    storageFile: (name: string) => send({ type: "storage", name }),
  };
  ("kind" in job ? runReverse(job, events) : runCompression(job, events))
    .then(({ blob, storageName }) => send({ type: "done", blob, storageName }))
    .catch((error: unknown) => send({ type: "failed", message: error instanceof Error ? error.message : String(error) }));
};
