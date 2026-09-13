import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Button,
  Divider,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  InputLabel,
  OutlinedInput,
  Stack,
  Tabs,
  Tab,
  Typography
} from '@mui/material';

// third party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import useLogin from 'hooks/useLogin';
import AnimateButton from 'ui-component/extended/AnimateButton';

// assets
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

// ============================|| D1 UNIFIED LOGIN ||============================ //

const TAB_SMS = 0;
const TAB_WECHAT = 1;
const TAB_ACCOUNT = 2;
const TAB_REGISTER = 3;

const LoginForm = ({ ...others }) => {
  const theme = useTheme();
  const { login, wechatLogin, smsLogin, smsSend, getCaptcha, register } = useLogin();

  const [tabValue, setTabValue] = useState(TAB_SMS);
  const [showPassword, setShowPassword] = useState(false);

  // -- SMS state --
  const [captcha, setCaptcha] = useState(null);
  const [smsCountdown, setSmsCountdown] = useState(0);
  const [smsPhone, setSmsPhone] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const smsName = '';
  const [smsCaptchaAns, setSmsCaptchaAns] = useState('');
  const [smsLoading, setSmsLoading] = useState(false);
  const [smsError, setSmsError] = useState('');

  // -- WeChat state --
  const wxCallbackHandled = useRef(false);
  const [wxLoading, setWxLoading] = useState(false);
  const [wxError, setWxError] = useState('');

  const loadCaptcha = useCallback(async () => {
    const data = await getCaptcha();
    setCaptcha(data?.token && data?.question ? data : null);
    setSmsCaptchaAns('');
  }, [getCaptcha]);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setSmsError('');
    setWxError('');
  };

  const handleClickShowPassword = () => setShowPassword(!showPassword);
  const handleMouseDownPassword = (event) => event.preventDefault();

  // -- SMS: send code --
  const handleSmsSend = async () => {
    if (smsCountdown > 0) return;
    if (!smsPhone || smsPhone.length < 11) {
      setSmsError('请输入正确的手机号');
      return;
    }
    if (!smsCaptchaAns) {
      setSmsError('请完成图形验证码');
      return;
    }
    if (!captcha?.token) {
      setSmsError('验证码加载失败，请刷新');
      return;
    }
    setSmsError('');
    setSmsLoading(true);
    const { success, message } = await smsSend(smsPhone, captcha.token, smsCaptchaAns);
    setSmsLoading(false);
    if (success) {
      setSmsCountdown(60);
      const tick = setInterval(() => {
        setSmsCountdown(prev => {
          if (prev <= 1) { clearInterval(tick); return 0; }
          return prev - 1;
        });
      }, 1000);
    } else {
      setSmsError(message || '发送失败');
      loadCaptcha();
    }
  };

  // -- SMS: login --
  const handleSmsLogin = async () => {
    if (!smsPhone || !smsCode) {
      setSmsError('请输入手机号和验证码');
      return;
    }
    setSmsError('');
    setSmsLoading(true);
    const { success, message } = await smsLogin(smsPhone, smsCode, smsName);
    setSmsLoading(false);
    if (!success) setSmsError(message || '验证失败');
  };

  // Only exchange a real OAuth callback that matches this browser's login attempt.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (!code || wxCallbackHandled.current) return;
    wxCallbackHandled.current = true;
    setTabValue(TAB_WECHAT);
    const expectedState = sessionStorage.getItem('d1hub_wechat_state');
    sessionStorage.removeItem('d1hub_wechat_state');
    window.history.replaceState(null, '', window.location.pathname);
    if (!expectedState || params.get('state') !== expectedState) {
      setWxError('微信登录会话已失效，请重新扫码');
      return;
    }
    setWxLoading(true);
    wechatLogin(code, '', expectedState).then(({ success, message }) => {
      setWxLoading(false);
      if (!success) setWxError(message || '微信登录失败');
    });
    // A callback must be consumed once, including after a re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleWechatLogin = async () => {
    setWxError('');
    setWxLoading(true);
    try {
      const params = new URLSearchParams({ redirect_uri: `${window.location.origin}/oauth/wechat`, kind: 'web' });
      const response = await fetch(`/d1hub/auth/wechat-oauth-url?${params}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || '微信扫码登录暂未开放');
      const state = data.state;
      const url = new URL(data.url);
      if (!state || state.length < 24 || url.protocol !== 'https:' || url.hostname !== 'open.weixin.qq.com' || !url.searchParams.get('appid') || url.searchParams.get('state') !== state) {
        throw new Error('微信扫码登录暂未配置完成，请使用账号登录');
      }
      sessionStorage.setItem('d1hub_wechat_state', state);
      window.location.assign(url.href);
    } catch (error) {
      setWxError(error.message || '微信登录失败');
      setWxLoading(false);
    }
  };

  // -- Render: SMS tab --
  const renderSmsTab = () => (
    <Box>
      <Stack spacing={2}>
        <FormControl fullWidth>
          <InputLabel>手机号</InputLabel>
          <OutlinedInput
            value={smsPhone}
            onChange={(e) => setSmsPhone(e.target.value)}
            placeholder="请输入手机号"
            type="tel"
          />
        </FormControl>

        <Typography variant="body2">{captcha?.question || '验证码未加载，请点击刷新'}</Typography>
        <Stack direction="row" spacing={1}>
          <FormControl sx={{ flex: 1 }}>
            <InputLabel>图形验证码</InputLabel>
            <OutlinedInput
              value={smsCaptchaAns}
              onChange={(e) => setSmsCaptchaAns(e.target.value)}
              placeholder="请输入计算结果"
            />
          </FormControl>
          <Button
            variant="outlined"
            onClick={loadCaptcha}
            sx={{ minWidth: 100, height: 56, mt: 0 }}
          >
            刷新
          </Button>
        </Stack>

        <Stack direction="row" spacing={1}>
          <FormControl sx={{ flex: 1 }}>
            <InputLabel>短信验证码</InputLabel>
            <OutlinedInput
              value={smsCode}
              onChange={(e) => setSmsCode(e.target.value)}
              placeholder="6位验证码"
            />
          </FormControl>
          <Button
            variant="contained"
            onClick={handleSmsSend}
            disabled={smsLoading || smsCountdown > 0}
            sx={{ minWidth: 120, height: 56, mt: 0 }}
          >
            {smsCountdown > 0 ? `${smsCountdown}s` : '获取验证码'}
          </Button>
        </Stack>

        {smsError && (
          <FormHelperText error>{smsError}</FormHelperText>
        )}

        <Button
          variant="contained"
          color="primary"
          fullWidth
          size="large"
          onClick={handleSmsLogin}
          disabled={smsLoading}
        >
          登录 / 注册
        </Button>
      </Stack>
    </Box>
  );

  // -- Render: WeChat tab --
  const renderWechatTab = () => (
    <Box>
      <Stack spacing={2}>
        <Typography variant="body2" color="text.secondary" align="center">
          点击下方按钮，使用微信扫码登录
        </Typography>

        {wxError && (
          <FormHelperText error>{wxError}</FormHelperText>
        )}

        <AnimateButton>
          <Button
            disableElevation
            fullWidth
            size="large"
            variant="contained"
            onClick={handleWechatLogin}
            disabled={wxLoading}
            sx={{
              bgcolor: '#07C160',
              '&:hover': { bgcolor: '#06AD56' }
            }}
          >
            {wxLoading ? '登录中...' : '微信扫码登录'}
          </Button>
        </AnimateButton>
      </Stack>
    </Box>
  );

  // -- Render: Account tab --
  const renderAccountTab = () => (
    <Formik
      initialValues={{ username: '', password: '', submit: null }}
      validationSchema={Yup.object().shape({
        username: Yup.string().max(255).required('用户名是必填项'),
        password: Yup.string().max(255).required('密码是必填项')
      })}
      onSubmit={async (values, { setErrors, setStatus, setSubmitting }) => {
        const { success, message } = await login(values.username, values.password);
        if (success) {
          setStatus({ success: true });
        } else {
          setStatus({ success: false });
          if (message) setErrors({ submit: message });
        }
        setSubmitting(false);
      }}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
        <form noValidate onSubmit={handleSubmit} {...others}>
          <FormControl fullWidth error={Boolean(touched.username && errors.username)} sx={{ ...theme.typography.customInput }}>
            <InputLabel htmlFor="outlined-adornment-username-login">用户名</InputLabel>
            <OutlinedInput
              id="outlined-adornment-username-login"
              type="text"
              value={values.username}
              name="username"
              onBlur={handleBlur}
              onChange={handleChange}
              inputProps={{ autoComplete: 'username' }}
            />
            {touched.username && errors.username && (
              <FormHelperText error>{errors.username}</FormHelperText>
            )}
          </FormControl>

          <FormControl fullWidth error={Boolean(touched.password && errors.password)} sx={{ ...theme.typography.customInput }}>
            <InputLabel htmlFor="outlined-adornment-password-login">密码</InputLabel>
            <OutlinedInput
              id="outlined-adornment-password-login"
              type={showPassword ? 'text' : 'password'}
              value={values.password}
              name="password"
              onBlur={handleBlur}
              onChange={handleChange}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    edge="end"
                    size="large"
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              }
            />
            {touched.password && errors.password && (
              <FormHelperText error>{errors.password}</FormHelperText>
            )}
          </FormControl>

          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
            <Typography
              component={Link}
              to="/reset"
              variant="subtitle1"
              color="primary"
              sx={{ textDecoration: 'none', cursor: 'pointer' }}
            >
              忘记密码?
            </Typography>
          </Stack>
          {errors.submit && (
            <Box sx={{ mt: 3 }}>
              <FormHelperText error>{errors.submit}</FormHelperText>
            </Box>
          )}

          <Box sx={{ mt: 2 }}>
            <AnimateButton>
              <Button disableElevation disabled={isSubmitting} fullWidth size="large" type="submit" variant="contained" color="primary">
                登录
              </Button>
            </AnimateButton>
          </Box>
        </form>
      )}
    </Formik>
  );

  // -- Render: Register tab --
  const renderRegisterTab = () => (
    <Formik
      initialValues={{ username: '', password: '', displayName: '', submit: null }}
      validationSchema={Yup.object().shape({
        username: Yup.string().min(2, '至少2个字符').max(255).required('用户名是必填项'),
        password: Yup.string().min(6, '至少6个字符').max(255).required('密码是必填项'),
        displayName: Yup.string().max(255)
      })}
      onSubmit={async (values, { setErrors, setStatus, setSubmitting }) => {
        const { success, message } = await register(values.username, values.password, values.displayName);
        if (success) {
          setStatus({ success: true });
        } else {
          setStatus({ success: false });
          if (message) setErrors({ submit: message });
        }
        setSubmitting(false);
      }}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
        <form noValidate onSubmit={handleSubmit} {...others}>
          <FormControl fullWidth error={Boolean(touched.username && errors.username)} sx={{ ...theme.typography.customInput }}>
            <InputLabel htmlFor="outlined-adornment-username-register">用户名</InputLabel>
            <OutlinedInput
              id="outlined-adornment-username-register"
              type="text"
              value={values.username}
              name="username"
              onBlur={handleBlur}
              onChange={handleChange}
              inputProps={{ autoComplete: 'username' }}
            />
            {touched.username && errors.username && (
              <FormHelperText error>{errors.username}</FormHelperText>
            )}
          </FormControl>

          <FormControl fullWidth error={Boolean(touched.password && errors.password)} sx={{ ...theme.typography.customInput }}>
            <InputLabel htmlFor="outlined-adornment-password-register">密码</InputLabel>
            <OutlinedInput
              id="outlined-adornment-password-register"
              type={showPassword ? 'text' : 'password'}
              value={values.password}
              name="password"
              onBlur={handleBlur}
              onChange={handleChange}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    edge="end"
                    size="large"
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              }
            />
            {touched.password && errors.password && (
              <FormHelperText error>{errors.password}</FormHelperText>
            )}
          </FormControl>

          <FormControl fullWidth sx={{ ...theme.typography.customInput }}>
            <InputLabel htmlFor="outlined-adornment-displayname-register">昵称</InputLabel>
            <OutlinedInput
              id="outlined-adornment-displayname-register"
              type="text"
              value={values.displayName}
              name="displayName"
              onBlur={handleBlur}
              onChange={handleChange}
            />
          </FormControl>

          {errors.submit && (
            <Box sx={{ mt: 3 }}>
              <FormHelperText error>{errors.submit}</FormHelperText>
            </Box>
          )}

          <Box sx={{ mt: 2 }}>
            <AnimateButton>
              <Button disableElevation disabled={isSubmitting} fullWidth size="large" type="submit" variant="contained" color="primary">
                注册
              </Button>
            </AnimateButton>
          </Box>
        </form>
      )}
    </Formik>
  );

  return (
    <Box>
      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        variant="fullWidth"
        sx={{ mb: 1, '& .MuiTab-root': { minWidth: 0 } }}
      >
        <Tab label="短信登录" />
        <Tab label="微信登录" />
        <Tab label="账号登录" />
        <Tab label="注册" />
      </Tabs>

      <Divider sx={{ mb: 2 }} />

      {tabValue === TAB_SMS && renderSmsTab()}
      {tabValue === TAB_WECHAT && renderWechatTab()}
      {tabValue === TAB_ACCOUNT && renderAccountTab()}
      {tabValue === TAB_REGISTER && renderRegisterTab()}

      <Typography variant="caption" color="text.secondary" align="center" sx={{ display: 'block', mt: 3 }}>
        注册即获 D1Hub 账号，余额在所有 D1 产品通用
      </Typography>
    </Box>
  );
};

export default LoginForm;
