import assert from 'assert';
import NoteModel from '../src/api/models/note.model';

const visibility = NoteModel.schema.path('visibility') as any;
assert.ok(visibility, 'Note 模型必须持久化 visibility');
assert.strictEqual(visibility.options.default, 'public');
assert.deepStrictEqual(visibility.options.enum, ['public', 'private']);

const type = NoteModel.schema.path('type') as any;
assert.ok(type, 'Note 模型必须持久化 type');
assert.strictEqual(
  type.options.default,
  'note',
  '历史数据与旧客户端按笔记处理'
);
assert.deepStrictEqual(type.options.enum, ['note', 'work']);
assert.ok(NoteModel.schema.path('link'), 'Note 模型必须持久化作品链接');

const indexes = (
  NoteModel.schema.indexes() as unknown as Array<
    [Record<string, number>, unknown]
  >
).map(([fields]) => fields);
assert.ok(
  indexes.some(
    fields =>
      fields.isDeleted === 1 &&
      fields.visibility === 1 &&
      fields.createdAt === -1
  ),
  '公开流应有 visibility 查询索引'
);
assert.ok(
  indexes.some(
    fields =>
      fields.isDeleted === 1 && fields.author === 1 && fields.createdAt === -1
  ),
  '作者私密流应有 author 查询索引'
);

console.log('note model contract: passed');
