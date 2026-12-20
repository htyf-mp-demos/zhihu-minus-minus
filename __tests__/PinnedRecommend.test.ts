import {
  createPinnedQuestionFeedItem,
  isPinnedQuestionDuplicate,
  prependPinnedQuestion,
} from '@/utils/pinnedRecommend';
import type {FeedItem} from '@/api/zhihu';
import {applyFeedFilter, isCollapsedGroup, type FeedFilterRules} from '@/utils/feedFilter';

const baseItem = (id: string, questionId = id): FeedItem => ({
  id,
  questionId,
  title: `问题 ${id}`,
  author: {id: '', name: '', avatar: ''},
  excerpt: '',
  content: '',
  image: null,
  voteCount: 0,
  commentCount: 0,
  voted: 0,
  type: 'questions',
  topics: [],
});

test('creates the pinned recommendation from question metadata', () => {
  const item = createPinnedQuestionFeedItem({
    id: 642479445,
    title: '置顶问题',
    answer_count: 12,
  });
  expect(item).toMatchObject({
    id: '642479445',
    questionId: '642479445',
    title: '置顶问题',
    actionText: '置顶推荐',
    answerCount: 12,
  });
});

test('does not create a pinned item before question metadata is available', () => {
  expect(createPinnedQuestionFeedItem(undefined)).toBeNull();
  expect(createPinnedQuestionFeedItem(null)).toBeNull();
});

test('keeps the pinned question first and removes feed duplicates', () => {
  const pinned = baseItem('642479445');
  const result = prependPinnedQuestion(
    [baseItem('1'), baseItem('answer-1', '642479445'), baseItem('2')],
    pinned,
  );
  expect(result.map(item => item.id)).toEqual(['642479445', '1', '2']);
});

test('removes a pinned duplicate before it can create a phantom collapsed row', () => {
  const pinned = baseItem('642479445');
  const duplicate = {
    ...baseItem('answer-1', pinned.questionId),
    type: 'answers' as const,
    answerType: 'PAID',
  };
  const rules: FeedFilterRules = {
    blockPaid: true,
    blockAdPlatform: false,
    blockZhihuSchool: false,
    blockWeChat: false,
    blockLabeled: false,
    blockOrgAuthor: false,
    blockAdvertiser: false,
    enableQuality: false,
    qualityLevel: 'standard',
    keepFollowing: false,
    keepUpvotedByFollowee: false,
  };

  const onlyDuplicate = [duplicate].filter(item => !isPinnedQuestionDuplicate(item, pinned));
  expect(applyFeedFilter(onlyDuplicate, rules, 'collapse')).toEqual([]);

  const anotherPaidAnswer = {...baseItem('answer-2', 'another-question'), type: 'answers' as const, answerType: 'PAID'};
  const visible = [duplicate, anotherPaidAnswer].filter(item => !isPinnedQuestionDuplicate(item, pinned));
  const collapsed = applyFeedFilter(visible, rules, 'collapse');
  expect(collapsed).toHaveLength(1);
  expect(isCollapsedGroup(collapsed[0])).toBe(true);
  if (isCollapsedGroup(collapsed[0])) {
    expect(collapsed[0].items.map(item => item.id)).toEqual(['answer-2']);
  }
});
