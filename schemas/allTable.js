import { int, mysqlTable, varchar, timestamp, text,boolean, mysqlEnum } from "drizzle-orm/mysql-core";
import { relations, sql } from "drizzle-orm";
import { time } from "drizzle-orm/pg-core";


// Guests Table
export const guestArch = mysqlTable("guest_arch", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }),
  emailVerified: boolean("email_verified").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const sessionTable=mysqlTable("sessions",{
  id:int().autoincrement().primaryKey(),
  guestId:int("guest_id").notNull().references(()=>guestArch.id,{onDelete:"cascade"}),
  valid:boolean().default(true),
  userAgent:text("user_agent"),
  ip:varchar("ip",{length:255}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});




// Image Links Table
export const imageLinksArch = mysqlTable("image_links_arch", {
  id: int("id").autoincrement().primaryKey(),
  guestId: int("guest_id")
    .notNull()
    .references(() => guestArch.id), // FK → guest_arch.id
  url: varchar("url", { length: 500 }).notNull(),
  ocrText: text("ocr_text"),
  translatedText: text("translated_text"),
  targetLang: varchar("target_lang", { length: 10 }), // e.g. "hi", "fr"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const verifyEmailTokensTable=mysqlTable("is_email_valid",{
  id:int("id").autoincrement().primaryKey(),
guestId:int("guest_id").notNull().references(()=>guestArch.id,{onDelete:"cascade"}),
token: varchar("token", { length: 8 }).notNull(),

expiresAt:timestamp("expires_at").default(sql`(CURRENT_TIMESTAMP + INTERVAL 1 DAY)`).notNull(),
createdAt:timestamp("created_at").defaultNow().notNull(),
});


//oauthAccountsTable
export const oauthAccountsTable=mysqlTable("oauth_accounts",{
  id:int("id").autoincrement().primaryKey(),
  guestId:int("guest_id").notNull().references(()=>guestArch.id,{onDelete:"cascade"}),
  provider:mysqlEnum("provider",["google","github"]).notNull(),
  providerAccountId:varchar("provider_account_id",{length:255}).notNull().unique(),
  createdAt:timestamp("created_at").defaultNow(),
});




// Relations
export const guestRelation = relations(guestArch, ({ many }) => ({
  imageLinks: many(imageLinksArch),
  sessions:many(sessionTable),
}));

export const imageLinksRelation = relations(imageLinksArch, ({ one }) => ({
  guest: one(guestArch, {
    fields: [imageLinksArch.guestId],
    references: [guestArch.id],
  }),
}));


export const sessionsRelation=relations(sessionTable,({one})=>({
  guest:one(guestArch,{
  fields:[sessionTable.guestId],
  references:[guestArch.id],
  }),
}));