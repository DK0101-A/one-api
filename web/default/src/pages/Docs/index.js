import React from 'react';
import { Header, Label, Segment } from 'semantic-ui-react';

const getBaseUrl = () => {
  const status = localStorage.getItem('status');
  if (status) {
    try {
      const data = JSON.parse(status);
      if (data.server_address) return `${data.server_address}/v1`;
    } catch (e) {
      return `${window.location.origin}/v1`;
    }
  }
  return `${window.location.origin}/v1`;
};

const CodeBlock = ({ children }) => (
  <pre style={{ overflowX: 'auto', padding: '1em', background: '#f7f7f7', borderRadius: '6px' }}>
    <code>{children}</code>
  </pre>
);

const Docs = () => {
  const baseUrl = getBaseUrl();
  return (
    <>
      <Segment>
        <Header as='h3'>D1Hub 接入文档</Header>
        <p>
          D1Hub 兼容 OpenAI API。客户只需要一个 API Key，即可通过统一入口调用已开通模型。
        </p>
        <p>
          <Label basic>Base URL</Label> {baseUrl}
        </p>
      </Segment>

      <Segment>
        <Header as='h3'>认证方式</Header>
        <p>在 API Key 页面创建 Key，请求时放在 Authorization Header。</p>
        <CodeBlock>{`Authorization: Bearer sk-你的_API_Key`}</CodeBlock>
      </Segment>

      <Segment>
        <Header as='h3'>curl 示例</Header>
        <CodeBlock>{`curl ${baseUrl}/chat/completions \\
  -H "Authorization: Bearer sk-你的_API_Key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "deepseek-chat",
    "messages": [
      {"role": "user", "content": "帮我写一条餐饮门店小红书文案"}
    ]
  }'`}</CodeBlock>
      </Segment>

      <Segment>
        <Header as='h3'>Python 示例</Header>
        <CodeBlock>{`from openai import OpenAI

client = OpenAI(
    api_key="sk-你的_API_Key",
    base_url="${baseUrl}"
)

response = client.chat.completions.create(
    model="deepseek-chat",
    messages=[
        {"role": "user", "content": "生成一份门店活动方案"}
    ],
)

print(response.choices[0].message.content)`}</CodeBlock>
      </Segment>

      <Segment>
        <Header as='h3'>常见错误</Header>
        <p><Label basic>401</Label> API Key 错误、禁用或登录状态过期。</p>
        <p><Label basic>402</Label> 余额或额度不足。</p>
        <p><Label basic>429</Label> 请求过于频繁，请稍后重试。</p>
        <p><Label basic>500</Label> 上游渠道或服务器异常，请联系管理员。</p>
      </Segment>
    </>
  );
};

export default Docs;
