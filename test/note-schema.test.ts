import assert from 'assert';
import {
  createNoteSchema,
  updateNoteSchema,
} from '../src/api/schema/note.schema';

const note = {
  title: '只给自己看的笔记',
  content: '秘密内容',
};

const created = createNoteSchema.parse({ body: note });
assert.strictEqual(
  created.body.visibility,
  'public',
  '旧客户端不传 visibility 时应默认公开'
);

const privateNote = createNoteSchema.parse({
  body: { ...note, visibility: 'private' },
});
assert.strictEqual(privateNote.body.visibility, 'private');

const updated = updateNoteSchema.parse({
  body: { _id: 'note-id', ...note },
});
assert.strictEqual(
  Object.prototype.hasOwnProperty.call(updated.body, 'visibility'),
  false,
  '更新时省略 visibility 应保留原值'
);

assert.throws(
  () =>
    createNoteSchema.parse({
      body: { ...note, visibility: 'friends-only' },
    }),
  '未知可见性必须被拒绝'
);

// 类型：笔记与作品共用同一资源，作品必须带入口链接。
assert.strictEqual(
  created.body.type,
  'note',
  '旧客户端不传 type 时应默认是笔记'
);

const work = createNoteSchema.parse({
  body: { ...note, type: 'work', link: ' https://example.com/works/demo ' },
});
assert.strictEqual(work.body.type, 'work');
assert.strictEqual(
  work.body.link,
  'https://example.com/works/demo',
  '链接应去掉首尾空白'
);

assert.throws(
  () => createNoteSchema.parse({ body: { ...note, type: 'work' } }),
  '作品缺少链接必须被拒绝'
);
assert.throws(
  () =>
    createNoteSchema.parse({
      body: { ...note, link: 'https://example.com/works/demo' },
    }),
  '笔记不能携带作品链接'
);
assert.throws(
  () => createNoteSchema.parse({ body: { ...note, type: 'page' } }),
  '未知类型必须被拒绝'
);
for (const link of [
  'javascript:alert(1)',
  'data:text/html,<script>alert(1)</script>',
  '//example.com/a',
  '/works/demo',
  'ftp://example.com/a',
]) {
  assert.throws(
    () => createNoteSchema.parse({ body: { ...note, type: 'work', link } }),
    `作品链接只允许 http(s)：${link}`
  );
}

assert.strictEqual(
  Object.prototype.hasOwnProperty.call(updated.body, 'type'),
  false,
  '更新时省略 type 应保留原类型'
);
const updatedWork = updateNoteSchema.parse({
  body: {
    _id: 'note-id',
    ...note,
    type: 'work',
    link: 'https://example.com/works/demo',
  },
});
assert.strictEqual(updatedWork.body.link, 'https://example.com/works/demo');
assert.throws(
  () =>
    updateNoteSchema.parse({ body: { _id: 'note-id', ...note, type: 'work' } }),
  '更新为作品时必须带链接'
);
assert.throws(
  () =>
    updateNoteSchema.parse({
      body: { _id: 'note-id', ...note, link: 'https://example.com/a' },
    }),
  '更新链接时必须同时声明类型为作品'
);

console.log('note schema contract: passed');
