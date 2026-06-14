# D1Hub WeChat Login and Payment MVP Design

## Goal

D1Hub needs a commercial-ready WeChat path for Chinese customers: users can bind and log in with WeChat, recharge through WeChat Pay, and receive quota automatically after payment succeeds.

## Current State

D1Hub is based on One API. The existing code already has:

- WeChat login and bind endpoints backed by a separate WeChat Server:
  - `GET /api/oauth/wechat`
  - `GET /api/oauth/wechat/bind`
- A `wechat_id` field on users.
- Email verification, redemption code top-up, and an external top-up link.
- No native WeChat Pay order or callback module.

The D1Hub service account is still under review. Until its AppID is ready, D1Hub can temporarily use the D1Sports AppID for payment integration, while keeping D1Hub orders, callbacks, and quota accounting separate.

## Scope

### In Scope

- Productize WeChat account binding in the user profile.
- Keep WeChat login compatible with the existing WeChat Server mechanism.
- Add a native WeChat Pay Native payment recharge flow.
- Add D1Hub payment configuration stored outside Git.
- Add a payment order table.
- Add a WeChat Pay notify callback endpoint.
- Add local/admin simulation for paid order settlement before real HTTPS callback is available.
- Add a user recharge UI that creates a payment order and shows a QR code.
- Keep D1Hub order IDs distinct with a `D1HUB` prefix.

### Out of Scope

- Rewriting WeChat login as full Official Account OAuth.
- User self-service WeChat unbind in the first version.
- Mini Program integration.
- SMS login or Tencent Cloud SMS verification.
- A full invoice, refund, or reconciliation system.
- Changing model relay, channel routing, or API key behavior.

## Architecture

The MVP keeps authentication and payment separated.

WeChat login/binding continues to use WeChat Server. The D1Hub frontend gives users a clearer binding screen, while the backend continues storing the resulting WeChat identifier in `users.wechat_id`.

WeChat Pay is implemented as a new payment module. The frontend creates a recharge order. The backend signs a WeChat Pay Native order request, receives a `code_url`, returns it to the frontend, and the frontend renders a QR code. When WeChat calls the notify endpoint, the backend verifies and decrypts the callback, marks the order as paid, and credits the user quota exactly once.

## Data Model

Add a payment order table with these fields:

- `id`
- `order_no`
- `user_id`
- `provider`
- `status`
- `amount_cents`
- `currency`
- `quota`
- `wechat_prepay_id`
- `wechat_transaction_id`
- `wechat_appid`
- `wechat_mchid`
- `description`
- `notify_raw`
- `paid_at`
- `expired_at`
- `created_at`
- `updated_at`

Order statuses:

- `pending`
- `paid`
- `closed`
- `failed`

Settlement must be idempotent. A paid order cannot credit quota twice.

## Configuration

Payment configuration should not be committed to Git. The production path should use environment variables and certificate files on the server.

Required config:

- `D1HUB_WECHAT_PAY_ENABLED`
- `D1HUB_WECHAT_PAY_APPID`
- `D1HUB_WECHAT_PAY_MCHID`
- `D1HUB_WECHAT_PAY_API_V3_KEY`
- `D1HUB_WECHAT_PAY_CERT_SERIAL_NO`
- `D1HUB_WECHAT_PAY_PRIVATE_KEY_PATH`
- `D1HUB_WECHAT_PAY_NOTIFY_URL`

Known current values:

- Merchant ID: `1493726312`
- Certificate serial number: `7E23C5C00D158FD9450A6484DD11DFE44043A9B2`
- Local certificate directory: `/Users/seven/cert/wechatpay-d1hub-1493726312`

Sensitive values such as API v3 key and private key content must not be placed in chat logs or committed files.

## Recharge Products

First version products:

- RMB 100
- RMB 500
- RMB 1000

The implementation should use the existing One API quota system instead of inventing a separate points ledger. The quota conversion should be centralized in one helper so it can be adjusted later.

## User Experience

### WeChat Binding

In the user profile:

- Show current WeChat binding status.
- If not bound, show `绑定微信`.
- Explain the current flow: scan the public account QR code, send or request verification code, enter code in D1Hub.
- After binding, show `已绑定`.

First version does not expose user self-service unbind. Admin unbind can be added later.

### Recharge

In the recharge page:

- Show current quota.
- Show the three RMB products.
- When a product is selected, create a WeChat order.
- Show the QR code and order expiry countdown.
- Poll order status until paid, expired, or cancelled.
- On paid, refresh quota and show success message.

If WeChat Pay is disabled or incomplete, show the existing redemption code path and a clear unavailable message for online payment.

## API Design

Add user-facing endpoints:

- `POST /api/user/payment/wechat/native`
  - Creates a pending D1Hub recharge order.
  - Calls WeChat Pay Native order API.
  - Returns order number, amount, quota, expiry, and QR content.

- `GET /api/user/payment/orders/:order_no`
  - Returns status for polling.
  - Only the owner or admin can read the order.

Add payment notify endpoint:

- `POST /api/payment/wechat/notify`
  - Public endpoint for WeChat Pay callbacks.
  - Verifies signature and decrypts resource.
  - Marks order as paid and credits quota idempotently.

Add admin/dev endpoint gated by admin auth:

- `POST /api/admin/payment/orders/:order_no/simulate-paid`
  - Marks a pending order paid for local development before real HTTPS callback is available.
  - Must be unavailable to normal users.

## Error Handling

- Missing payment config returns a clear error before attempting a WeChat request.
- Duplicate notify callbacks return success without double-crediting quota.
- Amount mismatch marks the order failed and does not credit quota.
- Expired orders cannot be settled by the simulation endpoint.
- Users cannot fetch or settle orders belonging to other users.
- WeChat API failures return a user-safe message and log the detailed provider error server-side.

## Security

- Private key and API v3 key stay outside Git.
- Notify handler must verify WeChat Pay signature before trusting callback content.
- Callback decryption uses API v3 key.
- Order settlement is transactional.
- The implementation should never log private key content, API v3 key, or full callback secrets.

## Testing

Minimum verification:

- Unit test quota conversion.
- Unit test order number format.
- Unit test idempotent settlement.
- Unit test user cannot read another user's order.
- Manual local test:
  - Create recharge order.
  - Render QR code area.
  - Simulate paid as admin.
  - Confirm quota increases once.
- Production readiness test after domain and AppID are ready:
  - Real Native order creation.
  - Real WeChat payment.
  - Real notify callback.
  - Quota credited once.

## Rollout Plan

1. Implement backend config, model, order creation, and settlement.
2. Implement frontend recharge products and QR display.
3. Implement profile WeChat binding polish.
4. Test locally with simulated payment.
5. Deploy behind disabled payment config.
6. Add production config after AppID, API v3 key, HTTPS domain, and notify URL are ready.
7. Run real WeChat Pay acceptance test.

## Open Decisions

- Final AppID: use D1Hub service account AppID after review; temporarily allow D1Sports AppID for testing if needed.
- Notify URL: depends on the final D1Hub HTTPS domain after filing/备案.
- Quota conversion rate: first implementation should follow existing One API quota accounting and keep conversion centralized for later adjustment.
