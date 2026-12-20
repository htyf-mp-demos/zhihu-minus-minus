import {
  getNeighborAnswerIds,
  getRichContentQueryKey,
  hasInlineRichContent,
  hasReusableAnswerDetail,
} from '../src/features/rich-content/queryPolicy';

test('recognizes reusable inline rich content', () => {
  expect(hasInlineRichContent('<p>完整正文</p>')).toBe(true);
  expect(hasInlineRichContent([{type: 'text', content: '想法'}])).toBe(true);
  expect(hasInlineRichContent('   ')).toBe(false);
  expect(hasInlineRichContent([])).toBe(false);
});

test('only reuses complete free and untruncated answers', () => {
  const answer = {
    type: 'answer',
    content: '<p>完整正文</p>',
    author: {id: 'author'},
    question: {id: 'question'},
  };
  expect(hasReusableAnswerDetail(answer)).toBe(true);
  expect(hasReusableAnswerDetail({...answer, content_need_truncated: true})).toBe(false);
  expect(hasReusableAnswerDetail({...answer, answer_type: 'paid'})).toBe(false);
  expect(hasReusableAnswerDetail({...answer, question: undefined})).toBe(false);
});

test('shares canonical detail query keys', () => {
  expect(getRichContentQueryKey('answers', '1')).toEqual(['answer-detail', '1']);
  expect(getRichContentQueryKey('articles', '2')).toEqual(['zhihu-article', '2']);
  expect(getRichContentQueryKey('pins', '3')).toEqual(['pin-detail', '3']);
  expect(getRichContentQueryKey('questions', '4')).toEqual(['question', '4']);
});

test('prefetches only immediate pager neighbors', () => {
  const ids = ['a', 'b', 'c', 'd'];
  expect(getNeighborAnswerIds(ids, 0)).toEqual(['b']);
  expect(getNeighborAnswerIds(ids, 2)).toEqual(['b', 'd']);
  expect(getNeighborAnswerIds(ids, 3)).toEqual(['c']);
});
