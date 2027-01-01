export const config = {
  reads: { staticDelay: 0.14, ttl: 8, waitingSlots: 2, maxWait: 1 },
  database: {
    readSeconds: 0.42,
    writeSeconds: 0.68,
    putSeconds: 0.76,
    patchSeconds: 0.52,
    deleteSeconds: 0.58,
    prices: [35, 65],
    alertSeconds: 1.2,
  },
  failureLimit: 10,
  roundSize: 3,
  intervals: [1, 3, 7, 14, 30],
  weeklyTarget: 4,
  interviewSeconds: 15 * 60,
  historyLimit: 250,
  editorLimit: 16,
  capacity: ["8640000", "3", "2", "30", "2"],
  /** Number of questions shown per module */
  questionsPerModule: 9,

  /** Minimum correct answer ratio to pass a module (0–1) */
  passThreshold: 0.7,

  /** localStorage key used to persist progress */
  storageKey: "archpull-progress",
};
