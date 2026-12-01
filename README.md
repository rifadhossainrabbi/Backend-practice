# Assignment 2 — User Management REST API

এই project-এ Node.js, Express.js, TypeScript এবং PostgreSQL (NeonDB) ব্যবহার করে একটি modular User Management REST API তৈরি করা হয়েছে।

এই README-তে ZIP-এর বর্তমান source code অনুযায়ী কী কী কাজ করা হয়েছে, প্রতিটি file-এর দায়িত্ব, request flow, CRUD API, TypeScript type declaration-এর অবস্থা এবং যেসব জায়গায় উন্নতি দরকার—সব আলাদা করে ব্যাখ্যা করা হয়েছে।

> **গুরুত্বপূর্ণ:** নিচের “করা হয়েছে” অংশটি ZIP-এর code দেখে লেখা। “যা ঠিক করা দরকার” অংশে code review-তে পাওয়া সমস্যা উল্লেখ করা হয়েছে; এগুলোকে completed feature হিসেবে ধরা যাবে না।

---

# 1. Project-এর বর্তমান অগ্রগতি

বর্তমান project-এ যা করা হয়েছে:

- Express application তৈরি করা হয়েছে।
- Express-এর built-in middleware configure করা হয়েছে।
- User-related route আলাদা `user.route.ts` file-এ রাখা হয়েছে।
- Route handler/controller logic `user.controller.ts`-এ রাখা হয়েছে।
- Database query `user.service.ts`-এ রাখা হয়েছে।
- User-এর TypeScript interface `user.interface.ts`-এ declare করা হয়েছে।
- PostgreSQL-এর জন্য `pg` package-এর `Pool` ব্যবহার করা হয়েছে।
- NeonDB connection string `.env` থেকে নেওয়া হচ্ছে।
- Database table তৈরির জন্য `initDB()` function লেখা হয়েছে।
- User create, get all, get by ID, update এবং delete করার service/controller/route লেখা হয়েছে।
- SQL query-তে parameter placeholders (`$1`, `$2`...) ব্যবহার করা হয়েছে।
- Update query-তে `COALESCE()` এবং `updated_at = NOW()` ব্যবহার করা হয়েছে।
- Update ও Delete-এর ক্ষেত্রে `rowCount === 0` হলে `404 User not found` response দেওয়া হয়েছে।
- Development server চালানোর জন্য `tsx watch` script ব্যবহার করা হয়েছে।

## এখনো অসম্পূর্ণ / উন্নতি প্রয়োজন

- `CREATE TABLE IF NOT EXISTs` SQL syntax ভুল।
- `server.ts`-এ `initDB()`-কে `await` করা হয়নি।
- `GET by ID` route-এ user না পেলে `404` check নেই।
- Request body-এর TypeScript type controller-এ নির্দিষ্ট করা হয়নি; Express-এর default `req.body` এখানে effectively `any`।
- `IUser` interface create এবং update—দুই ধরনের payload-এর জন্য একসঙ্গে ব্যবহার করা হয়েছে, যা ঠিক নয়।
- `IUser.id`-এর type `string`, কিন্তু PostgreSQL `SERIAL` ID integer তৈরি করে।
- Password hash করা হয়নি এবং response-এ password চলে যেতে পারে।
- Validation, authentication, authorization এবং automated test এখনো যোগ করা হয়নি।

---

# 2. Technology Stack

| Technology / Package | Project-এ ব্যবহার |
|---|---|
| Node.js | Server-side JavaScript runtime |
| TypeScript | JavaScript-এর সঙ্গে static typing |
| Express.js | HTTP server, middleware ও API routes |
| PostgreSQL | Relational database |
| NeonDB | Cloud-hosted PostgreSQL |
| `pg` | Node.js থেকে PostgreSQL query চালানো |
| `Pool` | Database connection pool |
| `dotenv` | `.env` থেকে environment variable load |
| `tsx` | TypeScript file চালানো এবং watch mode |
| `@types/express` | Express-এর TypeScript type definitions |
| `@types/node` | Node.js-এর TypeScript type definitions |
| `@types/pg` | `pg` package-এর TypeScript type definitions |

---

# 3. Project Folder Structure

ZIP-এর বর্তমান structure:

```text
assignment-2/
│
├── src/
│   ├── app.ts
│   ├── server.ts
│   │
│   ├── config/
│   │   └── index.ts
│   │
│   ├── db/
│   │   └── index.ts
│   │
│   └── modules/
│       └── users/
│           ├── user.controller.ts
│           ├── user.interface.ts
│           ├── user.route.ts
│           └── user.service.ts
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── tsconfig.json
```

## কোন file কী কাজ করে?

### `src/app.ts` — Express application

এই file-এ:

- Express application তৈরি করা হয়েছে।
- JSON, text ও URL-encoded middleware configure করা হয়েছে।
- `/api/v1/users` path-এ `userRoute` mount করা হয়েছে।
- `/` root route তৈরি করা হয়েছে।
- Express application-টি export করা হয়েছে।

এখানে `app.listen()` নেই। Server চালু করার কাজ `server.ts` করে।

বর্তমান code-এ `pool` import করা হয়েছে কিন্তু ব্যবহার করা হয়নি। এই unused import সরিয়ে দেওয়া উচিত।

### `src/server.ts` — Server startup

এই file `app`, `config` এবং `initDB` import করে।

বর্তমান code:

```ts
const main = async () => {
  initDB();

  app.listen(config.port, () => {
    console.log(`The server is running on the port ${config.port}`);
  });
};

main();
```

এখানে `main()` function server চালু করে। তবে `initDB()`-এর আগে `await` নেই। ফলে database table তৈরি হওয়ার কাজ শেষ হওয়ার আগেই server listen শুরু করতে পারে।

আরও নিরাপদ startup flow-এর উদাহরণ:

```ts
const main = async () => {
  await initDB();

  app.listen(config.port, () => {
    console.log(`The server is running on the port ${config.port}`);
  });
};

main().catch((error) => {
  console.error('Application startup failed:', error);
  process.exit(1);
});
```

এটি ব্যবহার করার আগে `initDB()`-কে এমনভাবে update করতে হবে যেন database error হলে সেটি throw করে; শুধু catch করে log করলে `main()` বুঝতে পারবে না initialization ব্যর্থ হয়েছে।

### `src/config/index.ts` — Configuration

বর্তমান code:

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

ব্যাখ্যা:

- `dotenv.config()` `.env` file load করে।
- `process.cwd()` বর্তমান working directory দেয়।
- `path.join()` দিয়ে `.env` file-এর path তৈরি হয়।
- `process.env.PORT` server-এর port নেয়।
- `process.env.DATABASE_URL` PostgreSQL connection string নেয়।
- `config` object অন্য file-এ ব্যবহার করার জন্য export করা হয়েছে।

`.env`-এর format:

```env
PORT=5000
DATABASE_URL=your_neon_database_connection_string
```

নিজের আসল connection string বা password README/GitHub-এ প্রকাশ করবে না।

**TypeScript note:** `process.env.DATABASE_URL as string` শুধু TypeScript-কে বলে value-টিকে string হিসেবে ধরতে। এটি runtime-এ value আছে কি না যাচাই করে না। তাই environment variable না থাকলে আলাদাভাবে check করা উচিত।

### `src/db/index.ts` — Database connection

বর্তমান code:

```ts
import { Pool } from 'pg';
import config from '../config';

export const pool = new Pool({
  connectionString: config.connectionString,
});
```

- `Pool` PostgreSQL connection pool তৈরি করে।
- `connectionString` config file থেকে আসে।
- `pool` export করা হয়েছে, যাতে service file-এ import করে query চালানো যায়।

**Connection Pool:** প্রতিটি request-এর জন্য নতুন connection না খুলে connection pool-এর connection reuse করা যায়।

এই file-এ `initDB()` function আছে, যা `users` table তৈরি করার চেষ্টা করে। বর্তমান SQL-এ `IF NOT EXISTs` লেখা হয়েছে; PostgreSQL-এর সঠিক keyword হলো `IF NOT EXISTS`। সঠিক statement:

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

### `src/modules/users/` — User module

User module-কে চারটি দায়িত্বে ভাগ করা হয়েছে:

| File | দায়িত্ব |
|---|---|
| `user.interface.ts` | User data-এর TypeScript shape/type |
| `user.route.ts` | কোন HTTP method কোন controller চালাবে |
| `user.controller.ts` | Request নেওয়া, service call, response পাঠানো |
| `user.service.ts` | Database-এর SQL query চালানো |

এটি modular structure-এর একটি ভালো শুরু। Route, Controller ও Service আলাদা রাখায় code পড়া এবং maintain করা সহজ হয়।

---

# 4. Request কীভাবে কাজ করে? (Complete Flow)

```text
Client (Postman / Thunder Client)
              |
              | HTTP Request
              v
          src/server.ts
          Server Startup
              |
              v
           src/app.ts
         Express Application
              |
              v
           Middleware
       express.json() etc.
              |
              v
       src/modules/users/
          user.route.ts
        Route matching
              |
              v
       user.controller.ts
    Request / Response handling
              |
              v
        user.service.ts
         SQL queries
              |
              v
         src/db/index.ts
           PostgreSQL Pool
              |
              v
        NeonDB PostgreSQL
              |
              v
          Query Result
              |
              v
       Controller JSON Response
              |
              v
             Client
```

উদাহরণ: `POST /api/v1/users` request এলে:

1. Client user-এর তথ্য JSON body-তে পাঠায়।
2. `express.json()` JSON body parse করে।
3. `user.route.ts` POST request-এর জন্য `createUser` controller নির্বাচন করে।
4. `user.controller.ts` `req.body` নিয়ে service call করে।
5. `user.service.ts` `pool.query()` দিয়ে INSERT query চালায়।
6. PostgreSQL নতুন row তৈরি করে।
7. `RETURNING *` inserted row ফেরত দেয়।
8. Controller `201` status ও JSON response পাঠায়।

---

# 5. Middleware

`app.ts`-এ তিনটি built-in middleware configure করা হয়েছে:

```ts
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
```

| Middleware | কাজ |
|---|---|
| `express.json()` | JSON request body parse করে |
| `express.text()` | Plain text request body parse করে |
| `express.urlencoded({ extended: true })` | URL-encoded form data parse করে |

Middleware route handler-এর আগে request process করে। তাই controller-এ parsed body পাওয়া যায়।

---

# 6. User Interface / Type Declaration

বর্তমান `user.interface.ts`:

```ts
export interface IUser {
  id?: string;
  name: string;
  email: string;
  password: string;
  age: number;
  is_active?: boolean;
}
```

## এই interface কি ঠিক আছে?

**পুরোপুরি ঠিক নয়।** Basic interface হিসেবে কাজের শুরু ভালো, কিন্তু database schema এবং API-এর create/update behavior-এর সঙ্গে কয়েকটি mismatch আছে।

### সমস্যা ১: `id?: string`

Database-এ:

```sql
id SERIAL PRIMARY KEY
```

`SERIAL` integer ID তৈরি করে। তাই TypeScript model-এ ID সাধারণত `number` হওয়া উচিত, `string` নয়।

```ts
id: number;
```

### সমস্যা ২: একই `IUser` create এবং update—দুই জায়গায় ব্যবহার

Create করার সময় name, email, password প্রয়োজন হতে পারে। কিন্তু Update করার সময় সব field পাঠানো বাধ্যতামূলক নয়।

বর্তমান service:

```ts
const updateUserByIdFromDB = async (payload: IUser, id: string) => {
```

এখানে `IUser` ব্যবহার করায় TypeScript অনুযায়ী update payload-এ `name`, `email`, `password`, `age` সব required। অথচ SQL-এ `COALESCE()` দিয়ে optional field update করার ব্যবস্থা করা হয়েছে।

এটি type design-এর mismatch।

### সমস্যা ৩: `age: number`

Database-এ `age INT` column-এ `NOT NULL` দেওয়া নেই। অর্থাৎ database `NULL` গ্রহণ করতে পারে। কিন্তু interface-এ `age: number` বাধ্যতামূলক।

API-তে age optional করতে চাইলে type-ও সেই অনুযায়ী হওয়া উচিত।

### প্রস্তাবিত Type Design

একটি পরিষ্কার design হতে পারে:

```ts
export interface IUser {
  id: number;
  name: string | null;
  email: string;
  password: string;
  age: number | null;
  is_active: boolean;
}

export type CreateUserInput = {
  name: string;
  email: string;
  password: string;
  age?: number;
};

export type UpdateUserInput = {
  name?: string;
  password?: string;
  age?: number;
  is_active?: boolean;
};
```

এখানে:

- `IUser` database থেকে পাওয়া পূর্ণ user record বোঝায়।
- `CreateUserInput` নতুন user তৈরির request body বোঝায়।
- `UpdateUserInput` update করার সময় optional fields বোঝায়।
- `id` number, কারণ database-এর `SERIAL` integer।
- `name` ও `age` nullable, কারণ বর্তমান table schema-তে এগুলো `NOT NULL` নয়।
- `is_active` boolean, কারণ column-এর type BOOLEAN এবং default true।

**খেয়াল রাখবে:** এই proposed types ব্যবহার করতে হলে `user.service.ts` এবং controller-এর parameter type-ও update করতে হবে। শুধু interface file পরিবর্তন করলেই পুরো type mismatch ঠিক হবে না।

আরও একটি design decision: যদি business rule অনুযায়ী `name` এবং `age` অবশ্যই দিতে হয়, তাহলে database column-এও `NOT NULL` constraint দেওয়া এবং create input-এ required রাখা উচিত। Type ও database schema একই rule অনুসরণ করবে।

---

# 7. CRUD API Documentation

Base URL:

```text
http://localhost:5000
```

User route mount করা হয়েছে:

```ts
app.use('/api/v1/users', userRoute);
```

`user.route.ts`-এ পাঁচটি route আছে।

| Method | Endpoint | Controller | কাজ |
|---|---|---|---|
| POST | `/api/v1/users` | `createUser` | নতুন user তৈরি |
| GET | `/api/v1/users` | `getAllUsers` | সব user পাওয়া |
| GET | `/api/v1/users/:id` | `getUserById` | নির্দিষ্ট user পাওয়া |
| PUT | `/api/v1/users/:id` | `updateUserById` | user update |
| DELETE | `/api/v1/users/:id` | `deleteUserById` | user delete |

## 7.1 Create User

Request:

```http
POST /api/v1/users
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

Controller `userService.createUserIntoDB(req.body)` call করে।

Service query:

```sql
INSERT INTO users (name, email, password, age)
VALUES ($1, $2, $3, $4)
RETURNING *;
```

Values:

```ts
[name, email, password, age]
```

Response status: `201 Created`

**সতর্কতা:** বর্তমান code password hash না করে database-এ রাখে এবং `RETURNING *`-এর কারণে password response-এ চলে আসতে পারে। Production-এ এটি অবশ্যই ঠিক করতে হবে।

## 7.2 Get All Users

Request:

```http
GET /api/v1/users
```

Service query:

```sql
SELECT * FROM users;
```

`result.rows`-এ পাওয়া user records controller response-এর `data`-তে পাঠানো হয়।

Response status: `200 OK`

## 7.3 Get User By ID

Request:

```http
GET /api/v1/users/1
```

Service query:

```sql
SELECT * FROM users WHERE id = $1;
```

Controller থেকে `req.params.id` service-এ পাঠানো হয়।

Response status: `200 OK` (বর্তমান controller-এ)।

**অসম্পূর্ণতা:** user না থাকলে `result.rows[0]` undefined হতে পারে। এই controller-এ এখনো explicit `404` check নেই।

## 7.4 Update User

Request:

```http
PUT /api/v1/users/1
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

Service query:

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

`COALESCE(new_value, old_column)`:

- নতুন value NULL না হলে নতুন value ব্যবহার করে।
- নতুন value NULL হলে আগের column value রেখে দেয়।

`rowCount === 0` হলে controller `404 User not found` পাঠায়।

## 7.5 Delete User

Request:

```http
DELETE /api/v1/users/1
```

Service query:

```sql
DELETE FROM users
WHERE id = $1
RETURNING *;
```

`rowCount === 0` হলে controller `404 User not found` পাঠায়। অন্যথায় `200 OK` response দেয়।

---

# 8. Route, Controller ও Service-এর পার্থক্য

এই তিনটি file-এর কাজ আলাদা:

### Route — কোন URL-এ কোন function চলবে

```ts
router.post('/', userController.createUser);
router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.put('/:id', userController.updateUserById);
router.delete('/:id', userController.deleteUserById);
```

Route শুধু HTTP method ও endpoint-এর সঙ্গে controller connect করে।

### Controller — Request ও Response সামলায়

উদাহরণ:

```ts
const getAllUsers = async (req: Request, res: Response) => {
  try {
    const result = await userService.getAllusersFromDB();

    res.status(200).json({
      success: true,
      message: 'All users fetched successfully',
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};
```

Controller:

- request থেকে data নেয়;
- service function call করে;
- success/error অনুযায়ী response পাঠায়।

### Service — Database logic সামলায়

উদাহরণ:

```ts
const getAllusersFromDB = async () => {
  const result = await pool.query('SELECT * FROM users');
  return result;
};
```

Service-এ SQL query রাখা হয়েছে। Controller সরাসরি SQL না লেখায় separation বজায় থাকে।

---

# 9. TypeScript Type Declaration Review

Project-এ TypeScript ব্যবহার করা হয়েছে, তবে type safety এখনো পুরোপুরি অর্জিত হয়নি।

## ভালো দিক

- `Application`, `Request`, `Response` type import করা হয়েছে।
- `import type` syntax ব্যবহার করা হয়েছে।
- `IUser` interface declare করা হয়েছে।
- Service function-এর payload-এ `IUser` ব্যবহার করা হয়েছে।
- `tsconfig.json`-এ `strict: true` আছে।
- `verbatimModuleSyntax: true` আছে।
- `noUncheckedIndexedAccess: true` আছে।
- `exactOptionalPropertyTypes: true` আছে।

## যেসব জায়গায় type improve করা দরকার

### ১. Controller-এর `req.body` typed নয়

বর্তমান:

```ts
const createUser = async (req: Request, res: Response) => {
  const result = await userService.createUserIntoDB(req.body);
};
```

এখানে `Request`-এর body generic দেওয়া হয়নি। Express-এর default body type `any`, তাই `req.body`-তে ভুল property পাঠালেও TypeScript যথাযথভাবে ধরতে পারবে না।

Create controller-এ উদাহরণ:

```ts
import type { Request, Response } from 'express';
import type { CreateUserInput } from './user.interface';

const createUser = async (
  req: Request<{}, {}, CreateUserInput>,
  res: Response,
) => {
  // controller logic
};
```

Update controller-এ `UpdateUserInput` ব্যবহার করা উচিত।

> TypeScript request body type runtime validation নয়। Client ভুল data পাঠাতে পারে; তাই Zod বা অন্য validation library দিয়ে runtime validation প্রয়োজন।

### ২. `id as string` cast

বর্তমান:

```ts
const { id } = req.params;
await userService.getUserByIdFromDB(id as string);
```

এখানে `as string` দিয়ে type assertion করা হয়েছে। এটি runtime conversion করে না। Express route parameter string হওয়ায় project-এর Express type অনুযায়ী সরাসরি string ব্যবহার করা সম্ভব কি না যাচাই করে unnecessary assertion বাদ দেওয়া ভালো।

### ৩. `error: any`

বর্তমান controller-গুলোতে:

```ts
catch (error: any) {
```

`any` TypeScript-এর type checking দুর্বল করে। এর পরিবর্তে `unknown` ব্যবহার করে error type narrow করা ভালো:

```ts
catch (error: unknown) {
  const message =
    error instanceof Error ? error.message : 'Something went wrong';

  res.status(500).json({
    success: false,
    message,
  });
}
```

### ৪. Database result-এর row type

বর্তমানে `pool.query()`-তে row generic দেওয়া হয়নি। তাই database result-এর row shape স্পষ্টভাবে declare করা ভালো।

উদাহরণ:

```ts
const result = await pool.query<IUser>(
  'SELECT * FROM users',
);
```

এটি ব্যবহার করার আগে `IUser`-কে database row-এর প্রকৃত shape অনুযায়ী ঠিক করতে হবে।

### ৫. `config.connectionString as string`

এই assertion runtime-এ environment variable আছে কি না যাচাই করে না। Application startup-এর সময় `DATABASE_URL` missing হলে error দিয়ে বন্ধ করা উচিত।

---

# 10. `tsconfig.json` Review

বর্তমান গুরুত্বপূর্ণ compiler options:

| Option | বর্তমান value | কাজ |
|---|---|---|
| `rootDir` | `./src` | Source file-এর root |
| `outDir` | `./dist` | Compiled file-এর output |
| `module` | `esnext` | ES module output |
| `target` | `esnext` | JavaScript target |
| `moduleResolution` | `bundler` | Bundler-style module resolution |
| `types` | `["node"]` | Node.js global types |
| `sourceMap` | `true` | Debugging support |
| `declaration` | `true` | `.d.ts` declaration file generate |
| `declarationMap` | `true` | Declaration source mapping |
| `noUncheckedIndexedAccess` | `true` | Indexed access-এ undefined বিবেচনা |
| `exactOptionalPropertyTypes` | `true` | Optional property-র strict semantics |
| `strict` | `true` | Strict type checking |
| `verbatimModuleSyntax` | `true` | Type-only import/export স্পষ্ট করা |
| `isolatedModules` | `true` | প্রতিটি file আলাদাভাবে transpile করা যায় এমন সীমা |
| `noUncheckedSideEffectImports` | `true` | Side-effect import resolve না হলে error |
| `moduleDetection` | `force` | প্রতিটি file-কে module হিসেবে ধরা |
| `skipLibCheck` | `true` | Dependency declaration file check skip |

## `declaration: true` কি ঠিক?

হ্যাঁ, এটি TypeScript compiler-কে `.d.ts` declaration file generate করতে বলে। Library/package তৈরি করলে এটি কাজে লাগে।

তবে এই project-এ বর্তমানে `tsx watch` দিয়ে TypeScript সরাসরি চালানো হচ্ছে। `tsx` development runtime নিজে declaration file generate করে না। Declaration file তৈরি করতে `tsc` চালাতে হবে।

Project-টি যদি শুধু backend application হয় এবং অন্য project-এ type declaration publish করার পরিকল্পনা না থাকে, তাহলে `declaration` ও `declarationMap` এখন বাধ্যতামূলক নয়। রাখতে পারো, তবে build script configure করতে হবে।

## `moduleResolution: "bundler"` কি ঠিক?

বর্তমান project-এ Node.js + `tsx` + ESM ব্যবহার হচ্ছে। `bundler` resolution bundler-oriented। সরাসরি Node.js ESM application-এর জন্য `NodeNext` module ও resolution configuration-ও বিবেচনা করা যায়। তবে পরিবর্তনের আগে package-এর ESM setup এবং import path পরীক্ষা করতে হবে।

---

# 11. Install ও Run

Project folder-এ:

```bash
npm install
```

`.env` configure করো:

```env
PORT=5000
DATABASE_URL=your_neon_database_connection_string
```

Development server:

```bash
npm run dev
```

বর্তমান `package.json` script:

```json
"dev": "tsx watch ./src/server.ts"
```

Root route পরীক্ষা:

```text
http://localhost:5000/
```

User API:

```text
http://localhost:5000/api/v1/users
```

---

# 12. Package ও Type Dependencies

বর্তমান `package.json` অনুযায়ী:

### Dependencies

- `express`
- `pg`
- `dotenv`
- `tsx`
- `@types/pg`

### Dev Dependencies

- `@types/express`
- `@types/node`
- `typescript`

`@types/pg` বর্তমানে `dependencies`-এ আছে। সাধারণত এটি `devDependencies`-এ রাখা যায়, কারণ এটি compile-time type package; runtime-এ প্রয়োজন হয় না। তবে এটি application চালানোর মূল বাধা নয়।

`npm test` script এখনো placeholder:

```json
"test": "echo \"Error: no test specified\" && exit 1"
```

অর্থাৎ automated test এখনো তৈরি করা হয়নি।

---

# 13. Current Issues & Next Improvements

নিচের checklist-টি বর্তমান source code review অনুযায়ী:

## Must Fix

- [ ] `CREATE TABLE IF NOT EXISTs` → `CREATE TABLE IF NOT EXISTS`।
- [ ] `server.ts`-এ `await initDB()` করা।
- [ ] Database initialization fail হলে server startup বন্ধ করা।
- [ ] `IUser.id`-কে database ID-এর সঙ্গে মিলিয়ে `number` করা।
- [ ] Create ও Update-এর জন্য আলাদা input type তৈরি করা।
- [ ] Controller-এর `req.body`-তে নির্দিষ্ট type দেওয়া।
- [ ] `GET /:id`-এ user না পেলে `404` response দেওয়া।
- [ ] Password hash করে store করা।
- [ ] Response থেকে password বাদ দেওয়া।
- [ ] `error: any` বাদ দিয়ে `unknown` ব্যবহার করা।
- [ ] Request body runtime validation যোগ করা।

## Next Level Improvements

- [ ] Centralized error handling middleware।
- [ ] Authentication (JWT/session)।
- [ ] Authorization / Role-Based Access Control।
- [ ] Pagination ও filtering।
- [ ] Automated API testing।
- [ ] Logging।
- [ ] Build/start scripts।
- [ ] Environment variable validation।

---

# 14. Practice SQL

```sql
-- সব user দেখা
SELECT * FROM users;

-- ID দিয়ে user দেখা
SELECT * FROM users WHERE id = 1;

-- Active user দেখা
SELECT * FROM users WHERE is_active = true;

-- User-এর age update
UPDATE users SET age = 25 WHERE id = 1;

-- User delete
DELETE FROM users WHERE id = 1;
```

সতর্কতা: `UPDATE` ও `DELETE` query চালানোর আগে `WHERE` condition যাচাই করবে।

---

# 15. Learning Summary

এই assignment-এ তুমি শুধু CRUD API তৈরি করোনি; code-কে আলাদা layer-এ সাজানোর practice-ও করেছ।

- **Route:** কোন endpoint-এ কোন controller চলবে।
- **Controller:** request ও response handle করবে।
- **Service:** business/database operation চালাবে।
- **Interface:** TypeScript-এ data structure declare করবে।
- **Database:** PostgreSQL-এ data store করবে।
- **Config:** environment variable manage করবে।
- **App:** Express middleware ও route configure করবে।
- **Server:** application start করবে।

সবচেয়ে গুরুত্বপূর্ণ বিষয়: TypeScript interface, API input type এবং database schema—এই তিনটির মধ্যে সামঞ্জস্য রাখতে হবে। `IUser` হলো database-এর পূর্ণ User record, আর Create/Update input হলো client থেকে আসা data। এদের আলাদা type রাখলে project আরও maintainable ও type-safe হবে।
