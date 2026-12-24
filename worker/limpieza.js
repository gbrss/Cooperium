// Limpieza diaria: lo que la página de privacidad dice que no se guarda, no se guarda.
import { and, isNull, lt } from "drizzle-orm";
import { database } from "./db.js";
import { attempts, invites, messages, sessions, users } from "./schema.js";
import { erase } from "./account.js";

const DAY = 86400000;
export async function clean(env, now = Date.now()) {
  const db = await database(env);
  await db.batch([
    db.delete(attempts).where(lt(attempts.at, now - DAY)), db.delete(invites).where(lt(invites.at, now - DAY)),
    db.delete(sessions).where(lt(sessions.created, now - 400 * DAY)), db.delete(messages).where(lt(messages.at, now - 365 * DAY)),
  ]);
  // Invitados que no volvieron en más de un año: su sesión ya venció y nadie más puede entrar a esa cuenta
  const gone = await db.select({ id: users.id }).from(users).where(and(isNull(users.google), lt(users.seen, now - 400 * DAY))).limit(40);
  for (const u of gone) await erase(env, u.id);
  return gone.length;
}
