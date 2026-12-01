# Assignment 2 — User Management REST API

একটি beginner-friendly backend project যেখানে **Node.js, Express.js, TypeScript এবং PostgreSQL (NeonDB)** ব্যবহার করে User Management REST API তৈরি করা হয়েছে।

এই README-তে শুধু command নয়, project-এর প্রতিটি folder/file-এর দায়িত্ব, request কীভাবে server থেকে database পর্যন্ত যায়, SQL query কীভাবে কাজ করে এবং প্রতিটি API কী করে—ধাপে ধাপে ব্যাখ্যা করা হয়েছে।

---

## 1. Project-এর বর্তমান অবস্থা

এই project-এ বর্তমানে নিচের কাজগুলো করা হয়েছে:

- Express application তৈরি করা হয়েছে।
- JSON, text এবং URL-encoded request body পড়ার middleware যোগ করা হয়েছে।
- NeonDB PostgreSQL database-এর সঙ্গে `pg` package দিয়ে connection pool তৈরি করা হয়েছে।
- `users` table তৈরি করার `initDB()` function লেখা হয়েছে।
- User create, read, update এবং delete করার API route লেখা হয়েছে।
- SQL query-তে parameterized values (`$1`, `$2`...) ব্যবহার করা হয়েছে।
- Development-এর জন্য `tsx watch` ব্যবহার করা হয়েছে।

> **গুরুত্বপূর্ণ:** কোডে CRUD route থাকলেও database initialization-এর SQL statement-এ একটি typo আছে: `IF NOT EXISTs` লেখা হয়েছে। PostgreSQL-এর সঠিক syntax হলো `IF NOT EXISTS`। তাই table creation query ঠিক না করা পর্যন্ত database initialization ব্যর্থ হতে পারে।

---

## 2. Technology Stack

| Technology / Package | এই project-এ কাজ |
|---|---|
| Node.js | JavaScript/TypeScript server-side runtime |
| TypeScript | JavaScript-এর ওপর type system |
| Express.js | HTTP server ও API route তৈরি |
| PostgreSQL | Relational database |
| NeonDB | Cloud-hosted PostgreSQL service |
| `pg` | Node.js থেকে PostgreSQL query চালানো |
| `Pool` | Database connection pool পরিচালনা |
| `dotenv` | `.env` file থেকে environment variable পড়া |
| `tsx` | TypeScript file চালানো এবং development-এ watch করা |
| `@types/express`, `@types/node`, `@types/pg` | TypeScript-এর type definitions |

---

## 3. Project Folder Structure

```text
assignment-2/
│
├── src/
│   ├── app.ts
│   │
│   ├── config/
│   │   └── index.ts
│   │
│   ├── db/
│   │   └── index.ts
│   │
│   └── server.ts
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

### প্রতিটি folder ও file-এর দায়িত্ব

#### `src/`

এখানে application-এর মূল TypeScript source code রাখা হয়েছে। Source code এক জায়গায় না রেখে দায়িত্ব অনুযায়ী আলাদা file/folder-এ ভাগ করা হয়েছে।

#### `src/app.ts` — Express application ও API routes

এই file-এ:

1. Express application তৈরি করা হয়েছে।
2. প্রয়োজনীয় middleware configure করা হয়েছে।
3. Root route (`GET /`) লেখা হয়েছে।
4. User-এর CRUD API routes লেখা হয়েছে।
5. Route থেকে database query চালানোর জন্য `pool` import করা হয়েছে।
6. শেষে `app` export করা হয়েছে।

এখানে `app.listen()` নেই। অর্থাৎ এই file application তৈরি ও configure করে; server কোন port-এ চালু হবে, সেটি `server.ts` ঠিক করে।

#### `src/config/index.ts` — Configuration management

এই file-এর দায়িত্ব হলো environment variable পড়া এবং প্রয়োজনীয় configuration এক জায়গায় রাখা।

```ts
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({
  path: path.join(process.cwd(), '.env'),
});

const config = {
  port: process.env.PORT,
  connectionString: process.env.DATABASE_URL as string,
};

export default config;
```

লাইন ধরে বোঝা:

- `dotenv` `.env` file থেকে variable `process.env`-এ load করে।
- `path` file path তৈরি করতে সাহায্য করে।
- `process.cwd()` বর্তমান working directory দেয়।
- `PORT` server-এর port নির্ধারণ করে।
- `DATABASE_URL` PostgreSQL connection string দেয়।
- `export default config` দিয়ে অন্য file-এ configuration ব্যবহার করা যায়।

`.env` file-এর format এমন হবে (নিজের আসল credential বসাবে):

```env
PORT=5000
DATABASE_URL=your_neon_database_connection_string
```

**সতর্কতা:** আসল database URL/password কখনো README, GitHub বা public repository-তে প্রকাশ করবে না।

#### `src/db/index.ts` — Database connection ও table initialization

এই file database-related কাজ করে।

```ts
import { Pool } from 'pg';
import config from '../config';

export const pool = new Pool({
  connectionString: config.connectionString,
});
```

- `Pool` হলো `pg` package-এর connection pool class।
- `new Pool()` PostgreSQL connection pool তৈরি করে।
- `connectionString` config file থেকে আসে।
- `export const pool` করার কারণে `app.ts`-সহ অন্য file-এ একই pool import করা যায়।

**Connection Pool কেন ব্যবহার করা হয়?**

প্রতিটি API request-এর জন্য নতুন database connection তৈরি না করে pool-এর connection পুনরায় ব্যবহার করা যায়। এতে connection পরিচালনা সহজ হয় এবং বারবার connection তৈরি করার overhead কমে।

এই file-এ `initDB()` function-ও আছে। এর কাজ হলো `users` table না থাকলে তৈরি করা।

বর্তমান SQL-এর typo ঠিক করে query হওয়া উচিত:

```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  age INT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### `src/server.ts` — Application চালু করা

```ts
import app from './app';
import config from './config';
import { initDB } from './db';
```

এই file প্রয়োজনীয় module import করে এবং server start করে।

- `app` হলো Express application।
- `config` থেকে port পাওয়া যায়।
- `initDB` database table initialize করার function।

বর্তমান code-এ `initDB()`-কে `await` করা হয়নি। ফলে database initialization শেষ হওয়ার আগেই `app.listen()` চলতে পারে। ভালো startup flow হবে database initialization সফল হওয়ার পর server চালু করা। এ ছাড়া `initDB()`-এর ভেতরে error catch করে শুধু log করা হচ্ছে; error হলে startup বন্ধ করার ব্যবস্থাও এখনো নেই।

---

## 4. Application কীভাবে কাজ করে?

একটি API request-এর সাধারণ flow:

```text
Client (Postman / Thunder Client)
              |
              | HTTP Request
              v
       src/server.ts
       Server starts
              |
              v
        src/app.ts
       Express App
              |
              v
          Middleware
       (express.json etc.)
              |
              v
          API Route
     GET / POST / PUT / DELETE
              |
              v
        src/db/index.ts
          Pool Query
              |
              v
       NeonDB PostgreSQL
              |
              v
        Query Result
              |
              v
        JSON Response
           to Client
```

উদাহরণ: `POST /api/v1/users` request এলে:

1. Client JSON body পাঠায়।
2. `express.json()` body parse করে।
3. POST route `req.body` থেকে user-এর তথ্য নেয়।
4. `pool.query()` PostgreSQL-এ INSERT query চালায়।
5. Database নতুন row তৈরি করে।
6. `RETURNING *` inserted row ফেরত দেয়।
7. Express `res.status(201).json()` দিয়ে response পাঠায়।

---

## 5. Middleware কী এবং এখানে কোনগুলো আছে?

Middleware হলো এমন function, যা request route handler-এ পৌঁছানোর আগে request/response processing করতে পারে।

`app.ts`-এ:

```ts
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
```

| Middleware | কাজ | সাধারণ Content-Type |
|---|---|---|
| `express.json()` | JSON body parse করে | `application/json` |
| `express.text()` | Raw text body parse করে | `text/plain` |
| `express.urlencoded({ extended: true })` | URL-encoded form data parse করে | `application/x-www-form-urlencoded` |

Middleware configure করার পর route handler-এ `req.body` ব্যবহার করে parsed body পাওয়া যায়।

---

## 6. Database Table বুঝে নেওয়া

`users` table-এ বর্তমানে এই column-গুলো define করা হয়েছে:

| Column | PostgreSQL type / constraint | অর্থ |
|---|---|---|
| `id` | `SERIAL PRIMARY KEY` | Automatically increment হওয়া unique ID |
| `name` | `VARCHAR(255)` | User-এর নাম |
| `email` | `VARCHAR(255) UNIQUE NOT NULL` | Required এবং duplicate হতে পারবে না |
| `password` | `VARCHAR(255) NOT NULL` | Required password field |
| `age` | `INT` | User-এর বয়স |
| `is_active` | `BOOLEAN DEFAULT true` | Default active status |
| `created_at` | `TIMESTAMP DEFAULT NOW()` | Record তৈরির সময় |
| `updated_at` | `TIMESTAMP DEFAULT NOW()` | Record তৈরির সময় initial timestamp |

### গুরুত্বপূর্ণ SQL ধারণা

- `CREATE TABLE`: নতুন table তৈরি করে।
- `IF NOT EXISTS`: একই নামে table থাকলে আবার create করে না।
- `PRIMARY KEY`: প্রতিটি row-কে uniquely identify করে।
- `SERIAL`: auto-incrementing integer column তৈরি করে।
- `NOT NULL`: column-এ `NULL` রাখা যাবে না।
- `UNIQUE`: একই value একাধিক row-তে থাকতে পারবে না।
- `DEFAULT true`: value না দিলে default `true` হবে।
- `NOW()`: বর্তমান timestamp দেয়।
- `RETURNING *`: INSERT/UPDATE/DELETE-এর affected row ফেরত দেয়।

---

## 7. API Documentation — CRUD Operations

Base URL:

```text
http://localhost:5000
```

বর্তমানে `app.ts`-এ ৬টি route আছে।

### 7.1 Root Route — Server check

| বিষয় | মান |
|---|---|
| Method | `GET` |
| Endpoint | `/` |
| কাজ | Server response পরীক্ষা |

Request:

```http
GET http://localhost:5000/
```

Response:

```json
{
  "success": true,
  "message": "This is root route",
  "author": "Rifad"
}
```

### 7.2 Create User — নতুন user তৈরি

| বিষয় | মান |
|---|---|
| Method | `POST` |
| Endpoint | `/api/v1/users` |
| SQL operation | `INSERT` |
| Success status | `201 Created` |

Request:

```http
POST http://localhost:5000/api/v1/users
Content-Type: application/json
```

Body:

```json
{
  "name": "Rifad",
  "email": "rifad@example.com",
  "password": "example-password",
  "age": 22
}
```

Route-এর মূল query:

```sql
INSERT INTO users (name, email, password, age)
VALUES ($1, $2, $3, $4)
RETURNING *;
```

Values:

```ts
[name, email, password, age]
```

**`$1`, `$2`, `$3`, `$4` কী?**

এগুলো PostgreSQL parameter placeholders। Query string-এর মধ্যে user input সরাসরি জুড়ে না দিয়ে আলাদা values হিসেবে পাঠানো হয়। এতে SQL injection-এর ঝুঁকি কমে।

**`RETURNING *` কী?**

নতুন insert হওয়া row-টি database থেকে ফেরত দেয়।

> Security note: বর্তমান route password সরাসরি insert করছে এবং `RETURNING *` দিয়ে password-সহ row response-এ পাঠাতে পারে। বাস্তব application-এ password hash করে store করতে হবে এবং response-এ password কখনো পাঠানো যাবে না।

### 7.3 Get All Users — সব user পাওয়া

| বিষয় | মান |
|---|---|
| Method | `GET` |
| Endpoint | `/api/v1/users` |
| SQL operation | `SELECT` |
| Success status | `200 OK` |

Request:

```http
GET http://localhost:5000/api/v1/users
```

Query:

```sql
SELECT * FROM users;
```

- `SELECT` database থেকে data পড়ে।
- `*` সব column নির্বাচন করে।
- `result.rows` পাওয়া সব row-এর array।

### 7.4 Get Single User — ID দিয়ে user পাওয়া

| বিষয় | মান |
|---|---|
| Method | `GET` |
| Endpoint | `/api/v1/users/:id` |
| SQL operation | `SELECT ... WHERE` |
| Success status | `200 OK` |

Request example:

```http
GET http://localhost:5000/api/v1/users/1
```

Query:

```sql
SELECT * FROM users WHERE id = $1;
```

এখানে `:id` হলো route parameter। `req.params.id` দিয়ে এটি পাওয়া যায়।

```ts
const { id } = req.params;
```

`WHERE id = $1` শুধু ওই ID-র row নির্বাচন করে।

**বর্তমান implementation-এর note:** ID না পাওয়া গেলে `result.rows[0]` undefined হতে পারে। এই route-এ এখনো explicit `404 User not found` check নেই।

### 7.5 Update User — user-এর তথ্য পরিবর্তন

| বিষয় | মান |
|---|---|
| Method | `PUT` |
| Endpoint | `/api/v1/users/:id` |
| SQL operation | `UPDATE` |
| Success status | `200 OK` |

Request example:

```http
PUT http://localhost:5000/api/v1/users/1
Content-Type: application/json
```

Body example:

```json
{
  "name": "Updated Name",
  "age": 23,
  "is_active": false
}
```

মূল query:

```sql
UPDATE users
SET
  name = COALESCE($1, name),
  password = COALESCE($2, password),
  age = COALESCE($3, age),
  is_active = COALESCE($4, is_active),
  updated_at = NOW()
WHERE id = $5
RETURNING *;
```

Values:

```ts
[name ?? null, password ?? null, age ?? null, is_active ?? null, id]
```

**`COALESCE(value, existing_column)` কী করে?**

`COALESCE` প্রথম non-NULL value ফেরত দেয়।

- নতুন value দেওয়া হলে সেই value ব্যবহার হবে।
- value `NULL` হলে আগের column value রাখা হবে।

উদাহরণ: শুধু `name` পাঠালে `age`, `password` এবং `is_active` আগের মতো থাকবে।

**`updated_at = NOW()`** update operation-এর সময় timestamp-টি বর্তমান সময়ে সেট করে।

**`result.rowCount === 0`** হলে বোঝায় ওই ID-তে কোনো row update হয়নি। তখন route `404 User not found` পাঠায়।

> `PUT` সাধারণত সম্পূর্ণ resource replace বোঝায়; এখানে optional field দিয়ে partial update করা হচ্ছে। REST semantics অনুযায়ী পরে `PATCH` ব্যবহার করার কথা বিবেচনা করা যায়। তবে বর্তমান route হলো `PUT`।

### 7.6 Delete User — user মুছে ফেলা

| বিষয় | মান |
|---|---|
| Method | `DELETE` |
| Endpoint | `/api/v1/users/:id` |
| SQL operation | `DELETE` |
| Success status | `200 OK` |

Request example:

```http
DELETE http://localhost:5000/api/v1/users/1
```

Query:

```sql
DELETE FROM users
WHERE id = $1
RETURNING *;
```

- `DELETE FROM users` user row মুছে দেয়।
- `WHERE id = $1` নির্দিষ্ট ID-র row নির্বাচন করে।
- `RETURNING *` মুছে ফেলা row ফেরত দেয়।
- `rowCount === 0` হলে user পাওয়া যায়নি, তাই `404` response পাঠানো হয়।

---

## 8. `async`, `await`, `try/catch` এবং `pool.query()`

Database query asynchronous operation। তাই route handler-এ `async/await` ব্যবহার করা হয়েছে।

```ts
try {
  const result = await pool.query('SELECT * FROM users');
  res.status(200).json({
    success: true,
    data: result.rows,
  });
} catch (error: any) {
  res.status(500).json({
    success: false,
    message: error?.message,
  });
}
```

- `async`: function-কে asynchronous function করে।
- `await`: Promise resolve/reject হওয়া পর্যন্ত ওই async function-এর পরের কাজ অপেক্ষা করায়।
- `try`: সফল operation-এর code রাখা হয়।
- `catch`: error হলে তা handle করা হয়।
- `pool.query()`: database-এ SQL query পাঠায়।
- `result.rows`: query থেকে পাওয়া row-এর array।
- `result.rowCount`: কতটি row affected হয়েছে।

বর্তমান error handler কিছু ক্ষেত্রে raw error object client-কে পাঠায়। Production application-এ database-এর internal details client-কে না দেখিয়ে safe error message পাঠানো উচিত।

---

## 9. Installation ও Run করার নিয়ম

### Step 1: Project folder-এ যাও

```bash
cd assignment-2
```

### Step 2: Dependencies install করো

```bash
npm install
```

### Step 3: `.env` configure করো

Project root-এ `.env` file রাখো:

```env
PORT=5000
DATABASE_URL=your_neon_database_connection_string
```

NeonDB dashboard থেকে নিজের PostgreSQL connection string নিতে হবে। আসল credential public-এ share করবে না।

### Step 4: Development server চালু করো

```bash
npm run dev
```

`package.json`-এ script:

```json
{
  "scripts": {
    "dev": "tsx watch ./src/server.ts"
  }
}
```

`tsx watch` development mode-এ source file পরিবর্তন হলে server process restart করে।

### Step 5: Server পরীক্ষা করো

```text
http://localhost:5000/
```

Terminal-এ server চালু হওয়ার log দেখা উচিত।

---

## 10. `package.json` ও `tsconfig.json`

### `package.json`

এখানে project metadata, dependency এবং npm script থাকে।

```json
"scripts": {
  "dev": "tsx watch ./src/server.ts"
}
```

- `npm install`: dependency install করে।
- `npm run dev`: development server চালু করে।
- `npm test`: বর্তমান project-এ placeholder script; এখনো automated test configure করা হয়নি।

### `tsconfig.json`

TypeScript compiler কীভাবে project-এর `.ts` file বুঝবে ও compile করবে, তা এখানে configure করা হয়।

| Option | অর্থ |
|---|---|
| `rootDir: "./src"` | Source TypeScript file-এর root folder |
| `outDir: "./dist"` | Compile output folder |
| `module: "esnext"` | ES module syntax ব্যবহার |
| `target: "esnext"` | Modern JavaScript target |
| `moduleResolution: "bundler"` | Bundler-style module resolution |
| `strict: true` | Strict type checking চালু |
| `sourceMap: true` | Debugging-এর জন্য source map তৈরি |
| `declaration: true` | Type declaration file তৈরি |
| `skipLibCheck: true` | Dependency declaration file-এর type checking skip |

---

## 11. Current Issues ও Security Checklist

এইগুলো বর্তমান code review-এ পাওয়া বিষয়; সবগুলো এখনো fix হয়েছে এমন নয়।

- [ ] `src/db/index.ts`-এ `IF NOT EXISTs` typo ঠিক করে `IF NOT EXISTS` করা।
- [ ] `server.ts`-এ `await initDB()` ব্যবহার করে database initialize হওয়ার পর server listen করানো।
- [ ] Database initialization fail হলে server start বন্ধ করার ব্যবস্থা করা।
- [ ] `.gitignore`-এ `node_modules/` ও `dist/` যোগ করা; `.env` ignore করা আছে।
- [ ] Password hash করে database-এ রাখা (যেমন bcrypt)।
- [ ] API response থেকে password বাদ দেওয়া।
- [ ] Request body validation যোগ করা।
- [ ] `GET /api/v1/users/:id`-এ user না পেলে `404` পাঠানো।
- [ ] Duplicate email (`UNIQUE` constraint) error আলাদাভাবে handle করা।
- [ ] Raw database error object client-কে না পাঠানো।
- [ ] Authentication ও authorization যোগ করা।
- [ ] Automated API test যোগ করা।
- [ ] Production-এর জন্য logging ও centralized error handling তৈরি করা।

**বিশেষ নিরাপত্তা সতর্কতা:** database credential যদি কখনো public repository বা অন্য কারও সঙ্গে share হয়ে থাকে, NeonDB থেকে password rotate করে নতুন connection string `.env`-এ ব্যবহার করো।

---

## 12. Practice করার জন্য SQL

Database-এর ধারণা আরও ভালো করতে NeonDB SQL Editor-এ নিচের query-গুলো practice করতে পারো।

```sql
-- সব user দেখা
SELECT * FROM users;

-- নির্দিষ্ট ID-র user দেখা
SELECT * FROM users WHERE id = 1;

-- active user দেখা
SELECT * FROM users WHERE is_active = true;

-- user-এর বয়স পরিবর্তন
UPDATE users SET age = 25 WHERE id = 1;

-- user delete করা
DELETE FROM users WHERE id = 1;
```

সতর্কতা: `UPDATE` বা `DELETE` চালানোর আগে `WHERE` condition ঠিক আছে কি না যাচাই করবে। `WHERE` বাদ পড়লে একাধিক বা সব row পরিবর্তন/মুছে যেতে পারে।

---

## 13. Learning Summary

এই project করতে গিয়ে যে backend concepts practice হচ্ছে:

1. Express application তৈরি ও configure করা।
2. Middleware দিয়ে request body parse করা।
3. Routes ও HTTP methods বোঝা।
4. `req.body` থেকে request data নেওয়া।
5. `req.params` দিয়ে URL parameter নেওয়া।
6. `res.status().json()` দিয়ে response পাঠানো।
7. PostgreSQL connection pool তৈরি করা।
8. SQL `CREATE`, `INSERT`, `SELECT`, `UPDATE`, `DELETE` ব্যবহার করা।
9. Parameterized query ও `$1`, `$2` placeholders বোঝা।
10. `RETURNING *` ও `rowCount` ব্যবহার করা।
11. `async/await` এবং `try/catch` দিয়ে asynchronous database operation handle করা।
12. Configuration `.env` file-এ রাখা।

**মনে রাখবে:** `app.ts` application ও routes সামলায়, `config/index.ts` configuration সামলায়, `db/index.ts` database connection ও table initialization সামলায়, আর `server.ts` application চালু করে। এই separation-টাই project structure বোঝার মূল বিষয়।
