import React, { useEffect, useState } from 'react';
import { Button, Card, Form, Grid, Header, Label, Message, Segment, Statistic } from 'semantic-ui-react';
import { API, showError, showInfo, showSuccess } from '../../helpers';
import { renderQuota } from '../../helpers/render';

const TopUp = () => {
  const [redemptionCode, setRedemptionCode] = useState('');
  const [topUpLink, setTopUpLink] = useState('');
  const [userQuota, setUserQuota] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [user, setUser] = useState({});

  // D1Hub recharge
  const [plans, setPlans] = useState([]);
  const [d1hubToken, setD1hubToken] = useState('');
  const [loadingPlan, setLoadingPlan] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    let s = localStorage.getItem('status');
    if (s) {
      s = JSON.parse(s);
      if (s.top_up_link) setTopUpLink(s.top_up_link);
    }
    const token = localStorage.getItem('d1hub_token');
    if (token) {
      setD1hubToken(token);
      fetch('/d1hub/recharge/plans')
        .then(r => r.json())
        .then(d => { if (d.plans) setPlans(d.plans); })
        .catch(() => {});
    }
    getUserQuota();
  }, []);

  const getUserQuota = async () => {
    try {
      const res = await API.get('/api/user/self');
      const { success, data } = res.data;
      if (success) { setUserQuota(data.quota); setUser(data); }
    } catch (e) {}
  };

  const topUp = async () => {
    if (!redemptionCode) { showInfo('请输入充值码！'); return; }
    setIsSubmitting(true);
    try {
      const res = await API.post('/api/user/topup', { key: redemptionCode });
      const { success, message, data } = res.data;
      if (success) {
        showSuccess('充值成功！');
        setUserQuota(q => q + data);
        setRedemptionCode('');
      } else showError(message);
    } catch (err) { showError('请求失败'); }
    finally { setIsSubmitting(false); }
  };

  const openTopUpLink = () => {
    if (!topUpLink) { showError('超级管理员未设置充值链接！'); return; }
    const url = new URL(topUpLink);
    url.searchParams.append('username', user.username);
    url.searchParams.append('user_id', user.id);
    url.searchParams.append('transaction_id', crypto.randomUUID());
    window.open(url.toString(), '_blank');
  };

  const createOrder = async (planId) => {
    setLoadingPlan(planId);
    try {
      const r = await fetch('/d1hub/recharge/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Bearer ${d1hubToken}`,
        },
        body: new URLSearchParams({ plan_id: planId }).toString(),
      });
      const d = await r.json();
      if (r.ok && d.order_id) {
        setLastOrder(d);
        if (d.pay_url && d.pay_url.startsWith('http')) {
          window.open(d.pay_url, '_blank');
        }
        showSuccess(`订单 ${d.order_id} 已创建，${d.method === 'stub' ? '测试模式自动完成' : '请完成支付'}`);
        if (d.method === 'stub') getUserQuota();
      } else {
        showError(d.detail || '创建订单失败');
      }
    } catch (e) { showError('请求失败'); }
    finally { setLoadingPlan(null); }
  };

  return (
    <div>
      {/* D1Hub 充值套餐 */}
      {d1hubToken && plans.length > 0 && (
        <Segment>
          <Header as='h3'>💳 D1Hub 充值</Header>
          <Card.Group itemsPerRow={5} stackable>
            {plans.map(plan => (
              <Card key={plan.id} raised>
                <Card.Content textAlign='center'>
                  <Card.Header style={{ fontSize: '20px' }}>
                    {plan.name}
                  </Card.Header>
                  <Card.Description style={{ marginTop: '8px' }}>
                    <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#1d4ed8' }}>
                      ¥{plan.price}
                    </span>
                  </Card.Description>
                  <div style={{ marginTop: '6px', color: '#666', fontSize: '13px' }}>
                    {plan.amount} D1积分
                    {plan.bonus > 0 && (
                      <Label color='green' size='tiny' style={{ marginLeft: '6px' }}>
                        送{plan.bonus}
                      </Label>
                    )}
                  </div>
                </Card.Content>
                <Card.Content extra textAlign='center'>
                  <Button
                    color='blue' fluid
                    loading={loadingPlan === plan.id}
                    onClick={() => createOrder(plan.id)}
                  >
                    {loadingPlan === plan.id ? '处理中...' : '立即充值'}
                  </Button>
                </Card.Content>
              </Card>
            ))}
          </Card.Group>
          {lastOrder && (
            <Message positive style={{ marginTop: '12px' }}>
              最近订单：{lastOrder.order_id} — ¥{lastOrder.price} — {lastOrder.method === 'stub' ? '已到账' : lastOrder.status}
            </Message>
          )}
        </Segment>
      )}

      {/* 传统兑换码（兼容） */}
      <Segment>
        <Header as='h3'>兑换码 / 传统充值</Header>
        <Grid columns={2} stackable>
          <Grid.Column>
            <Form>
              <Form.Input
                placeholder='兑换码' name='redemptionCode'
                value={redemptionCode}
                onChange={(e) => setRedemptionCode(e.target.value)}
              />
              <Button color='green' onClick={openTopUpLink}>充值</Button>
              <Button color='yellow' onClick={topUp} disabled={isSubmitting}>
                {isSubmitting ? '兑换中...' : '兑换'}
              </Button>
            </Form>
          </Grid.Column>
          <Grid.Column>
            <Statistic.Group widths='one'>
              <Statistic>
                <Statistic.Value>{renderQuota(userQuota)}</Statistic.Value>
                <Statistic.Label>剩余额度</Statistic.Label>
              </Statistic>
            </Statistic.Group>
          </Grid.Column>
        </Grid>
      </Segment>
    </div>
  );
};

export default TopUp;
