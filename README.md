# Assignment 2 -- Express.js + TypeScript + PostgreSQL (NeonDB)

এই project-এ এখন পর্যন্ত Express.js, TypeScript এবং PostgreSQL ব্যবহার করে
একটি basic backend server তৈরি করা হয়েছে। PostgreSQL database হিসেবে
NeonDB ব্যবহার করা হচ্ছে। বর্তমানে server চালু করা, middleware configure
করা, database connection তৈরি করা, `users` table initialize করার চেষ্টা
এবং user create করার API route লেখা হয়েছে।

> **Project status:** এটি এখনো প্রাথমিক পর্যায়ের কাজ। User create endpoint
> আছে, তবে validation, authentication, authorization, error handling
> refinement, এবং বাকি CRUD operations এখনো যোগ করা হয়নি।

------------------------------------------------------------------------

## 1. Tech Stack

  Technology     ব্যবহার
  -------------- ---------------------------------------------------------
  Node.js        JavaScript runtime
  TypeScript     Type-safe JavaScript development
  Express.js 5   HTTP server ও API তৈরি
  PostgreSQL     Relational database
  NeonDB         Hosted / serverless PostgreSQL platform
  `pg`           Node.js থেকে PostgreSQL query চালানোর PostgreSQL client
  `pg` `Pool`    Database connection pool পরিচালনা
  `tsx`          Development-এ TypeScript file সরাসরি চালানো ও watch করা

------------------------------------------------------------------------

## 2. Project Structure

``` text
assignment-2/
├── src/
│   └── server.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

### গুরুত্বপূর্ণ ফাইল

-   `src/server.ts` --- Express app, middleware, PostgreSQL connection,
    table initialization এবং API route রয়েছে।
-   `package.json` --- project dependencies এবং npm scripts নির্ধারণ করে।
-   `package-lock.json` --- install হওয়া package version lock করে।
-   `tsconfig.json` --- TypeScript compiler configuration।

------------------------------------------------------------------------

## 3. Installation

প্রথমে project directory-তে যাও:

``` bash
cd assignment-2
```

তারপর dependencies install করো:

``` bash
npm install
```

Development server চালু করো:

``` bash
npm run dev
```

`package.json`-এ বর্তমানে script:

``` json
{
  "scripts": {
    "dev": "tsx watch ./src/server.ts"
  }
}
```

`tsx watch` ব্যবহার করার কারণে `src/server.ts`-এ পরিবর্তন করলে development
server স্বয়ংক্রিয়ভাবে restart হয়।

Server সফলভাবে start হলে terminal-এ দেখা যাবে:

``` text
The server is running on the port 5000
```

------------------------------------------------------------------------

## 4. Express Server Setup

`src/server.ts`-এ Express application তৈরি করা হয়েছে:

``` ts
import express, {
  type Application,
  type Request,
  type Response,
} from 'express';

const app: Application = express();
const port = 5000;
```

-   `express()` দিয়ে application instance তৈরি হয়।
-   `Application` Express app-এর TypeScript type।
-   `Request` incoming HTTP request-এর type।
-   `Response` server response-এর type।
-   Server port হিসেবে `5000` ব্যবহার করা হয়েছে।

------------------------------------------------------------------------

## 5. Middleware

বর্তমানে তিনটি built-in Express middleware যুক্ত করা হয়েছে:

``` ts
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
```

  ------------------------------------------------------------------------------
  Middleware                                 কাজ
  ------------------------------------------ -----------------------------------
  `express.json()`                           JSON request body parse করে

  `express.text()`                           text/plain request body parse করে

  `express.urlencoded({ extended: true })`   URL-encoded form data parse করে
  ------------------------------------------------------------------------------

এগুলো configure করার ফলে route handler-এ `req.body` থেকে request data পড়া
যায়---যদি request-এর content type সংশ্লিষ্ট middleware-এর সঙ্গে মেলে।

------------------------------------------------------------------------

## 6. NeonDB / PostgreSQL Connection

Project-এ `pg` package থেকে `Pool` import করা হয়েছে:

``` ts
import { Pool } from 'pg';
```

এরপর connection pool তৈরি করা হয়েছে:

``` ts
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
```

**গুরুত্বপূর্ণ:** উপরের snippet-টি নিরাপদ configuration-এর প্রস্তাবিত রূপ।
Uploaded project-এর বর্তমান `server.ts`-এ Neon connection string সরাসরি
source code-এর মধ্যে লেখা আছে। সেটি `.env`-এ সরিয়ে নেওয়া উচিত।

উদাহরণ `.env`:

``` env
PORT=5000
DATABASE_URL=your_neon_postgresql_connection_string
```

`.env` ফাইল Git-এ commit করবে না। `.gitignore`-এ অন্তত এগুলো রাখো:

``` gitignore
node_modules/
dist/
.env
```

Environment variable পড়ার জন্য project-এ `dotenv` install ও configure
করতে হবে, অথবা Node.js-এর উপযুক্ত environment-variable loading পদ্ধতি
ব্যবহার করতে হবে। বর্তমান uploaded project-এ `dotenv`
dependency/configuration নেই।

### Database Pool কেন?

`Pool` একাধিক database connection পরিচালনা ও পুনরায় ব্যবহার করতে সাহায্য
করে। প্রতিটি query-র জন্য আলাদা করে নতুন connection তৈরি করার প্রয়োজন কমে।

### Credential security

Uploaded source archive-এ database connection string-এর মধ্যে
username/password রয়েছে। যেহেতু credential chat-এ share হয়ে গেছে, Neon
console থেকে database password rotate করে নতুন connection string ব্যবহার
করো। এরপর source code-এ credential hard-code না করে environment variable
ব্যবহার করো।

------------------------------------------------------------------------

## 7. Database Table Initialization

`initDB()` function-এর উদ্দেশ্য হলো PostgreSQL-এ `users` table তৈরি করা:

``` sql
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

### Table columns

  --------------------------------------------------------------------------------
  Column                  Type / Constraint                অর্থ
  ----------------------- -------------------------------- -----------------------
  `id`                    `SERIAL PRIMARY KEY`             Auto-incrementing
                                                           unique ID

  `name`                  `VARCHAR(255)`                   User-এর নাম

  `email`                 `VARCHAR(255) UNIQUE NOT NULL`   Unique এবং required
                                                           email

  `password`              `VARCHAR(255) NOT NULL`          Required password field

  `age`                   `INT`                            User-এর বয়স

  `is_active`             `BOOLEAN DEFAULT true`           Default active status

  `created_at`            `TIMESTAMP DEFAULT NOW()`        Record তৈরির সময়

  `updated_at`            `TIMESTAMP DEFAULT NOW()`        Record update
                                                           timestamp-এর initial
                                                           default
  --------------------------------------------------------------------------------

`initDB()`-এ query সফল হলে `Database Connected` log করার ব্যবস্থা আছে।
ব্যর্থ হলে error console-এ দেখানো হয়।

**বর্তমান source-এর গুরুত্বপূর্ণ সমস্যা:** uploaded `server.ts`-এ SQL লেখা আছে:

``` sql
CREATE TABLE IF NOT EXISTs users(
```

এখানে `EXISTS` keyword-টি ভুলভাবে লেখা হয়েছে। PostgreSQL-এর সঠিক syntax
হলো:

``` sql
CREATE TABLE IF NOT EXISTS users (
```

তাই query-টি সংশোধন করতে হবে। `IF NOT EXISTS` থাকলে একই নামে table আগে
থেকেই থাকলে আবার create করার চেষ্টা করা হয় না।

------------------------------------------------------------------------

## 8. Implemented API Routes

### 8.1 Root Route

-   **Method:** `GET`
-   **URL:** `/`
-   **Purpose:** Server-এর basic response দেওয়া।

Response:

``` json
{
  "success": true,
  "message": "This is root route",
  "author": "Rifad"
}
```

### 8.2 Create User

-   **Method:** `POST`
-   **URL:** `/api/v1/users`
-   **Purpose:** PostgreSQL-এর `users` table-এ নতুন user insert করা।

Expected JSON body:

``` json
{
  "name": "Rifad",
  "email": "rifad@example.com",
  "password": "your-password",
  "age": 22
}
```

বর্তমান route-এ request body থেকে `name`, `email`, `password`, `age`
নেওয়া হয় এবং parameterized query দিয়ে insert করা হয়:

``` ts
const result = await pool.query(
  `
    INSERT INTO users (name, email, password, age)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `,
  [name, email, password, age],
);
```

-   `$1`, `$2`, `$3`, `$4` হলো parameter placeholders।
-   Values আলাদাভাবে পাঠানোর ফলে user input সরাসরি SQL string-এর সঙ্গে
    জোড়া লাগাতে হয় না।
-   `RETURNING *` insert হওয়া row ফেরত দেয়।
-   `result.rows[0]` থেকে প্রথম returned row পাওয়া যায়।

Success response-এর structure:

``` json
{
  "success": true,
  "message": "User created!",
  "data": {
    "id": 1,
    "name": "Rifad",
    "email": "rifad@example.com",
    "password": "..."
  }
}
```

উপরের data কেবল response structure বোঝানোর উদাহরণ। **বাস্তবে password
কখনো plain text-এ store বা response-এ ফেরত দেওয়া উচিত নয়।** Password
hash করে store করতে হবে এবং response থেকে password বাদ দিতে হবে। বর্তমান
code-এ এই security কাজগুলো এখনো implement করা হয়নি।

Error হলে route বর্তমানে HTTP `500` দিয়ে error message এবং error object
ফেরত দেয়। Production API-তে raw database error client-কে দেওয়া উচিত নয়।

------------------------------------------------------------------------

## 9. API Testing

Postman, Thunder Client অথবা অন্য API client দিয়ে পরীক্ষা করা যাবে।

### Test 1: Root route

``` http
GET http://localhost:5000/
```

### Test 2: Create user

``` http
POST http://localhost:5000/api/v1/users
Content-Type: application/json
```

Body → raw → JSON:

``` json
{
  "name": "Rifad",
  "email": "rifad@example.com",
  "password": "your-password",
  "age": 22
}
```

একই email দিয়ে দ্বিতীয়বার request পাঠালে `email` column-এর `UNIQUE`
constraint-এর কারণে insert fail করবে।

------------------------------------------------------------------------

## 10. Current Known Issues & Next Steps

### এখনকার known issue

1.  `CREATE TABLE IF NOT EXISTs`-এ SQL keyword typo আছে। এটিকে
    `CREATE TABLE IF NOT EXISTS` করতে হবে।
2.  Database connection string source code-এ hard-coded; `.env` /
    environment variable-এ নিতে হবে।
3.  Password এখনো plain text হিসেবে insert হওয়ার ঝুঁকি আছে; hashing
    implement করা হয়নি।
4.  User input validation এখনো নেই।
5.  Error handling আরও নির্দিষ্ট করতে হবে---যেমন duplicate email-এর জন্য
    উপযুক্ত HTTP status।
6.  `updated_at` column-এর default কেবল row create-এর সময় initial value
    দেয়; update হলে স্বয়ংক্রিয়ভাবে বদলানোর ব্যবস্থা এখনো নেই।
7.  Server start এবং database initialization বর্তমানে আলাদাভাবে শুরু হয়;
    database initialize হওয়ার আগেই request আসতে পারে। Production-ready
    setup-এ database initialization সফল হওয়ার পর server listen করানো
    ভালো।

### সম্ভাব্য পরবর্তী কাজ

-   [ ] SQL table creation error ঠিক করা
-   [ ] Database credential environment variable-এ নেওয়া
-   [ ] Database connection failure হলে server startup নিয়ন্ত্রণ করা
-   [ ] User input validation যোগ করা
-   [ ] Password hashing (যেমন bcrypt) implement করা
-   [ ] Response থেকে password বাদ দেওয়া
-   [ ] Duplicate email error handle করা
-   [ ] `GET /api/v1/users` --- সব user পাওয়া
-   [ ] `GET /api/v1/users/:id` --- নির্দিষ্ট user পাওয়া
-   [ ] `PATCH /api/v1/users/:id` --- user update
-   [ ] `DELETE /api/v1/users/:id` --- user delete
-   [ ] Proper status code ও centralized error handling
-   [ ] API testing এবং documentation

------------------------------------------------------------------------

## 11. Useful Commands

``` bash
# Install dependencies
npm install

# Start development server
npm run dev

# Check installed Node.js version
node -v

# Check npm version
npm -v
```

------------------------------------------------------------------------

## 12. Learning Summary

এই পর্যায়ে project-এ যে বিষয়গুলো practice করা হয়েছে:

-   TypeScript দিয়ে Express server তৈরি
-   Express application এবং port configure করা
-   Built-in middleware ব্যবহার
-   `pg` package দিয়ে PostgreSQL connection pool তৈরি
-   NeonDB-তে hosted PostgreSQL ব্যবহার
-   SQL দিয়ে table তৈরি করার চেষ্টা
-   Express route থেকে PostgreSQL query execute করা
-   Parameterized SQL query ব্যবহার
-   `INSERT` এবং `RETURNING` দিয়ে inserted row পাওয়া
-   `async/await` ও `try/catch` দিয়ে asynchronous operation handle করা

**এই README বর্তমান uploaded project-এর code ও configuration-এর ভিত্তিতে
তৈরি।** এখানে যেসব feature-কে "পরবর্তী কাজ" বলা হয়েছে, সেগুলো এখনো সম্পন্ন
হয়েছে বলে দাবি করা হচ্ছে না।
