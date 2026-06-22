import React, { useContext, useEffect, useState } from 'react';
import { Button, Divider, Form, Grid, Header, Image, Message, Modal, Segment } from 'semantic-ui-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserContext } from '../context/User';
import { API, getLogo, showError, showSuccess, showWarning } from '../helpers';
import { onGitHubOAuthClicked, onLarkOAuthClicked } from './utils';
import larkIcon from '../images/lark.svg';

function useCountdown() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (count <= 0) return;
    const t = setInterval(() => setCount(c => c - 1), 1000);
    return () => clearInterval(t);
  }, [count]);
  return [count, () => setCount(60)];
}

const LoginForm = () => {
  const [inputs, setInputs] = useState({
    username: '', password: '', phone: '', sms_code: '',
  });
  const [searchParams] = useSearchParams();
  const [submitted, setSubmitted] = useState(false);
  const { username, password, phone, sms_code } = inputs;
  const [userState, userDispatch] = useContext(UserContext);
  let navigate = useNavigate();
  const [status, setStatus] = useState({});
  const logo = getLogo();

  // D1Hub auth
  const [d1hubUp, setD1hubUp] = useState(false);
  const [smsCountdown, startSmsCountdown] = useCountdown();

  // Captcha
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [captchaQuestion, setCaptchaQuestion] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');

  useEffect(() => {
    if (searchParams.get('expired')) showError('未登录或登录已过期，请重新登录！');
    const wxCode = searchParams.get('code');
    if (wxCode) handleWeChatCallback(wxCode);
    let s = localStorage.getItem('status');
    if (s) { s = JSON.parse(s); setStatus(s); }
    fetch('/d1hub/auth/captcha')
      .then(r => r.ok)
      .then(ok => { if (ok) setD1hubUp(true); })
      .catch(() => {});
  }, []);

  const handleWeChatCallback = async (code) => {
    try {
      const r = await fetch('/d1hub/auth/wechat-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ code }).toString(),
      });
      const d = await r.json();
      if (r.ok && d.token) {
        localStorage.setItem('d1hub_token', d.token);
        localStorage.setItem('d1hub_user', JSON.stringify(d));
        userDispatch({ type: 'login', payload: { username: d.username, role: d.role } });
        localStorage.setItem('user', JSON.stringify({ username: d.username, role: d.role }));
        navigate('/token');
        showSuccess('微信登录成功！');
      } else showError(d.detail || '微信登录失败');
    } catch (e) { showError('微信登录请求失败'); }
  };

  const onWeChatLoginClicked = () => {
    const appid = status.D1_WECHAT_APPID || '';
    if (appid) {
      const redirectUri = encodeURIComponent(window.location.origin + '/login');
      window.location.href = `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${appid}&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_userinfo#wechat_redirect`;
    } else {
      showError('微信公众号尚未配置 (D1_WECHAT_APPID)');
    }
  };

  const loadCaptcha = async () => {
    try {
      const r = await fetch('/d1hub/auth/captcha');
      const d = await r.json();
      setCaptchaQuestion(d.question || '');
      setCaptchaToken(d.token || '');
      setCaptchaInput('');
      setShowCaptcha(true);
    } catch (e) { showError('验证码加载失败'); }
  };

  const sendSmsCode = async () => {
    if (!phone) { showError('请输入手机号'); return; }
    await loadCaptcha();
  };

  const doSendSms = async () => {
    try {
      const r = await fetch('/d1hub/auth/sms-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          phone,
          captcha_token: captchaToken,
          captcha_answer: captchaInput,
        }).toString(),
      });
      const d = await r.json();
      if (r.ok) {
        showSuccess('验证码已发送');
        startSmsCountdown();
        setShowCaptcha(false);
      } else showError(d.detail || '发送失败');
    } catch (e) { showError('短信发送失败'); }
    setShowCaptcha(false);
  };

  const onSmsLogin = async () => {
    if (!phone || !sms_code) { showError('请输入手机号和验证码'); return; }
    try {
      const r = await fetch('/d1hub/auth/sms-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ phone, code: sms_code }).toString(),
      });
      const d = await r.json();
      if (r.ok && d.token) {
        localStorage.setItem('d1hub_token', d.token);
        localStorage.setItem('d1hub_user', JSON.stringify(d));
        userDispatch({ type: 'login', payload: { username: d.username, role: d.role } });
        localStorage.setItem('user', JSON.stringify({ username: d.username, role: d.role }));
        navigate('/token');
        showSuccess('短信登录成功！');
      } else showError(d.detail || '短信登录失败');
    } catch (e) { showError('短信登录请求失败'); }
  };

  function handleChange(e) {
    const { name, value } = e.target;
    setInputs((inputs) => ({ ...inputs, [name]: value }));
  }

  async function handleSubmit(e) {
    setSubmitted(true);
    if (username && password) {
      const res = await API.post(`/api/user/login`, { username, password });
      const { success, message, data } = res.data;
      if (success) {
        try {
          const r = await fetch('/d1hub/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ username, password }).toString(),
          });
          if (r.ok) { const d = await r.json(); localStorage.setItem('d1hub_token', d.token); }
        } catch (e) {}
        userDispatch({ type: 'login', payload: data });
        localStorage.setItem('user', JSON.stringify(data));
        if (username === 'root' && password === '123456') {
          navigate('/user/edit'); showSuccess('登录成功！'); showWarning('请立刻修改默认密码！');
        } else {
          navigate('/token'); showSuccess('登录成功！');
        }
      } else showError(message);
    }
  }

  return (
    <Grid textAlign='center' style={{ marginTop: '48px' }}>
      <Grid.Column style={{ maxWidth: 450 }}>
        <Header as='h2' color='' textAlign='center'>
          <Image src={logo} /> 用户登录
        </Header>
        <Form size='large'>
          <Segment>
            <Form.Input fluid icon='user' iconPosition='left' placeholder='用户名 / 邮箱地址'
              name='username' value={username} onChange={handleChange} />
            <Form.Input fluid icon='lock' iconPosition='left' placeholder='密码'
              name='password' type='password' value={password} onChange={handleChange} />
            <Button color='green' fluid size='large' onClick={handleSubmit}>登录</Button>
          </Segment>
        </Form>

        <Divider horizontal>或 短信登录</Divider>
        <Form size='large'>
          <Segment>
            <Form.Input fluid icon='phone' iconPosition='left' placeholder='手机号'
              name='phone' value={phone} onChange={handleChange} />
            <Form.Group>
              <Form.Input fluid icon='lock' iconPosition='left' placeholder='验证码'
                name='sms_code' value={sms_code} onChange={handleChange} width={10} />
              <Button color='blue' onClick={sendSmsCode}
                disabled={smsCountdown > 0 || !phone} style={{ height: '38px' }}>
                {smsCountdown > 0 ? `${smsCountdown}s` : '获取验证码'}
              </Button>
            </Form.Group>
            <Button color='blue' fluid size='large' onClick={onSmsLogin}>短信登录</Button>
          </Segment>
        </Form>

        <Message>
          忘记密码？<Link to='/reset' className='btn btn-link'>点击重置</Link>
          ； 没有账户？<Link to='/register' className='btn btn-link'>点击注册</Link>
        </Message>

        {(status.github_oauth || d1hubUp || status.lark_client_id) ? (
          <>
            <Divider horizontal>或 第三方登录</Divider>
            <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
              {status.github_oauth ? (
                <Button circular color='black' icon='github'
                  onClick={() => onGitHubOAuthClicked(status.github_client_id)} />
              ) : null}
              {d1hubUp ? (
                <Button circular color='green' icon='wechat' onClick={onWeChatLoginClicked} />
              ) : null}
              {status.lark_client_id ? (
                <div style={{ background: "radial-gradient(circle, #FFFFFF, #FFFFFF, #00D6B9, #2F73FF, #0a3A9C)", width: "36px", height: "36px", borderRadius: "10em", display: "flex", cursor: "pointer" }}
                  onClick={() => onLarkOAuthClicked(status.lark_client_id)}>
                  <Image src={larkIcon} avatar style={{ width: "16px", height: "16px", cursor: "pointer", margin: "auto" }}
                    onClick={() => onLarkOAuthClicked(status.lark_client_id)} />
                </div>
              ) : null}
            </div>
          </>
        ) : null}

        {/* Captcha modal */}
        <Modal open={showCaptcha} onClose={() => setShowCaptcha(false)} size='tiny'>
          <Modal.Header>图形验证码</Modal.Header>
          <Modal.Content>
            <div style={{ textAlign: "center", marginBottom: "12px", fontSize: "22px", fontWeight: "bold" }}>{captchaQuestion}</div>
            <Form.Input fluid placeholder='输入验证码' value={captchaInput}
              onChange={(e, { value }) => setCaptchaInput(value)} />
          </Modal.Content>
          <Modal.Actions>
            <Button onClick={() => setShowCaptcha(false)}>取消</Button>
            <Button color='blue' onClick={doSendSms} disabled={!captchaInput}>确定</Button>
          </Modal.Actions>
        </Modal>
      </Grid.Column>
    </Grid>
  );
};

export default LoginForm;
