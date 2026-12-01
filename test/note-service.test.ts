import assert from 'assert';
import NoteModel from '../src/api/models/note.model';
import {
  findNote,
  removeNote,
  updateNote,
} from '../src/api/service/note.service';

const model = NoteModel as any;

async function run() {
  const originals = {
    findOne: model.findOne,
    findOneAndUpdate: model.findOneAndUpdate,
    updateOne: model.updateOne,
  };

  try {
    let query: any;
    let findOptions: any;
    let findProjection = '';
    model.findOne = (filter: unknown, projection: string, options: any) => {
      query = filter;
      findProjection = projection;
      findOptions = options;
      return Promise.resolve(null);
    };
    await findNote({ _id: 'note-1' } as any, 'user-1');
    // 列表与详情都要返回类型和作品链接，前端据此决定卡片的去向。
    assert.ok(findProjection.split(' ').includes('type'));
    assert.ok(findProjection.split(' ').includes('link'));
    // 作者信息只暴露公开字段，不返回邮箱与角色等级。
    const authorPopulate = findOptions.populate.find(
      (item: any) => item.path === 'author'
    );
    assert.deepStrictEqual(authorPopulate.select, ['nickname', 'avatarPath']);
    assert.deepStrictEqual(query, {
      $and: [
        { _id: 'note-1', isDeleted: false },
        {
          $or: [
            { visibility: 'public' },
            { visibility: { $exists: false } },
            { visibility: 'private', author: 'user-1' },
          ],
        },
      ],
    });

    let updateQuery: any;
    let updateDoc: any;
    model.findOneAndUpdate = (filter: unknown, update: unknown) => {
      updateQuery = filter;
      updateDoc = update;
      return Promise.resolve(null);
    };
    await updateNote('note-1', 'user-1', { title: 'updated' } as any);
    assert.deepStrictEqual(updateQuery, {
      _id: 'note-1',
      author: 'user-1',
      isDeleted: false,
    });
    assert.strictEqual(updateDoc.$set.title, 'updated');
    assert.strictEqual(
      updateDoc.$unset,
      undefined,
      '未声明类型的更新不应动作品链接'
    );

    // 作品改回笔记时清掉链接，避免留下一条不再展示的入口地址。
    await updateNote('note-1', 'user-1', { type: 'note' } as any);
    assert.strictEqual(updateDoc.$set.type, 'note');
    assert.deepStrictEqual(updateDoc.$unset, { link: 1 });

    await updateNote('note-1', 'user-1', {
      type: 'work',
      link: 'https://example.com/works/demo',
    } as any);
    assert.strictEqual(updateDoc.$set.link, 'https://example.com/works/demo');
    assert.strictEqual(updateDoc.$unset, undefined);

    let removeQuery: any;
    model.updateOne = (filter: unknown) => {
      removeQuery = filter;
      return Promise.resolve({ matchedCount: 1 });
    };
    await removeNote('note-1', 'user-1');
    assert.deepStrictEqual(removeQuery, {
      _id: 'note-1',
      author: 'user-1',
      isDeleted: false,
    });
  } finally {
    model.findOne = originals.findOne;
    model.findOneAndUpdate = originals.findOneAndUpdate;
    model.updateOne = originals.updateOne;
  }
}

run()
  .then(() => console.log('note service contract: passed'))
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
