import type {FeedItem} from '@/api/zhihu';

export const PINNED_RECOMMEND_QUESTION_ID = '642479445';

type QuestionData = {
  id?: string | number;
  title?: string;
  excerpt?: string;
  detail?: string;
  answer_count?: number;
  comment_count?: number;
  follower_count?: number;
  topics?: Array<{id: string | number; name: string}>;
};

export function createPinnedQuestionFeedItem(
  question: QuestionData | null | undefined,
): FeedItem | null {
  if (!question) return null;
  const id = String(question.id ?? PINNED_RECOMMEND_QUESTION_ID);
  if (!question.title?.trim()) return null;

  return {
    id,
    isIdStable: true,
    questionId: id,
    title: question.title,
    actionText: '置顶推荐',
    author: {
      id: '',
      name: '知乎问题',
      avatar:
        'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
    },
    excerpt: question.excerpt || question.detail || '',
    content: question.detail || '',
    image: null,
    voteCount: 0,
    commentCount: question.comment_count || 0,
    voted: 0,
    type: 'questions',
    topics:
      question.topics?.map(topic => ({
        id: String(topic.id),
        name: topic.name,
      })) || [],
    answerCount: question.answer_count || 0,
    followerCount: question.follower_count || 0,
  };
}

export function prependPinnedQuestion(
  items: FeedItem[],
  pinned: FeedItem | null | undefined,
): FeedItem[] {
  if (!pinned) return items;
  return [pinned, ...items.filter(item => !isPinnedQuestionDuplicate(item, pinned))];
}

export function isPinnedQuestionDuplicate(
  item: {id: string; questionId?: string; type?: string},
  pinned: Pick<FeedItem, 'id' | 'questionId'>,
): boolean {
  return (
    (Boolean(pinned.questionId) && item.questionId === pinned.questionId) ||
    (item.type === 'questions' && item.id === pinned.id)
  );
}
