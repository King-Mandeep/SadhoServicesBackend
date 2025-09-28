// config/db.js
import mysql from "mysql2";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../schemas/allTable.js";

// Either parse DATABASE_URL or hardcode
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "Mandeep#321", // real password, not %23
  database: "theocr",
  port: 3306,
});

export const db = drizzle(pool.promise(), { schema, mode: "default" });
