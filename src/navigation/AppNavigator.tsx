import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {useHostSafeAreaInsets, useMenuButtonAvoidance} from '@/platform/hostInsets';
import {useSettingsStore} from '@/store/useSettingsStore';
import {useThemeStore} from '@/store/useThemeStore';
import Colors from '@/constants/Colors';
import Home from '@/app/(tabs)/index';
import Profile from '@/app/(tabs)/profile';
import Publish from '@/app/(tabs)/publish';
import Login from '@/app/login';
import Search from '@/app/search';
import Article from '@/app/article/[id]';
import Answer from '@/app/answer/[id]';
import Question from '@/app/question/[id]';
import QuestionAnswer from '@/app/question/[id]/answer/[answerId]';
import QuestionWrite from '@/app/question/write/[id]';
import User from '@/app/user/[id]';
import UserFollowers from '@/app/user/[id]/followers';
import UserFollowing from '@/app/user/[id]/following';
import UserMutual from '@/app/user/[id]/mutual';
import UserStream from '@/app/user/[id]/stream';
import UserLikes from '@/app/user/likes';
import Pin from '@/app/pin/[id]';
import Topic from '@/app/topic/[id]';
import Column from '@/app/column/[id]';
import Comments from '@/app/comments/[id]';
import CommentReplies from '@/app/comments/replies/[id]';
import Collections from '@/app/collections';
import Collection from '@/app/collections/[id]';
import Chat from '@/app/chat/[id]';
import Notifications from '@/app/notifications';
import Inbox from '@/app/inbox';
import History from '@/app/history';
import Feedback from '@/app/feedback';
import GuestDetail from '@/app/guest/detail';
import Appearance from '@/app/settings/appearance';
import Filter from '@/app/settings/filter';
import PublishAnswer from '@/app/publish/answer';
import PublishArticle from '@/app/publish/article';
import PublishQuestion from '@/app/publish/question';
import PublishPin from '@/app/publish/pin';
import NotFound from '@/app/not-found';
import Modal from '@/app/modal';

const Navigator = createStackNavigator();
const screens = {Home, Profile, Publish, Login, Search, Article, Answer, Question, QuestionAnswer, QuestionWrite, User, UserFollowers, UserFollowing, UserMutual, UserStream, UserLikes, Pin, Topic, Column, Comments, CommentReplies, Collections, Collection, Chat, Notifications, Inbox, History, Feedback, GuestDetail, Appearance, Filter, PublishAnswer, PublishArticle, PublishQuestion, PublishPin, Modal, NotFound};

const customHeaderScreens = new Set(['Home', 'Profile', 'Publish', 'Login', 'Search', 'Article', 'Answer', 'Question', 'UserStream', 'Feedback', 'GuestDetail', 'PublishAnswer', 'PublishArticle', 'PublishQuestion', 'PublishPin']);
const modalScreens = new Set(['Login', 'Modal', 'PublishAnswer', 'PublishArticle', 'PublishQuestion', 'PublishPin']);
const screenAnimations: Record<string, 'fade' | 'slide_from_right'> = {Answer: 'fade', Question: 'fade', GuestDetail: 'slide_from_right'};
const screenTitles: Record<string, string> = {
  QuestionAnswer: '回答', QuestionWrite: '写回答', User: '用户主页', UserFollowers: '关注者列表',
  UserFollowing: '我的关注', UserMutual: '共同关注', UserLikes: '赞过的内容', Pin: '想法',
  Topic: '话题', Column: '专栏', Comments: '评论', CommentReplies: '所有回复', Collections: '收藏夹',
  Collection: '收藏夹', Chat: '私信', Notifications: '通知', Inbox: '消息', History: '浏览历史',
  Appearance: '外观设置', Filter: '内容过滤', Modal: '提示',
  NotFound: 'Oops!',
};

export function AppNavigator() {
  const insets = useHostSafeAreaInsets();
  const menuAvoidance = useMenuButtonAvoidance({top: insets.top, bottom: insets.top + 56, controlWidth: 120});
  const isDark = useThemeStore(state => state.isDark);
  const primaryColor = useSettingsStore(state => state.primaryColor) || Colors[isDark ? 'dark' : 'light'].primary;
  return <Navigator.Navigator initialRouteName="Home" screenOptions={{
    headerBackTitle: '返回',
    headerShadowVisible: false,
    headerStatusBarHeight: insets.top,
    headerTintColor: primaryColor,
    headerStyle: {backgroundColor: isDark ? '#1a1a1a' : '#ffffff'},
    headerTitleStyle: {color: isDark ? '#ffffff' : '#1a1a1a', fontWeight: '700'},
    headerRightContainerStyle: {paddingRight: menuAvoidance.right},
    cardStyle: {backgroundColor: isDark ? '#121212' : '#f6f6f6'},
  }}>
    {Object.entries(screens).map(([name, component]) => <Navigator.Screen key={name} name={name} component={component} options={{title: screenTitles[name] ?? '', headerShown: !customHeaderScreens.has(name), presentation: modalScreens.has(name) ? 'modal' : 'card', animation: screenAnimations[name]}} />)}
  </Navigator.Navigator>;
}
