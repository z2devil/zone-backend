import mongoose from 'mongoose';
import { BaseDocument, schemaFactory } from './base.model';
import {
  NOTE_TYPE,
  NOTE_VISIBILITY,
  NoteType,
  NoteVisibility,
} from '../../constant/note';

export interface NoteDocument extends BaseDocument {
  content: string;
  author: mongoose.Schema.Types.ObjectId;
  viewCount: number;
  bannerPath: string;
  title: string;
  tags: mongoose.Schema.Types.ObjectId[];
  visibility: NoteVisibility;
  type: NoteType;
  /** 作品的入口链接；笔记没有。 */
  link?: string;
}

const noteSchema = schemaFactory({
  content: {
    type: String,
    required: true,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  viewCount: {
    type: Number,
    default: 0,
  },
  bannerPath: {
    type: String,
    required: false,
  },
  visibility: {
    type: String,
    enum: Object.values(NOTE_VISIBILITY),
    default: NOTE_VISIBILITY.public,
    required: true,
  },
  type: {
    type: String,
    enum: Object.values(NOTE_TYPE),
    default: NOTE_TYPE.note,
    required: true,
  },
  link: {
    type: String,
    required: false,
  },
  title: {
    type: String,
    required: false,
  },
  tags: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tag',
    },
  ],
});

noteSchema.index({ isDeleted: 1, createdAt: -1 });
noteSchema.index({ isDeleted: 1, tags: 1, createdAt: -1 });
noteSchema.index({ isDeleted: 1, visibility: 1, createdAt: -1 });
noteSchema.index({ isDeleted: 1, author: 1, createdAt: -1 });

const NoteModel = mongoose.model<NoteDocument>('Note', noteSchema);

export default NoteModel;
