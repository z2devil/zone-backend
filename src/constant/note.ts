export const NOTE_VISIBILITY = {
  public: 'public',
  private: 'private',
} as const;

export type NoteVisibility =
  (typeof NOTE_VISIBILITY)[keyof typeof NOTE_VISIBILITY];

/**
 * 笔记与作品共用同一资源。作品的正文放在站外的独立页面，
 * 这里只保存卡片信息和入口链接；历史数据没有 type，按笔记处理。
 */
export const NOTE_TYPE = {
  note: 'note',
  work: 'work',
} as const;

export type NoteType = (typeof NOTE_TYPE)[keyof typeof NOTE_TYPE];
