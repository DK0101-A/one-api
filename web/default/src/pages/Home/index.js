import React, { useContext, useEffect, useState } from 'react';
import { Button, Card, Grid, Header, Icon, Label, Segment, Statistic, Table } from 'semantic-ui-react';
import { Link } from 'react-router-dom';
import { API, showError, showNotice, timestamp2string } from '../../helpers';
import { StatusContext } from '../../context/Status';
import { marked } from 'marked';
import { renderQuota } from '../../helpers/render';

const modelCards = [
  {
    name: 'deepseek-chat',
    tags: ['文本生成', '内容创作', '餐饮运营'],
    description: '适合日常文案、门店话术、活动方案和客户回复。',
    price: '按 Token 计费',
    status: '已接入'
  },
  {
    name: 'deepseek-reasoner',
    tags: ['推理', '分析', '复盘'],
    description: '适合经营复盘、复杂问题拆解、数据解释和方案评审。',
    price: '按 Token 计费',
    status: '已接入'
  }
];

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return {
    start: Math.floor(start.getTime() / 1000),
    end: Math.floor(Date.now() / 1000) + 3600
  };
};

const getMonthRange = () => {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  return {
    start: Math.floor(start.getTime() / 1000),
    end: Math.floor(Date.now() / 1000) + 3600
  };
};

const Home = () => {
  const [statusState] = useContext(StatusContext);
  const [homePageContentLoaded, setHomePageContentLoaded] = useState(false);
  const [homePageContent, setHomePageContent] = useState('');
  const [user, setUser] = useState(null);
  const [todayQuota, setTodayQuota] = useState(0);
  const [monthQuota, setMonthQuota] = useState(0);
  const [recentLogs, setRecentLogs] = useState([]);
  const isLoggedIn = Boolean(localStorage.getItem('user'));

  const displayNotice = async () => {
    try {
      const res = await API.get('/api/notice');
      const { success, message, data } = res.data;
      if (success) {
        let oldNotice = localStorage.getItem('notice');
        if (data !== oldNotice && data !== '') {
          const htmlNotice = marked(data);
          showNotice(htmlNotice, true);
          localStorage.setItem('notice', data);
        }
      } else {
        showError(message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const displayHomePageContent = async () => {
    setHomePageContent(localStorage.getItem('home_page_content') || '');
    try {
      const res = await API.get('/api/home_page_content');
      const { success, message, data } = res.data;
      if (success) {
        let content = data;
        if (!data.startsWith('https://')) {
          content = marked.parse(data);
        }
        setHomePageContent(content);
        localStorage.setItem('home_page_content', content);
      } else {
        showError(message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHomePageContentLoaded(true);
    }
  };

  const loadCustomerData = async () => {
    if (!isLoggedIn) return;
    try {
      const selfRes = await API.get('/api/user/self');
      if (selfRes.data.success) {
        setUser(selfRes.data.data);
      }
      const today = getTodayRange();
      const month = getMonthRange();
      const todayRes = await API.get(`/api/log/self/stat?type=0&start_timestamp=${today.start}&end_timestamp=${today.end}`);
      if (todayRes.data.success) {
        setTodayQuota(todayRes.data.data.quota || 0);
      }
      const monthRes = await API.get(`/api/log/self/stat?type=0&start_timestamp=${month.start}&end_timestamp=${month.end}`);
      if (monthRes.data.success) {
        setMonthQuota(monthRes.data.data.quota || 0);
      }
      const logsRes = await API.get('/api/log/self/?p=0&type=0&start_timestamp=0&end_timestamp=0');
      if (logsRes.data.success) {
        setRecentLogs((logsRes.data.data || []).slice(0, 5));
      }
    } catch (err) {
      showError(err);
    }
  };

  const getStartTimeString = () => {
    const timestamp = statusState?.status?.start_time;
    if (!timestamp) return '等待同步';
    return timestamp2string(timestamp);
  };

  useEffect(() => {
    displayNotice().then();
    displayHomePageContent().then();
    loadCustomerData().then();
  }, []);

  if (homePageContentLoaded && homePageContent !== '') {
    return homePageContent.startsWith('https://') ? (
      <iframe
        title='custom-home-page'
        src={homePageContent}
        style={{ width: '100%', height: '100vh', border: 'none' }}
      />
    ) : (
      <div style={{ fontSize: 'larger' }} dangerouslySetInnerHTML={{ __html: homePageContent }}></div>
    );
  }

  return (
    <>
      <Segment>
        <Header as='h3'>D1Hub 控制台</Header>
        <p>
          一个 API Key 调用多个主流 AI 模型。统一额度、统一账单、统一管理。
        </p>
        {!isLoggedIn && (
          <Button as={Link} to='/login' primary>
            登录开始使用
          </Button>
        )}
      </Segment>

      {isLoggedIn && (
        <Grid columns={4} stackable>
          <Grid.Column>
            <Card fluid>
              <Card.Content>
                <Card.Header>当前余额</Card.Header>
                <Statistic size='small'>
                  <Statistic.Value>{renderQuota(user?.quota || 0)}</Statistic.Value>
                  <Statistic.Label>可用额度</Statistic.Label>
                </Statistic>
              </Card.Content>
            </Card>
          </Grid.Column>
          <Grid.Column>
            <Card fluid>
              <Card.Content>
                <Card.Header>今日消耗</Card.Header>
                <Statistic size='small'>
                  <Statistic.Value>{renderQuota(todayQuota)}</Statistic.Value>
                  <Statistic.Label>按调用日志统计</Statistic.Label>
                </Statistic>
              </Card.Content>
            </Card>
          </Grid.Column>
          <Grid.Column>
            <Card fluid>
              <Card.Content>
                <Card.Header>本月消耗</Card.Header>
                <Statistic size='small'>
                  <Statistic.Value>{renderQuota(monthQuota)}</Statistic.Value>
                  <Statistic.Label>按调用日志统计</Statistic.Label>
                </Statistic>
              </Card.Content>
            </Card>
          </Grid.Column>
          <Grid.Column>
            <Card fluid>
              <Card.Content>
                <Card.Header>快捷入口</Card.Header>
                <Button as={Link} to='/token' size='small' basic>
                  API Key
                </Button>
                <Button as={Link} to='/docs' size='small' basic>
                  接入文档
                </Button>
              </Card.Content>
            </Card>
          </Grid.Column>
        </Grid>
      )}

      <Segment>
        <Header as='h3'>推荐模型</Header>
        <Card.Group itemsPerRow={2} stackable>
          {modelCards.map((model) => (
            <Card key={model.name} fluid>
              <Card.Content>
                <Card.Header>{model.name}</Card.Header>
                <Card.Meta>{model.price}</Card.Meta>
                <Card.Description>{model.description}</Card.Description>
              </Card.Content>
              <Card.Content extra>
                {model.tags.map((tag) => (
                  <Label key={tag} basic size='small'>{tag}</Label>
                ))}
                <Label color='green' size='small'>{model.status}</Label>
              </Card.Content>
            </Card>
          ))}
        </Card.Group>
        <Button as={Link} to='/pricing' basic style={{ marginTop: '1em' }}>
          查看模型价格表
        </Button>
      </Segment>

      {isLoggedIn && (
        <Segment>
          <Header as='h3'>最近调用</Header>
          <Table basic compact size='small'>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>时间</Table.HeaderCell>
                <Table.HeaderCell>模型</Table.HeaderCell>
                <Table.HeaderCell>API Key</Table.HeaderCell>
                <Table.HeaderCell>Token</Table.HeaderCell>
                <Table.HeaderCell>消耗</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {recentLogs.length === 0 && (
                <Table.Row>
                  <Table.Cell colSpan='5'>暂无调用记录</Table.Cell>
                </Table.Row>
              )}
              {recentLogs.map((log) => (
                <Table.Row key={log.id}>
                  <Table.Cell>{timestamp2string(log.created_at)}</Table.Cell>
                  <Table.Cell>{log.model_name || '-'}</Table.Cell>
                  <Table.Cell>{log.token_name || '-'}</Table.Cell>
                  <Table.Cell>{(log.prompt_tokens || 0) + (log.completion_tokens || 0)}</Table.Cell>
                  <Table.Cell>{renderQuota(log.quota || 0, 6)}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
          <Button as={Link} to='/log' basic>
            查看完整账单
          </Button>
        </Segment>
      )}

      <Segment>
        <Header as='h3'>接入方式</Header>
        <Grid columns={3} stackable>
          <Grid.Column>
            <Icon name='server' />
            <strong> Base URL</strong>
            <p>{statusState?.status?.server_address || window.location.origin}/v1</p>
          </Grid.Column>
          <Grid.Column>
            <Icon name='key' />
            <strong> API Key</strong>
            <p>在 API Key 页面创建并复制，以 Bearer Token 方式使用。</p>
          </Grid.Column>
          <Grid.Column>
            <Icon name='book' />
            <strong> 文档</strong>
            <p>提供 curl、Python 和 OpenAI SDK 示例。</p>
          </Grid.Column>
        </Grid>
      </Segment>

      <Segment>
        <Header as='h3'>系统状态</Header>
        <p>名称：{statusState?.status?.system_name || 'D1 Hub'}</p>
        <p>版本：{statusState?.status?.version || 'unknown'}</p>
        <p>启动时间：{getStartTimeString()}</p>
      </Segment>
    </>
  );
};

export default Home;
