/**
 * Sorting utilities for metalsmith-blog-lists plugin
 *
 * This file provides utilities for sorting blog post collections:
 * - Date-based sorting for chronological ordering
 * - Order-based sorting for featured posts
 * - Year extraction and grouping utilities
 */

/**
 * Timestamp of a post for sorting. A missing or unparsable date gives NaN,
 * which makes a comparator inconsistent, so such posts count as oldest.
 * @param {Object} post - Blog post object with date property
 * @returns {number} Milliseconds since the epoch, or -Infinity
 */
const timeOf = (post) => {
  const time = post.date instanceof Date ? post.date.getTime() : Number.NaN;
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
};

/**
 * Order value of a featured post. A missing or non-numeric
 * featuredBlogpostOrder counts as 0.
 * @param {Object} post - Blog post object with order property
 * @returns {number} Numeric order
 */
const orderOf = (post) => {
  const order = Number(post.order);
  return Number.isFinite(order) ? order : 0;
};

/**
 * Sort blog posts by date (oldest to newest)
 * Posts without a valid date come first.
 * Returns a new sorted array without mutating the input
 *
 * @param {Array} posts - Array of blog post objects with date property
 * @returns {Array} New sorted array of posts
 */
export const sortByDate = (posts) => {
  return [...posts].sort((a, b) => {
    const timeA = timeOf(a);
    const timeB = timeOf(b);
    return timeA === timeB ? 0 : timeA < timeB ? -1 : 1;
  });
};

/**
 * Sort featured posts by their order property (low to high)
 * Returns a new sorted array without mutating the input
 *
 * @param {Array} posts - Array of featured blog post objects with order property
 * @returns {Array} New sorted array of posts
 */
export const sortByOrder = (posts) => {
  return [...posts].sort((a, b) => {
    return orderOf(a) - orderOf(b);
  });
};

/**
 * Sort annualized posts by newest year first
 * Returns a new sorted array without mutating the input
 *
 * @param {Array} annualizedPosts - Array of year objects with year property
 * @returns {Array} New sorted array by year (newest first)
 */
export const sortByYear = (annualizedPosts) => {
  return [...annualizedPosts].sort((a, b) => {
    const yearA = a.year;
    const yearB = b.year;
    return yearA > yearB ? -1 : yearA < yearB ? 1 : 0;
  });
};
