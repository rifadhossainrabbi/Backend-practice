import bcrypt from 'bcryptjs';
import { pool } from '../../db';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from '../../config';

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  // Check if the user exists in the database -> done
  // Check if the password matches -> done
  // check the user status is active or not -> Done
  // if pass all then generate jwt token and return the user data with token
  const { email, password } = payload;
  const user = await pool.query(
    `
    SELECT * FROM users WHERE email = $1
    `,
    [email],
  );
  // return user;
  // console.log(user.rows[0]);
  if (!user.rows[0]) {
    throw new Error('User no found');
  }

  const mathcPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!mathcPassword) {
    throw new Error('Password does not match');
  }

  console.log(user.rows[0].is_active);

  if (!user.rows[0].is_active) {
    throw new Error('User is not active');
  }

  const jwtPayload = {
    id: user.rows[0].id,
    email: user.rows[0].email,
    name: user.rows[0].name,
    role: user.rows[0].role,
  };

  // Why jwt here? -> jwt is used to generate a token that can be used to authenticate the user in future requests. The token is generated using the user's id, email, and name as the payload, and is signed with a secret key. The token is then returned to the client, which can use it to authenticate future requests.
  const accessToken = jwt.sign(jwtPayload, config.jwtSecret, {
    expiresIn: '1h',
  });

  const refreshToken = jwt.sign(jwtPayload, config.refreshSecret, {
    expiresIn: '10d',
  });

  return { accessToken, refreshToken, user: user.rows[0] };
};

const generateAccessToken = async (token: string) => {
  if (!token) {
    throw new Error('Unauthorized access');
  }

  const decode = jwt.verify(
    token as string,
    process.env.JWT_REFRESHL_SECRETE as string,
  ) as JwtPayload;

  const user = await pool.query(`SELECT * FROM users WHERE email = $1`, [
    decode.email,
  ]);
  console.log(user.rows[0]);
  if (user.rowCount === 0) {
    throw new Error('User not found');
  }
  if (!user.rows[0].is_active) {
    throw new Error('Forbidden');
  }

  const jwtPayload = {
    id: user.rows[0].id,
    email: user.rows[0].email,
    name: user.rows[0].name,
    role: user.rows[0].role,
  };
  const accessToken = jwt.sign(jwtPayload, config.jwtSecret, {
    expiresIn: '1h',
  });
  return {accessToken};
};

export const authService = {
  loginUserIntoDB,
  generateAccessToken,
};
