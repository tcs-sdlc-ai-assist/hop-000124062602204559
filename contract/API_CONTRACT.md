# Hop — API Contract

> **Single source of truth** for the Hop link-shortener API.
> Both frontend and backend workers MUST read this file before generating code.

---

## 1. Global Conventions

| Convention                    | Value                                                                 |
| ----------------------------- | --------------------------------------------------------------------- |
| **Versioned base path** | `/api/v1`                                                           |
| **Trailing slash**      | **None** — every endpoint path has NO trailing slash           |
| **Backend port**        | `5000`                                                              |
| **Frontend env var**    | `VITE_API_URL` · dev value `http://localhost:5000`               |
| **CORS allowed origin** | `http://localhost:5173` (Vite dev server)                           |
| **Content-Type**        | `application/json` for all request/response bodies (except QR code) |

---

## 2. Authentication Contract

| Item                       | Value                                                                                    |
| -------------------------- | ---------------------------------------------------------------------------------------- |
| **Transport**        | `Authorization: Bearer <token>` header                                                 |
| **Token format**     | JWT, signed with**HS256**                                                          |
| **Signing secret**   | Read from env/config (`JWT_SECRET`); MUST be non-empty in every env                    |
| **Token storage**    | `localStorage` key: **`authToken`**                                            |
| **Public endpoints** | `/api/v1/auth/register`, `/api/v1/auth/login`, `/:slug`, `/healthz`, `/readyz` |

### Auth modes per endpoint

| Mode                | Description                                                                |
| ------------------- | -------------------------------------------------------------------------- |
| **JWT**       | Valid`Authorization: Bearer <jwt>` header required                       |
| **APIKey**    | `Authorization: Bearer <api-key>` header (server distinguishes from JWT) |
| **Anonymous** | No auth header; subject to rate limiting                                   |
| **Public**    | No auth required, no rate-limit distinction                                |

---

## 3. Pagination Contract

All list endpoints return a **body wrapper** — never a bare array.

```jsonc
{
  "links": [ /* Link objects */ ],
  "total": 42,       // total matching records
  "page": 1,         // current 1-based page
  "pageSize": 20     // items per page in this response
}
```

| Rule                       | Value                                   |
| -------------------------- | --------------------------------------- |
| **Default page**     | `1`                                   |
| **Default pageSize** | `20`                                  |
| **Max pageSize**     | `50` — backend rejects > 50 with 422 |
| **Min pageSize**     | `1`                                   |
| **Min page**         | `1`                                   |

---

## 4. Error Response Shape

Every non-2xx response returns:

```jsonc
{
  "error": "Human-readable error message",
  "details": null   // optional; validation details, etc.
}
```

### Standard HTTP status codes

| Code | Meaning                                     |
| ---- | ------------------------------------------- |
| 400  | Bad request / malformed body                |
| 401  | Missing or invalid auth token               |
| 403  | Forbidden (not owner of resource)           |
| 404  | Resource not found                          |
| 409  | Conflict (e.g. duplicate alias or email)    |
| 410  | Gone (disabled or expired link on redirect) |
| 422  | Validation error (invalid fields, pageSize) |
| 429  | Rate limit exceeded                         |
| 500  | Internal server error                       |

---

## 5. Data Models

### User

```jsonc
{
  "id": "string",       // unique identifier
  "name": "string",
  "email": "string"
}
```

### Link

```jsonc
{
  "id": "string",
  "slug": "string",           // the short code
  "shortUrl": "string",       // full short URL, e.g. "http://localhost:5000/abc123"
  "longUrl": "string",        // original destination URL
  "title": "string | null",   // auto-fetched or user-set page title
  "tags": ["string"],         // array of tag strings
  "active": true,             // whether the link is enabled
  "expiresAt": "string | null", // ISO 8601 datetime or null
  "clickCount": 0,            // total click count
  "createdAt": "string"       // ISO 8601 datetime
}
```

### LinkStats

```jsonc
{
  "clicks": [{ "date": "2025-01-15", "count": 42 }],
  "referrers": [{ "name": "twitter.com", "count": 18 }],
  "devices": [{ "name": "Mobile", "count": 30 }],
  "countries": [{ "name": "US", "count": 25 }],
  "totalClicks": 120
}
```

### ApiKey

```jsonc
{
  "id": "string",
  "label": "string",
  "key": "string",          // plaintext — returned ONLY on creation
  "createdAt": "string"     // ISO 8601
}
```

### ApiKey (list item — no plaintext key)

```jsonc
{
  "id": "string",
  "label": "string",
  "createdAt": "string"
}
```

---

## 6. Validation Rules

| Field                 | Rules                                                                    |
| --------------------- | ------------------------------------------------------------------------ |
| **longUrl**     | Required · valid`http://` or `https://` URL · max 2 048 characters |
| **customAlias** | Optional · regex`[a-zA-Z0-9\-_]{3,32}` · rejected if reserved word   |
| **tags**        | Optional · array max 10 items · each tag`[a-zA-Z0-9\-_]{1,24}`       |
| **expiresAt**   | Optional · ISO 8601 datetime · must be a future date                   |
| **name**        | Required for register · non-empty string · max 100 characters          |
| **email**       | Required · valid email format                                           |
| **password**    | Required · min 8 characters                                             |
| **label**       | Required for API key creation · non-empty string · max 64 characters   |

---

## 7. Endpoints

### 7.1 Auth

#### `POST /api/v1/auth/register`

| Item             | Value           |
| ---------------- | --------------- |
| **Auth**   | Public          |
| **Status** | `201 Created` |

**Request body:**

```jsonc
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "securepass1"
}
```

**Response body:**

```jsonc
{
  "token": "<jwt>",
  "user": {
    "id": "abc123",
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}
```

---

#### `POST /api/v1/auth/login`

| Item             | Value      |
| ---------------- | ---------- |
| **Auth**   | Public     |
| **Status** | `200 OK` |

**Request body:**

```jsonc
{
  "email": "jane@example.com",
  "password": "securepass1"
}
```

**Response body:**

```jsonc
{
  "token": "<jwt>",
  "user": {
    "id": "abc123",
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}
```

**Error:** `401` with `{ "error": "Invalid email or password" }` on bad credentials.

---

### 7.2 Links

#### `POST /api/v1/links`

| Item             | Value                                   |
| ---------------- | --------------------------------------- |
| **Auth**   | JWT / APIKey / Anonymous (rate-limited) |
| **Status** | `201 Created`                         |

**Request body:**

```jsonc
{
  "longUrl": "https://example.com/very/long/path",
  "customAlias": "my-link",       // optional
  "tags": ["marketing", "q1"],    // optional
  "expiresAt": "2026-12-31T23:59:59Z" // optional
}
```

**Response body:** a full `Link` object (see §5).

---

#### `GET /api/v1/links`

| Item             | Value        |
| ---------------- | ------------ |
| **Auth**   | JWT / APIKey |
| **Status** | `200 OK`   |

**Query parameters:**

| Param        | Type   | Default | Constraints   |
| ------------ | ------ | ------- | ------------- |
| `page`     | number | `1`   | ≥ 1          |
| `pageSize` | number | `20`  | 1–50         |
| `tag`      | string | —      | filter by tag |

**Response body:**

```jsonc
{
  "links": [ /* Link objects */ ],
  "total": 42,
  "page": 1,
  "pageSize": 20
}
```

---

#### `GET /api/v1/links/:id`

| Item             | Value        |
| ---------------- | ------------ |
| **Auth**   | JWT / APIKey |
| **Status** | `200 OK`   |

**Response body:** a full `Link` object.

---

#### `PATCH /api/v1/links/:id`

| Item             | Value        |
| ---------------- | ------------ |
| **Auth**   | JWT / APIKey |
| **Status** | `200 OK`   |

**Request body (all fields optional):**

```jsonc
{
  "tags": ["updated-tag"],
  "expiresAt": "2027-06-01T00:00:00Z",
  "active": false,
  "title": "My Custom Title"
}
```

**Response body:** the updated `Link` object.

---

#### `DELETE /api/v1/links/:id`

| Item             | Value              |
| ---------------- | ------------------ |
| **Auth**   | JWT / APIKey       |
| **Status** | `204 No Content` |

**Response body:** empty.

---

#### `GET /api/v1/links/:id/stats`

| Item             | Value        |
| ---------------- | ------------ |
| **Auth**   | JWT / APIKey |
| **Status** | `200 OK`   |

**Query parameters:**

| Param    | Type   | Default | Description                |
| -------- | ------ | ------- | -------------------------- |
| `from` | string | —      | ISO 8601 start date filter |
| `to`   | string | —      | ISO 8601 end date filter   |

**Response body:** a `LinkStats` object (see §5).

---

#### `GET /api/v1/links/:id/qr`

| Item                   | Value         |
| ---------------------- | ------------- |
| **Auth**         | JWT / APIKey  |
| **Status**       | `200 OK`    |
| **Content-Type** | `image/png` |

**Response body:** raw PNG image bytes.

---

### 7.3 API Keys

#### `POST /api/v1/keys`

| Item             | Value           |
| ---------------- | --------------- |
| **Auth**   | JWT only        |
| **Status** | `201 Created` |

**Request body:**

```jsonc
{
  "label": "CI deploy key"
}
```

**Response body:**

```jsonc
{
  "id": "key_abc123",
  "label": "CI deploy key",
  "key": "hop_live_xxxxxxxxxxxxxxxx",   // plaintext, shown once
  "createdAt": "2025-06-24T12:00:00Z"
}
```

---

#### `GET /api/v1/keys`

| Item             | Value      |
| ---------------- | ---------- |
| **Auth**   | JWT only   |
| **Status** | `200 OK` |

**Response body:**

```jsonc
{
  "keys": [
    {
      "id": "key_abc123",
      "label": "CI deploy key",
      "createdAt": "2025-06-24T12:00:00Z"
    }
  ]
}
```

---

#### `DELETE /api/v1/keys/:id`

| Item             | Value              |
| ---------------- | ------------------ |
| **Auth**   | JWT only           |
| **Status** | `204 No Content` |

**Response body:** empty.

---

### 7.4 Redirect

#### `GET /:slug`

| Item             | Value                                     |
| ---------------- | ----------------------------------------- |
| **Auth**   | Public                                    |
| **Status** | `302 Found` → redirects to `longUrl` |

**Error statuses:**

| Code | Condition                                      |
| ---- | ---------------------------------------------- |
| 404  | Slug not found                                 |
| 410  | Link is disabled (`active=false`) or expired |

---

### 7.5 Health

#### `GET /healthz`

| Item             | Value      |
| ---------------- | ---------- |
| **Auth**   | Public     |
| **Status** | `200 OK` |

**Response body:**

```jsonc
{ "status": "ok" }
```

---

#### `GET /readyz`

| Item             | Value      |
| ---------------- | ---------- |
| **Auth**   | Public     |
| **Status** | `200 OK` |

**Response body:**

```jsonc
{ "status": "ok" }
```

---

## 8. Frontend Integration Checklist

- [ ] Base URL read from `import.meta.env.VITE_API_URL` with fallback `http://localhost:5000`
- [ ] Token stored in `localStorage` under key `authToken`
- [ ] `Authorization: Bearer <token>` header attached to every authenticated request
- [ ] List state defaults to `[]`; guard with `arr?.length` / `arr?.map`
- [ ] Global 401 interceptor **skips** `/api/v1/auth/login` and `/api/v1/auth/register`
- [ ] Login 401 renders inline error "Invalid email or password" — no redirect
- [ ] `pageSize` never exceeds `50` in any request
- [ ] No trailing slashes on any API path

## 9. Backend Implementation Checklist

- [ ] All routes prefixed with `/api/v1` (except `/:slug`, `/healthz`, `/readyz`)
- [ ] CORS allows origin from env, dev default `http://localhost:5173`
- [ ] JWT secret from env (`JWT_SECRET`), non-empty, HS256
- [ ] `pageSize` query param capped: `min 1, max 50, default 20`; reject > 50 with 422
- [ ] Pagination response always uses wrapper shape `{ links, total, page, pageSize }`
- [ ] Error responses always use shape `{ error, details? }`
- [ ] `POST /api/v1/auth/login` returns 401 on bad credentials (not 403 or 500)
- [ ] `GET /:slug` returns 302, 404, or 410 — never 200 with a body
- [ ] Health endpoints at `/healthz` and `/readyz` return `{ "status": "ok" }`
- [ ] No trailing slashes on route definitions
