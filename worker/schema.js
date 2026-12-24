import { sqliteTable, text, integer, primaryKey, index } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  nick: text("nick").notNull(),
  code: text("code").notNull().unique(), // código de amigo
  google: text("google").unique(), // identificador de la cuenta de Google; nunca se guarda correo ni nombre
  char: text("char").notNull().default("miga"),
  casco: text("casco").notNull().default("burbuja"),
  broche: text("broche").notNull().default("luz"),
  stats: text("stats").notNull().default("{}"),
  sala: text("sala"),
  seen: integer("seen").notNull(),
  created: integer("created").notNull(),
  banned: integer("banned").notNull().default(0),
});

export const sessions = sqliteTable("sessions", { hash: text("hash").primaryKey(), user: text("user").notNull(), created: integer("created").notNull() }, (t) => [index("sessions_user").on(t.user)]);

/** Mejor resultado de cada misión, por separado en solitario y en equipo. */
export const progress = sqliteTable("progress", {
  user: text("user").notNull(), mode: text("mode").notNull(), level: text("level").notNull(),
  stars: integer("stars").notNull(), best: integer("best").notNull(), plays: integer("plays").notNull(), at: integer("at").notNull(),
}, (t) => [primaryKey({ columns: [t.user, t.mode, t.level] })]);

export const unlocks = sqliteTable("unlocks", { user: text("user").notNull(), kind: text("kind").notNull(), item: text("item").notNull(), at: integer("at").notNull() }, (t) => [primaryKey({ columns: [t.user, t.kind, t.item] })]);

/** a pidió, b recibe. ok = 1 cuando b acepta. */
export const friends = sqliteTable("friends", { a: text("a").notNull(), b: text("b").notNull(), ok: integer("ok").notNull().default(0), at: integer("at").notNull() }, (t) => [primaryKey({ columns: [t.a, t.b] }), index("friends_b").on(t.b)]);

export const invites = sqliteTable("invites", { to: text("to_user").notNull(), from: text("from_user").notNull(), room: text("room").notNull(), at: integer("at").notNull() }, (t) => [primaryKey({ columns: [t.to, t.from] })]);

export const matches = sqliteTable("matches", {
  id: text("id").primaryKey(), mode: text("mode").notNull(), level: text("level").notNull(), won: integer("won").notNull(), stars: integer("stars").notNull(),
  secs: integer("secs").notNull(), hull: integer("hull").notNull(), km: integer("km").notNull(), players: integer("players").notNull(), team: text("team").notNull(), at: integer("at").notNull(),
}, (t) => [index("matches_at").on(t.at), index("matches_km").on(t.level, t.km)]);

export const matchPlayers = sqliteTable("match_players", { match: text("match").notNull(), user: text("user").notNull(), char: text("char").notNull(), stats: text("stats").notNull(), at: integer("at").notNull() }, (t) => [primaryKey({ columns: [t.match, t.user] }), index("mp_user").on(t.user, t.at)]);

export const messages = sqliteTable("messages", { id: text("id").primaryKey(), user: text("user"), text: text("text").notNull(), contact: text("contact"), at: integer("at").notNull(), read: integer("read").notNull().default(0) });
export const attempts = sqliteTable("attempts", { ip: text("ip").notNull(), kind: text("kind").notNull(), at: integer("at").notNull() }, (t) => [index("attempts_ip").on(t.ip, t.kind, t.at)]);
export const meta = sqliteTable("meta", { k: text("k").primaryKey(), v: text("v").notNull() });
