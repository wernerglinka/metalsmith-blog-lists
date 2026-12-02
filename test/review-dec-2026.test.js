import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import Metalsmith from 'metalsmith';
import plugin from '../src/index.js';

/**
 * Run the plugin on in-memory files with a real Metalsmith instance
 * @param {Object} files - Metalsmith files object
 * @param {Object} [options] - Plugin options
 * @returns {Promise<Object>} The Metalsmith metadata after the plugin ran
 */
const run = (files, options) =>
  new Promise((resolve, reject) => {
    const metalsmith = Metalsmith(import.meta.dirname);
    plugin(options)(files, metalsmith, (error) => (error ? reject(error) : resolve(metalsmith.metadata())));
  });

const titles = (posts) => posts.map((post) => post.title);

describe('December 2026 review', () => {
  it('only treats files whose path starts with the blog directory as posts', async () => {
    const metadata = await run({
      'blog/a.md': { title: 'A', date: '2026-01-01' },
      'docs/blog/b.md': { title: 'B', date: '2026-01-02' },
      'my-blog/c.md': { title: 'C', date: '2026-01-03' },
      'blog.md': { title: 'Index', date: '2026-01-04' }
    });

    assert.deepEqual(titles(metadata.allSortedBlogPosts), ['A']);
  });

  it('matches a nested blog directory from the start of the path', async () => {
    const metadata = await run(
      {
        'content/blog/a.md': { title: 'A', date: '2026-01-01' },
        'other/content/blog/b.md': { title: 'B', date: '2026-01-02' }
      },
      { blogDirectory: './content/blog' }
    );

    assert.deepEqual(titles(metadata.allSortedBlogPosts), ['A']);
  });

  it('only removes the extension at the end of the path', async () => {
    const permalinks = await run({ 'blog/my.md-notes.md': { title: 'A', date: '2026-01-01' } });
    assert.equal(permalinks.allSortedBlogPosts[0].path, 'blog/my.md-notes');

    const plain = await run({ 'blog/my.md-notes.md': { title: 'A', date: '2026-01-01' } }, { usePermalinks: false });
    assert.equal(plain.allSortedBlogPosts[0].path, 'blog/my.md-notes.html');
  });

  it('sorts featured posts without an order as order 0, in a stable way', async () => {
    const files = {
      'blog/a.md': { title: 'A', date: '2026-01-01', featuredBlogpost: true, featuredBlogpostOrder: 2 },
      'blog/b.md': { title: 'B', date: '2026-01-02', featuredBlogpost: true },
      'blog/c.md': { title: 'C', date: '2026-01-03', featuredBlogpost: true, featuredBlogpostOrder: 1 },
      'blog/d.md': { title: 'D', date: '2026-01-04', featuredBlogpost: true, featuredBlogpostOrder: '3' }
    };

    const asc = await run({ ...files }, { featuredPostOrder: 'asc', featuredQuantity: 10 });
    assert.deepEqual(titles(asc.featuredBlogPosts), ['B', 'C', 'A', 'D']);

    const desc = await run({ ...files }, { featuredPostOrder: 'desc', featuredQuantity: 10 });
    assert.deepEqual(titles(desc.featuredBlogPosts), ['D', 'A', 'C', 'B']);
  });

  it('sorts posts without a valid date as oldest and keeps them out of the annual list', async () => {
    const metadata = await run({
      'blog/a.md': { title: 'A', date: '2026-03-01' },
      'blog/b.md': { title: 'B' },
      'blog/c.md': { title: 'C', date: '2025-03-01' },
      'blog/d.md': { title: 'D', date: 'not a date' }
    });

    assert.deepEqual(titles(metadata.allSortedBlogPosts), ['B', 'D', 'C', 'A']);
    assert.deepEqual(titles(metadata.latestBlogPosts), ['A', 'C', 'D']);
    assert.deepEqual(
      metadata.annualizedBlogPosts.map((entry) => [entry.year, titles(entry.posts)]),
      [
        ['2026', ['A']],
        ['2025', ['C']]
      ]
    );
  });

  it('passes an error to the callback instead of throwing', async () => {
    await assert.rejects(run({ 'blog/a.md': null }), TypeError);
  });
});
