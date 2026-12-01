import {
  object,
  string,
  array,
  union,
  enum as zodEnum,
  RefinementCtx,
  ZodIssueCode,
} from 'zod';
import { pageSchema } from './common.schema';

const visibilitySchema = zodEnum(['public', 'private']);

const typeSchema = zodEnum(['note', 'work']);

/** 链接会被前端当作 href 使用，只接受完整的 http(s) 地址。 */
const isHttpUrl = (value: string) => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
};

const linkSchema = string()
  .trim()
  .max(2048, { message: '作品链接最多2048个字符' })
  .refine(isHttpUrl, { message: '作品链接必须是 http(s) 地址' });

/** 链接只属于作品：作品必须有，其余情况不能带。 */
const checkWorkLink = (
  body: { type?: 'note' | 'work'; link?: string },
  ctx: RefinementCtx
) => {
  if (body.type === 'work' && !body.link) {
    ctx.addIssue({
      code: ZodIssueCode.custom,
      path: ['link'],
      message: '作品必须填写链接',
    });
  }
  if (body.type !== 'work' && body.link !== undefined) {
    ctx.addIssue({
      code: ZodIssueCode.custom,
      path: ['link'],
      message: '只有作品可以填写链接',
    });
  }
};

// 查找笔记参数
export const findNoteSchema = object({
  params: object({
    _id: string({ required_error: '缺少id' }).min(1),
  }).strict(),
});

// 查找笔记列表参数
export const findNotesSchema = object({
  query: union([
    pageSchema
      .extend({
        search: string({ required_error: '缺少搜索内容' })
          .max(100, '搜索内容最多100个字符')
          .optional(),
        tags: string().optional(),
      })
      .strict(),
    object({
      _id: string({ required_error: '缺少id' }),
    }).strict(),
  ]),
});

// 查找相邻笔记参数
export const findAdjacentSchema = object({
  params: object({
    _id: string({ required_error: '缺少id' }).min(1),
  }).strict(),
});

// 发表笔记参数
export const createNoteSchema = object({
  body: object({
    title: string({ required_error: '缺少标题' })
      .min(1, {
        message: '标题字数必须大于0',
      })
      .max(150, {
        message: '标题字数必须小于150',
      }),
    content: string({ required_error: '缺少内容' }).min(1, {
      message: '内容字数必须大于0',
    }),
    bannerPath: string().optional(),
    visibility: visibilitySchema.default('public'),
    type: typeSchema.default('note'),
    link: linkSchema.optional(),
    tags: array(string())
      .max(5, {
        message: '标签最多5个',
      })
      .optional(),
  }).superRefine(checkWorkLink),
});

// 删除笔记参数
export const removeNoteSchema = object({
  body: object({
    _id: string({ required_error: '缺少id' }).min(1),
  }).strict(),
});

// 阅读笔记参数
export const viewNoteSchema = object({
  query: object({
    _id: string({ required_error: '缺少id' }).min(1),
  }).strict(),
});

// 修改笔记参数
export const updateNoteSchema = object({
  body: object({
    _id: string({ required_error: '缺少id' }).min(1),
    content: string({ required_error: '缺少内容' }).min(1, {
      message: '内容字数必须大于0',
    }),
    title: string({ required_error: '缺少标题' })
      .min(1, {
        message: '标题字数必须大于0',
      })
      .max(150, {
        message: '标题字数必须小于150',
      }),
    bannerPath: string().optional(),
    visibility: visibilitySchema.optional(),
    type: typeSchema.optional(),
    link: linkSchema.optional(),
    tags: array(string())
      .max(5, {
        message: '标签最多5个',
      })
      .optional(),
  }).superRefine(checkWorkLink),
});
