import React from 'react';
import { Card, Header, Label, Segment, Table } from 'semantic-ui-react';

const models = [
  {
    name: 'deepseek-chat',
    provider: 'DeepSeek',
    status: '可用',
    tags: ['文本生成', '内容创作', '客服话术'],
    input: '按后台倍率计费',
    output: '按后台倍率计费',
    scenarios: '日常问答、餐饮内容、社群话术、活动方案'
  },
  {
    name: 'deepseek-reasoner',
    provider: 'DeepSeek',
    status: '可用',
    tags: ['推理', '经营复盘', '数据解释'],
    input: '按后台倍率计费',
    output: '按后台倍率计费',
    scenarios: '复杂分析、门店复盘、策略拆解、报告生成'
  }
];

const Pricing = () => {
  return (
    <>
      <Segment>
        <Header as='h3'>模型价格表</Header>
        <p>
          D1Hub 使用统一额度计费。具体消耗由模型倍率、输入 Token、输出 Token
          和上游渠道共同决定；管理员可在后台维护模型倍率和渠道成本。
        </p>
      </Segment>

      <Card.Group itemsPerRow={2} stackable>
        {models.map((model) => (
          <Card key={model.name} fluid>
            <Card.Content>
              <Card.Header>{model.name}</Card.Header>
              <Card.Meta>{model.provider}</Card.Meta>
              <Card.Description>{model.scenarios}</Card.Description>
            </Card.Content>
            <Card.Content>
              {model.tags.map((tag) => (
                <Label key={tag} basic size='small'>{tag}</Label>
              ))}
              <Label color='green' size='small'>{model.status}</Label>
            </Card.Content>
          </Card>
        ))}
      </Card.Group>

      <Segment>
        <Header as='h3'>计费说明</Header>
        <Table basic compact>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>模型</Table.HeaderCell>
              <Table.HeaderCell>输入价格</Table.HeaderCell>
              <Table.HeaderCell>输出价格</Table.HeaderCell>
              <Table.HeaderCell>适用场景</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {models.map((model) => (
              <Table.Row key={model.name}>
                <Table.Cell>{model.name}</Table.Cell>
                <Table.Cell>{model.input}</Table.Cell>
                <Table.Cell>{model.output}</Table.Cell>
                <Table.Cell>{model.scenarios}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Segment>
    </>
  );
};

export default Pricing;
