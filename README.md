# Metalsmith Blog Lists

A metalsmith plugin to provide various blog lists

[![metalsmith: plugin][metalsmith-badge]][metalsmith-url]
[![npm: version][npm-badge]][npm-url]
[![license: ISC][license-badge]][license-url]
[![coverage][coverage-badge]][coverage-url]
[![ESM][modules-badge]][npm-url]

This package is **ESM-only** and requires Node >= 22. CommonJS projects on Node 22.12 or newer can still load it, because Node can load ES modules from CommonJS there; the plugin is the `default` property of the loaded module.

## Features

The plugin adds the following lists to the metadata to enable various blog widgets on any page.

- All Blogs
- Recent Blogs
- Featured Blogs
- Annualized Blogs List

The following properties must be defined in the frontmatter:

```yaml
post:
  title: 'Post Title'
  excerpt: 'A brief description of the post'
  date: '2024-01-15'
  author: 'Author Name'
  image: '/images/post-image.jpg'
```

`post` is the default name of the blog properties object. It may be changed by setting the `blogObject` option.

The lists may be used to show all blog posts by a particular author.

### All Blog Posts

The plugin provides array `allSortedBlogPosts`, sorted by date, oldest first. A post without a valid date is sorted as the oldest.

Every entry in the four lists has the same shape: `title`, `excerpt`, `date` (a `Date` object), `author`, `path`, `image` and `order` (the post's `featuredBlogpostOrder`). The `path` is the file's path in the build without a leading slash, for example `blog/my-post`; see the `usePermalinks` option.

Every file under the blog directory counts as a post, whatever its extension, so keep images and other assets out of that directory. It can be used when the whole list of blog posts is not available, for example, when using pagination, NOT all blog posts are available on a paginated page.

### Latest Blogs

The plugin provides array `latestBlogPosts`, newest first. The number of blog posts listed is determined by option `latestQuantity`.

### Featured Blogs

The plugin provides array `featuredBlogPosts`. Blog posts can specify, in their Frontmatter, that the post be listed and in what position of the list. The posts are sorted by `featuredBlogpostOrder`, a missing order counting as 0, in the direction given by `featuredPostOrder`, and then cut to `featuredQuantity`.

### Annualized Blogs List

The plugin provides array `annualizedBlogPosts`. Each entry is an object `{ year, posts }`, where `year` is a string such as `'2026'` and `posts` holds that year's posts, oldest first. The years are listed newest first. The year is taken from the post's date in UTC. Posts without a valid date are left out of this list.

### Nested Blog Properties

The plugin also supports getting blog properties from a nested object in your frontmatter. This is useful when you want to organize your blog-related properties under a single object. For example:

```yaml
---
title: 'Page Title' # Regular page title
blog:
  title: 'Blog Post Title' # Blog-specific title
  excerpt: 'This is the blog excerpt'
  date: '2023-01-15'
  featuredBlogpost: true
  featuredBlogpostOrder: 1
---
```

To use this structure, set the `blogObject` option to the name of the nested object (e.g., `"blog"`). The plugin will first look for properties inside that object and fall back to direct properties if not found.

## Installation

NPM:

```
npm install metalsmith-blog-lists
```

Yarn:

```
yarn add metalsmith-blog-lists
```

## Usage

For blogs intended to be featured, add the following fields to their frontmatter:

```yaml
---
featuredBlogpost: true
featuredBlogpostOrder: <integer>
---
```

Pass `metalsmith-blog-lists` to `metalsmith.use` :

```js
import blogLists from 'metalsmith-blog-lists';

metalsmith.use(
  blogLists({
    latestQuantity: 4,
    featuredQuantity: 2,
    featuredPostOrder: 'desc',
    fileExtension: '.md',
    blogDirectory: './blog',
    blogObject: '' // For nested blog properties (e.g., thisFile.blog.title), use "blog"
  })
);
```

## Options

| Option            | Type    | Default  | Description                                                                                                                                               |
| ----------------- | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| latestQuantity    | Number  | 3        | The number of latest blog posts to display. Anything but a positive integer falls back to the default                                                     |
| featuredQuantity  | Number  | 3        | The number of featured blog posts to display. Anything but a positive integer falls back to the default                                                   |
| featuredPostOrder | String  | 'desc'   | The order in which featured blog posts are displayed: "asc" or "desc"                                                                                     |
| fileExtension     | String  | '.md'    | The extension removed from (or replaced in) each post's `path`. It does not select files: every file under `blogDirectory` is a post                      |
| blogDirectory     | String  | './blog' | The path relative to the Metalsmith source directory containing the blog posts (e.g., "./blog", "./content/blog")                                         |
| blogObject        | String  | 'post'   | The name of the blog object in frontmatter for nested properties (e.g., "post" for thisFile.post.title)                                                   |
| usePermalinks     | Boolean | true     | When true, `path` has the extension and a trailing `/index` removed (e.g., 'blog/post'). When false, the extension is replaced with .html (e.g., 'blog/post.html') |

> **Note:** The `blogDirectory` option supports both root-level blogs (`"./blog"`) and subdirectory blogs (`"./content/blog"`). The `./` prefix and a trailing slash are optional. A file is a post when its path starts with this directory, so `./blog` does not match `docs/blog/post.md`.

> **Note:** The `blogObject` option lets you work with nested blog properties in your frontmatter. When set to a non-empty string (e.g., `"blog"`), the plugin will look for properties inside that object (e.g., `thisFile.blog.title`). If not found or if `blogObject` is empty, it falls back to direct properties (e.g., `thisFile.title`).

## Examples

_Using a Nunjucks template_

### Display an annualized blog archive

```js
{% for theYear in annualizedBlogPosts %}
  {{theYear.year}}
  <ul>
  {% for post in theYear.posts %}
    <li>
      <a href="/{{post.path}}">{{post.title}}</a>
      <p>{{post.date}}</p>
      <p>{{post.author}}</p>
    </li>
  {% endfor %}
  </ul>
{% endfor %}
```

### Display a featured blog list

```js
<ul>
  {% for post in featuredBlogPosts %}
  <li>
    <a href="/{{post.path}}">{{post.title}}</a>
    <p>{{post.date | blogDate}}
    <p>{{post.author}}</p>
  </li>
  {% endfor%}
</ul>
```

## Debug

To enable debug logs, set the `DEBUG` environment variable to `metalsmith-blog-lists`:

```bash
DEBUG=metalsmith-blog-lists node metalsmith.js
```

### CLI usage

To use this plugin with the Metalsmith CLI, add `metalsmith-blog-lists` to the `plugins` key in your `metalsmith.json` file:

```json
{
  "plugins": [
    {
      "metalsmith-blog-lists": {
        "latestQuantity": 4,
        "featuredQuantity": 2,
        "featuredPostOrder": "desc",
        "fileExtension": ".md",
        "blogDirectory": "./blog",
        "blogObject": ""
      }
    }
  ]
}
```

## Test Coverage

This project maintains high statement and line coverage for the source code. Coverage is measured with Node's native test runner (`node --test --experimental-test-coverage`).

## Author

[werner@glinka.co](https://github.com/wernerglinka)

## License

[ISC](LICENSE)

[npm-badge]: https://img.shields.io/npm/v/metalsmith-blog-lists.svg
[npm-url]: https://www.npmjs.com/package/metalsmith-blog-lists
[metalsmith-badge]: https://img.shields.io/badge/metalsmith-plugin-green.svg?longCache=true
[metalsmith-url]: https://metalsmith.io
[license-badge]: https://img.shields.io/github/license/wernerglinka/metalsmith-blog-lists
[license-url]: LICENSE
[coverage-badge]: https://img.shields.io/badge/test%20coverage-96%25-brightgreen
[coverage-url]: #test-coverage
[modules-badge]: https://img.shields.io/badge/module-ESM-blue
