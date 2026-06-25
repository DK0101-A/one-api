import React from 'react';
import BaseIndex from './baseIndex';

// D1Hub 公共首页 — 始终显示 berry 营销落地页。
// 已登录用户通过顶部导航栏的「控制台」按钮进入面板，首页本身不再拉取后端 home_page_content。
const Home = () => <BaseIndex />;

export default Home;
